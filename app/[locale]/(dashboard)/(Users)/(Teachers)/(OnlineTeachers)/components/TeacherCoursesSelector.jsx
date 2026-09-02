"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { CircularProgress } from "@/components/ui/progress";
import { Icon } from "@iconify/react";
import { cn } from "@/lib/utils";

export default function TeacherCoursesSelector({
  selectedCourses = [],
  onChange,
  gradesOptions = [],
  coursesOptions = [],
  setCoursesOptions,
  fetchCoursesByGrade,
  loadingGrades = false,
  loadingCourses = false,
  locale = "ar",
}) {
  const t = useTranslations();
  const [selectedGrade, setSelectedGrade] = useState(null);

  const handleGradeChange = (gradeOption) => {
    setSelectedGrade(gradeOption);
    if (setCoursesOptions) {
      setCoursesOptions([]);
    }

    if (gradeOption?.value && fetchCoursesByGrade) {
      fetchCoursesByGrade(gradeOption.value, locale);
    }
  };

  const handleToggleCourse = (courseOption) => {
    if (!courseOption || !selectedGrade) return;
    const exists = selectedCourses.some(
      (c) => String(c.value) === String(courseOption.value)
    );
    let updated;
    if (exists) {
      updated = selectedCourses.filter(
        (c) => String(c.value) !== String(courseOption.value)
      );
    } else {
      updated = [
        ...selectedCourses,
        {
          ...courseOption,
          gradeId: selectedGrade.value,
          gradeName: selectedGrade.label,
          salary: "",
          teacher_salary: "",
        },
      ];
    }
    onChange?.(updated);
  };

  const handleRemoveCourse = (courseId) => {
    const updated = selectedCourses.filter(
      (c) => String(c.value) !== String(courseId)
    );
    onChange?.(updated);
  };

  const handleSalaryChange = (index, field, value) => {
    const updated = [...selectedCourses];
    updated[index][field] = value;
    onChange?.(updated);
  };

  const getSelectedCountForGrade = (gradeId) => {
    return selectedCourses.filter(
      (c) => String(c.gradeId) === String(gradeId)
    ).length;
  };

  return (
    <div className="col-span-2 flex flex-col gap-6">
      {/* Grade select badges */}
      <div className="flex flex-col gap-2">
        <Label className="text-sm font-medium text-default-800">
          {t("SuperTeachers.form.gradeSelectKey")}
        </Label>
        {loadingGrades ? (
          <div className="flex items-center gap-2 py-3 text-muted-foreground text-xs">
            <CircularProgress loading size="xs" className="w-4 h-4" />
            <span>
              {locale === "ar" ? "جاري تحميل الصفوف..." : "Loading grades..."}
            </span>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2 pt-1">
            {gradesOptions?.map((grade) => {
              const isSelected = String(selectedGrade?.value) === String(grade.value);
              const count = getSelectedCountForGrade(grade.value);

              return (
                <button
                  key={grade.value}
                  type="button"
                  onClick={() => handleGradeChange(grade)}
                  className={cn(
                    "inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition-all duration-200 border cursor-pointer select-none",
                    isSelected
                      ? "bg-primary text-primary-foreground border-primary shadow-sm"
                      : "bg-background hover:bg-default-100 dark:bg-default-100 dark:hover:bg-default-200 text-default-800 border-default-200 dark:border-default-700",
                  )}
                >
                  <span>{grade.label}</span>
                  {count > 0 && (
                    <span
                      className={cn(
                        "px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none",
                        isSelected
                          ? "bg-primary-foreground text-primary"
                          : "bg-primary text-primary-foreground",
                      )}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Courses Checkboxes for selected grade */}
      {selectedGrade && (
        <div className="flex flex-col gap-3 p-4 rounded-xl border border-default-200 bg-default-50/50 dark:bg-default-900/30">
          <div className="flex items-center justify-between pb-2 border-b border-default-200/60 dark:border-default-700/60">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm text-default-800">
                {t("SuperTeachers.form.course")}
              </span>
            </div>
          </div>

          {loadingCourses ? (
            <div className="flex items-center justify-center py-6 text-muted-foreground gap-2">
              <CircularProgress loading size="xs" className="w-5 h-5" />
              <span className="text-xs">
                {locale === "ar"
                  ? "جاري تحميل المواد..."
                  : "Loading courses..."}
              </span>
            </div>
          ) : coursesOptions?.length === 0 ? (
            <div className="py-6 text-center text-xs text-muted-foreground">
              {locale === "ar"
                ? "لا توجد مواد مسجلة لهذا الصف"
                : "No courses found for this grade"}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {coursesOptions.map((course) => {
                const isChecked = selectedCourses.some(
                  (c) => String(c.value) === String(course.value),
                );

                return (
                  <div
                    key={course.value}
                    onClick={() => handleToggleCourse(course)}
                    className={cn(
                      "flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all duration-150 select-none",
                      isChecked
                        ? "bg-primary/10 border-primary shadow-xs"
                        : "bg-background border-default-200 hover:border-default-300 dark:border-default-700 hover:bg-default-50 dark:hover:bg-default-800",
                    )}
                  >
                    <div
                      className={cn(
                        "w-4 h-4 rounded-[4px] border flex items-center justify-center transition-colors shrink-0",
                        isChecked
                          ? "bg-primary border-primary text-primary-foreground"
                          : "border-default-400 bg-background"
                      )}
                    >
                      {isChecked && (
                        <Icon icon="lucide:check" className="w-3 h-3 text-white stroke-[3]" />
                      )}
                    </div>
                    <span
                      className={cn(
                        "text-xs font-medium flex-1 truncate",
                        isChecked
                          ? "text-primary font-semibold"
                          : "text-default-800",
                      )}
                    >
                      {course.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Selected Courses with Pricing UI */}
      {selectedCourses.length > 0 && (
        <div className="flex flex-col gap-3">
          <Label className="text-sm font-medium text-default-700">
            {`${t("SuperTeachers.form.selectedCourses") || "المواد المختارة"} (${selectedCourses.length})`}
          </Label>
          <div className="flex flex-col gap-3 p-1">
            {selectedCourses.map((course, index) => (
              <div
                key={`${course.value}-${index}`}
                className="bg-background border border-default-200 rounded-md p-3 flex flex-col md:flex-row md:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2 min-w-[140px]">
                  <span className="font-medium text-sm text-default-800">
                    {course.label}
                  </span>
                  {course.gradeName && <span>({course.gradeName})</span>}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 flex-1 gap-3 max-w-md">
                  <div className="space-y-1">
                    <Label className="text-xs text-default-600">
                      {t(
                        "SuperTeachers.StoreSuperTeachers.placeholders.salary",
                      )}
                    </Label>
                    <Input
                      type="number"
                      min="0"
                      placeholder={t(
                        "SuperTeachers.StoreSuperTeachers.placeholders.salary",
                      )}
                      value={course.salary}
                      onChange={(e) =>
                        handleSalaryChange(index, "salary", e.target.value)
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-default-600">
                      {t(
                        "SuperTeachers.StoreSuperTeachers.placeholders.teacher_salary",
                      )}
                    </Label>
                    <Input
                      type="number"
                      min="0"
                      placeholder={t(
                        "SuperTeachers.StoreSuperTeachers.placeholders.teacher_salary",
                      )}
                      value={course.teacher_salary}
                      onChange={(e) =>
                        handleSalaryChange(
                          index,
                          "teacher_salary",
                          e.target.value,
                        )
                      }
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveCourse(course.value)}
                  className="self-end md:self-center text-destructive hover:bg-destructive/10 p-2 rounded-full transition-colors focus:outline-none cursor-pointer"
                  title="حذف"
                >
                  <Icon icon="heroicons:trash" className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
