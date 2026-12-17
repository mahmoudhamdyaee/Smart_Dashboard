"use client";
import React, { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import Select from "react-select";
import { Icon } from "@iconify/react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { CircularProgress } from "@/components/ui/progress";
import { toast } from "react-toastify";
import SubjectAndTypeSelector from "./SubjectAndTypeSelector";
import PackageDayFilter from "./PackageDayFilter";
import AvailablePackagesList from "./AvailablePackagesList";
import SelectedPackagesBadges from "./SelectedPackagesBadges";
import QuickAddPackageModal from "./QuickAddPackageModal";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function StudentPackageSubscription({
  studentId,
  parentPackageId,
  packageType, // "Online" | "Daheh" | "Vip"
  useStudentsHookInstance,
  cityId = null,
  address = null,
  onBookingSuccess,
  packageTeachers = {},
  packageCourses = [],
  studentEmail = "",
  studentGradeId = null,
  studentSpecialty = "",
}) {
  const t = useTranslations();

  const {
    studentSubjects,
    loadingStudentSubjects,
    getStudentAvailableSubjects,
    studentAvailablePackages,
    loadingStudentPackages,
    getAvailableStudentPackages,
    subscribingPackage,
    subscribeStudentPackage,
    gradesOptions,
    loadingGrades,
    fetchGrades,
  } = useStudentsHookInstance;

  // Local States
  const [selectedGradeId, setSelectedGradeId] = useState(studentGradeId || null);
  const [lessonType, setLessonType] = useState("single"); // "single" | "multiple"
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedDay, setSelectedDay] = useState("all");
  const [selectedPackages, setSelectedPackages] = useState([]);
  const [isQuickAddModalOpen, setIsQuickAddModalOpen] = useState(false);

  // Fetch grades list once for Grade override selector
  useEffect(() => {
    if (!gradesOptions || gradesOptions.length === 0) {
      fetchGrades();
    }
  }, []);

  // Sync default grade when studentGradeId loads
  useEffect(() => {
    if (studentGradeId && !selectedGradeId) {
      setSelectedGradeId(studentGradeId);
    }
  }, [studentGradeId]);

  // 1. Fetch available subjects for the student on mount or when packageType / studentId / selectedGradeId changes
  useEffect(() => {
    if (studentId) {
      getStudentAvailableSubjects(studentId, packageType, selectedGradeId);
      setSelectedSubject(null);
      setSelectedPackages([]);
    }
  }, [studentId, packageType, selectedGradeId]);

  // 2. Fetch available packages when Subject, Lesson Type, Day filter, or Grade changes
  useEffect(() => {
    if (studentId && selectedSubject?.value && lessonType) {
      getAvailableStudentPackages({
        studentId,
        courseId: selectedSubject.value,
        type: lessonType,
        weekDay: selectedDay,
        packageType,
        gradeId: selectedGradeId,
      });
    }
  }, [
    studentId,
    selectedSubject?.value,
    lessonType,
    selectedDay,
    packageType,
    selectedGradeId,
  ]);

  // Handle toggling package selection
  const handleTogglePackage = (pkg) => {
    setSelectedPackages((prev) => {
      const exists = prev.some((item) => String(item.id) === String(pkg.id));
      if (exists) {
        return prev.filter((item) => String(item.id) !== String(pkg.id));
      } else {
        return [...prev, pkg];
      }
    });
  };

  // Handle removing a package by ID
  const handleRemovePackage = (pkgId) => {
    setSelectedPackages((prev) =>
      prev.filter((item) => String(item.id) !== String(pkgId)),
    );
  };

  const buildTeachersPayload = () =>
    Object.entries(packageTeachers || {})
      .filter(([_, tId]) => Boolean(tId))
      .map(([cId, tId]) => ({
        course_id: Number(cId),
        teacher_id: Number(tId),
      }));

  const validatePackageTeachers = () => {
    if (packageCourses && packageCourses.length > 0) {
      const missingTeacherCourses = packageCourses.filter((course) => {
        const teachers = Array.isArray(course.teachers) ? course.teachers : [];
        return teachers.length > 1 && !packageTeachers[course.id];
      });

      if (missingTeacherCourses.length > 0) {
        toast.error(
          `${t("Students.subscribe.selectPackageTeachersError")} (${missingTeacherCourses.map((c) => c.name).join("، ")})`,
        );
        return false;
      }
    }
    return true;
  };

  // Handle Submit Booking
  const handleSubscribe = async (e) => {
    e?.preventDefault();

    if (!validatePackageTeachers()) return;

    if (selectedPackages.length === 0) {
      toast.error(t("Students.subscribe.selectPackageError"));
      return;
    }

    const teachersPayload = buildTeachersPayload();
    const packageIds = selectedPackages.map((pkg) => pkg.id);

    await subscribeStudentPackage(
      {
        studentId,
        packageType,
        parentPackageId,
        packageIds,
        cityId,
        address,
        ...(teachersPayload.length > 0 ? { teachers: teachersPayload } : {}),
      },
      (paymentUrl) => {
        setSelectedPackages([]);
        if (onBookingSuccess) {
          onBookingSuccess(paymentUrl);
        }
      },
    );
  };

  const handlePackageCreated = async (
    createdPkg,
    { generatePaymentLink = false } = {},
  ) => {
    if (!createdPkg?.id) return;

    const addCreatedToSelection = () => {
      setSelectedPackages((prev) => {
        if (prev.some((item) => String(item.id) === String(createdPkg.id))) {
          return prev;
        }
        return [...prev, createdPkg];
      });
    };

    if (generatePaymentLink) {
      if (!validatePackageTeachers()) {
        addCreatedToSelection();
        return;
      }
      const teachersPayload = buildTeachersPayload();
      const combinedPackageIds = Array.from(
        new Set([...selectedPackages.map((pkg) => pkg.id), createdPkg.id]),
      );
      await subscribeStudentPackage(
        {
          studentId,
          packageType,
          parentPackageId,
          packageIds: combinedPackageIds,
          cityId,
          address,
          ...(teachersPayload.length > 0 ? { teachers: teachersPayload } : {}),
        },
        (paymentUrl) => {
          setSelectedPackages([]);
          if (onBookingSuccess) {
            onBookingSuccess(paymentUrl);
          }
        },
      );
      return;
    }

    addCreatedToSelection();

    if (
      selectedSubject?.value &&
      String(createdPkg.course_id) === String(selectedSubject.value)
    ) {
      getAvailableStudentPackages({
        studentId,
        courseId: selectedSubject.value,
        type: lessonType,
        weekDay: selectedDay,
        packageType,
        gradeId: selectedGradeId,
      });
    }
  };

  return (
    <div className="col-span-2 flex flex-col gap-6">
      {/* 0. Grade Selector & Quick Add Package Button */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 bg-white dark:bg-card border border-border p-4 rounded-xl shadow-sm">
        <div className="flex-1 flex flex-col gap-2">
          <Label htmlFor="package_grade_id">
            {t("Courses.StoreCourses.grade")}
          </Label>
          <Select
            inputId="package_grade_id"
            isClearable
            isSearchable={false}
            isLoading={loadingGrades}
            className="react-select"
            classNamePrefix="select"
            placeholder={t("Courses.StoreCourses.grade")}
            options={gradesOptions || []}
            value={
              (gradesOptions || []).find(
                (option) => String(option.value) === String(selectedGradeId),
              ) || null
            }
            onChange={(option) => {
              setSelectedGradeId(option ? option.value : null);
            }}
          />
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={() => setIsQuickAddModalOpen(true)}
          className="flex items-center gap-2 shrink-0 border-primary text-primary hover:bg-primary hover:text-white"
        >
          <Icon icon="lucide:plus" className="w-4 h-4" />
          <span>إضافة باقة</span>
        </Button>
      </div>

      {/* 1. Subject & Lesson Type Selection */}
      <SubjectAndTypeSelector
        lessonType={lessonType}
        onTypeChange={(type) => {
          setLessonType(type);
        }}
        subjects={studentSubjects}
        loadingSubjects={loadingStudentSubjects}
        selectedSubject={selectedSubject}
        onSubjectChange={(subj) => {
          setSelectedSubject(subj);
        }}
      />

      {/* 2. Available Packages & Day Filter (shown once subject is selected) */}
      {selectedSubject && (
        <div className="flex flex-col gap-4 bg-white dark:bg-card border border-border p-4 sm:p-5 rounded-xl shadow-sm">
          {/* Day Filter Bar */}
          <PackageDayFilter
            selectedDay={selectedDay}
            onDayChange={(day) => setSelectedDay(day)}
          />

          {/* List of Available Packages / Sessions */}
          <AvailablePackagesList
            packages={studentAvailablePackages}
            loading={loadingStudentPackages}
            selectedPackages={selectedPackages}
            onTogglePackage={handleTogglePackage}
            lessonType={lessonType}
          />
        </div>
      )}

      {/* 3. Selected Packages Badges (with 'x' delete button) */}
      <SelectedPackagesBadges
        selectedPackages={selectedPackages}
        onRemovePackage={handleRemovePackage}
      />

      {/* 4. Action Button (Submit) */}
      <div className="pt-2">
        <Can permission={permissions.students.subscribe}>
          <Button
            type="button"
            onClick={handleSubscribe}
            disabled={subscribingPackage || selectedPackages.length === 0}
            className="min-w-[130px] dark:text-white"
          >
            {subscribingPackage ? (
              <div className="flex items-center gap-2">
                <CircularProgress
                  value="50"
                  color="dark"
                  loading
                  size="xs"
                  className="w-5 h-5"
                />
                <span>{t("Students.subscribe.subscribing")}</span>
              </div>
            ) : (
              t("Students.StoreStudents.subscribe")
            )}
          </Button>
        </Can>
      </div>

      {/* Quick Add Online Package Modal */}
      <QuickAddPackageModal
        isOpen={isQuickAddModalOpen}
        onClose={() => setIsQuickAddModalOpen(false)}
        useStudentsHookInstance={useStudentsHookInstance}
        defaultGradeId={selectedGradeId || studentGradeId}
        defaultCourseId={selectedSubject?.value}
        defaultLessonType={lessonType}
        defaultWeekDay={selectedDay}
        studentEmail={studentEmail}
        studentSpecialty={studentSpecialty}
        onPackageCreated={handlePackageCreated}
      />
    </div>
  );
}
