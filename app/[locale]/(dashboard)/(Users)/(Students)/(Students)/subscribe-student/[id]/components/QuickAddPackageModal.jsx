"use client";

import { useState, useEffect, useMemo } from "react";
import { useTranslations } from "next-intl";
import Select from "react-select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { CircularProgress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";

function deriveStageId(gradeId) {
  const id = Number(gradeId);
  if (!id) return "";
  if (id <= 5) return 1;
  if (id <= 9) return 2;
  return 3;
}

export default function QuickAddPackageModal({
  isOpen,
  onClose,
  useStudentsHookInstance,
  defaultGradeId = null,
  defaultCourseId = null,
  defaultLessonType = "single",
  defaultWeekDay = "all",
  studentEmail = "",
  studentSpecialty = "",
  onPackageCreated,
}) {
  const t = useTranslations();
  const locale = t("locale");

  const {
    gradesOptions,
    loadingGrades,
    fetchGrades,
    coursesData,
    loadingCourses,
    getCourses,
    creatingQuickPackage,
    createQuickOnlinePackage,
    subscribingPackage,
  } = useStudentsHookInstance;

  const [gradeId, setGradeId] = useState(null);
  const [termId, setTermId] = useState(1);
  const [courseId, setCourseId] = useState(null);
  const [type, setType] = useState("single");
  const [limitedUsers, setLimitedUsers] = useState("10");
  const [gender, setGender] = useState("male");
  const [numberOfSessions, setNumberOfSessions] = useState("");
  const [weekDay, setWeekDay] = useState("saturday");
  const [fromTime, setFromTime] = useState("");
  const [toTime, setToTime] = useState("");
  const [price, setPrice] = useState("");
  const [priceAfterDiscount, setPriceAfterDiscount] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [specialty, setSpecialty] = useState("Scientific");
  const [email, setEmail] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [formError, setFormError] = useState("");

  const typeOptions = useMemo(
    () => [
      { value: "single", label: t("Packages.options.single") },
      { value: "multiple", label: t("Packages.options.multiple") },
    ],
    [t],
  );

  const weekDaysOptions = useMemo(
    () => [
      { value: "saturday", label: t("Packages.options.saturday") },
      { value: "sunday", label: t("Packages.options.sunday") },
      { value: "monday", label: t("Packages.options.monday") },
      { value: "tuesday", label: t("Packages.options.tuesday") },
      { value: "wednesday", label: t("Packages.options.wednesday") },
      { value: "thursday", label: t("Packages.options.thursday") },
      { value: "friday", label: t("Packages.options.friday") },
    ],
    [t],
  );

  const termOptions = useMemo(
    () => [
      { value: 1, label: t("Packages.options.term1") },
      { value: 2, label: t("Packages.options.term2") },
    ],
    [t],
  );

  const specialityOptions = useMemo(
    () => [
      { value: "Scientific", label: t("Packages.options.scientific") },
      { value: "Literary", label: t("Packages.options.literary") },
    ],
    [t],
  );

  const genderOptions = useMemo(
    () => [
      { value: "male", label: t("Packages.options.male") },
      { value: "female", label: t("Packages.options.female") },
    ],
    [t],
  );

  // Initialize form defaults when modal opens
  useEffect(() => {
    if (!isOpen) return;
    if (!gradesOptions || gradesOptions.length === 0) {
      fetchGrades();
    }
    const initGrade = defaultGradeId ? Number(defaultGradeId) : null;
    setGradeId(initGrade);
    setTermId(1);
    setCourseId(defaultCourseId ? Number(defaultCourseId) : null);
    setType(defaultLessonType || "single");
    setLimitedUsers("10");
    setGender("male");
    setNumberOfSessions("");
    setWeekDay(
      defaultWeekDay && defaultWeekDay !== "all" ? defaultWeekDay : "saturday",
    );
    setFromTime("");
    setToTime("");
    setPrice("");
    setPriceAfterDiscount("");
    setName("");
    setDescription("");
    setSpecialty(studentSpecialty || "Scientific");
    setEmail(studentEmail || "");
    setIsActive(true);
    setFormError("");
  }, [isOpen]);

  // Fetch courses whenever gradeId changes inside the modal
  useEffect(() => {
    if (isOpen && gradeId) {
      getCourses(gradeId, locale);
    }
  }, [isOpen, gradeId, locale]);

  // Auto-fill default name/description from selected course + grade if empty
  useEffect(() => {
    if (!isOpen || !courseId || !gradeId) return;
    const selectedCourse = (coursesData || []).find(
      (c) => String(c.value) === String(courseId),
    );
    const selectedGrade = (gradesOptions || []).find(
      (g) => String(g.value) === String(gradeId),
    );
    if (selectedCourse && selectedGrade && !name && !description) {
      const autoTitle = `${selectedCourse.label} - ${selectedGrade.label}`;
      setName(autoTitle);
      setDescription(autoTitle);
    }
  }, [isOpen, courseId, gradeId, coursesData, gradesOptions]);

  const submitPackage = async (generatePaymentLink = false) => {
    if (!gradeId) {
      setFormError(t("Packages.StoreOnlinePackages.formErrors.gradeRequired"));
      return;
    }
    if (!courseId) {
      setFormError(t("Packages.StoreOnlinePackages.formErrors.courseRequired"));
      return;
    }
    if (!termId) {
      setFormError(t("Packages.StoreOnlinePackages.formErrors.termRequired"));
      return;
    }
    if (!weekDay) {
      setFormError(t("Packages.StoreOnlinePackages.formErrors.weekDayRequired"));
      return;
    }
    if (!fromTime) {
      setFormError(
        t("Packages.StoreOnlinePackages.formErrors.fromTimeRequired"),
      );
      return;
    }
    if (!toTime) {
      setFormError(t("Packages.StoreOnlinePackages.formErrors.toTimeRequired"));
      return;
    }
    if (!numberOfSessions || Number(numberOfSessions) < 1) {
      setFormError(
        t("Packages.StoreOnlinePackages.formErrors.numberOfSessionsRequired"),
      );
      return;
    }
    if (price === "" || Number(price) < 0) {
      setFormError(t("Packages.StoreOnlinePackages.formErrors.priceRequired"));
      return;
    }
    if (priceAfterDiscount === "" || Number(priceAfterDiscount) < 0) {
      setFormError(
        t(
          "Packages.StoreOnlinePackages.formErrors.priceAfterDiscountRequired",
        ),
      );
      return;
    }
    if (!email) {
      setFormError(t("Packages.StoreOnlinePackages.formErrors.emailRequired"));
      return;
    }
    if (!description || description.trim().length < 3) {
      setFormError(t("Packages.StoreOnlinePackages.formErrors.descRequired"));
      return;
    }
    if (type === "multiple" && (!limitedUsers || !gender)) {
      setFormError(
        t("Packages.StoreOnlinePackages.formErrors.limitedUsersRequired"),
      );
      return;
    }

    setFormError("");
    const result = await createQuickOnlinePackage({
      type,
      name: name || description,
      description,
      price,
      price_after_discount: priceAfterDiscount,
      grade_id: gradeId,
      stage_id: deriveStageId(gradeId),
      term_id: termId,
      course_id: courseId,
      from_time: fromTime,
      to_time: toTime,
      week_day: weekDay,
      number_of_sessions: numberOfSessions,
      specialty,
      email,
      is_active: isActive,
      ...(type === "multiple"
        ? { limited_users: limitedUsers, gender }
        : {}),
    });

    if (result?.success && result?.package) {
      onClose();
      if (onPackageCreated) {
        onPackageCreated(result.package, { generatePaymentLink });
      }
    }
  };

  const isBusy = creatingQuickPackage || subscribingPackage;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        size="3xl"
        className="sm:max-w-[720px] max-h-[90vh] overflow-y-auto"
        dir={locale === "ar" ? "rtl" : "ltr"}
      >
        <DialogHeader>
          <DialogTitle className="ms-2 mb-2 text-lg font-semibold">
            إضافة باقة أونلاين
          </DialogTitle>
        </DialogHeader>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            submitPackage(false);
          }}
          className="space-y-4 py-2"
        >
          {formError && (
            <div className="p-3 text-xs bg-destructive/10 text-destructive border border-destructive/20 rounded-md">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Grade */}
            <div className="space-y-1.5">
              <Label>{t("Packages.StoreOnlinePackages.gradeSelectKey")}</Label>
              <Select
                isLoading={loadingGrades}
                className="react-select"
                classNamePrefix="select"
                placeholder={t("Packages.StoreOnlinePackages.placeholders.select")}
                options={gradesOptions || []}
                value={
                  (gradesOptions || []).find(
                    (g) => String(g.value) === String(gradeId),
                  ) || null
                }
                onChange={(opt) => {
                  setGradeId(opt ? opt.value : null);
                  setCourseId(null);
                  setFormError("");
                }}
              />
            </div>

            {/* Course */}
            <div className="space-y-1.5">
              <Label>{t("Packages.StoreOnlinePackages.courseSelectKey")}</Label>
              <Select
                isLoading={loadingCourses}
                isDisabled={!gradeId}
                className="react-select"
                classNamePrefix="select"
                placeholder={t(
                  "Packages.StoreOnlinePackages.placeholders.selectCoursesPlaceholder",
                )}
                options={coursesData || []}
                value={
                  (coursesData || []).find(
                    (c) => String(c.value) === String(courseId),
                  ) || null
                }
                onChange={(opt) => {
                  setCourseId(opt ? opt.value : null);
                  setFormError("");
                }}
              />
            </div>

            {/* Term */}
            <div className="space-y-1.5">
              <Label>{t("Packages.StoreOnlinePackages.termSelectKey")}</Label>
              <Select
                isSearchable={false}
                className="react-select"
                classNamePrefix="select"
                options={termOptions}
                value={
                  termOptions.find((o) => Number(o.value) === Number(termId)) ||
                  null
                }
                onChange={(opt) => setTermId(opt ? opt.value : 1)}
              />
            </div>

            {/* Type */}
            <div className="space-y-1.5">
              <Label>
                {t("Packages.StoreOnlinePackages.packageSelectKey")}
              </Label>
              <Select
                isSearchable={false}
                className="react-select"
                classNamePrefix="select"
                options={typeOptions}
                value={typeOptions.find((o) => o.value === type) || null}
                onChange={(opt) => setType(opt ? opt.value : "single")}
              />
            </div>

            {/* Multiple-only fields */}
            {type === "multiple" && (
              <>
                <div className="space-y-1.5">
                  <Label>{t("Packages.StoreOnlinePackages.limitedUsers")}</Label>
                  <Input
                    type="number"
                    min="1"
                    value={limitedUsers}
                    onChange={(e) => setLimitedUsers(e.target.value)}
                    placeholder={t(
                      "Packages.StoreOnlinePackages.placeholders.limitedUsers",
                    )}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>{t("Packages.StoreOnlinePackages.gender")}</Label>
                  <Select
                    isSearchable={false}
                    className="react-select"
                    classNamePrefix="select"
                    options={genderOptions}
                    value={
                      genderOptions.find((o) => o.value === gender) || null
                    }
                    onChange={(opt) => setGender(opt ? opt.value : "male")}
                  />
                </div>
              </>
            )}

            {/* Number of sessions */}
            <div className="space-y-1.5">
              <Label>
                {t("Packages.StoreOnlinePackages.numberOfSessions")}
              </Label>
              <Input
                type="number"
                min="1"
                value={numberOfSessions}
                onChange={(e) => setNumberOfSessions(e.target.value)}
                placeholder={t(
                  "Packages.StoreOnlinePackages.placeholders.numberOfSessions",
                )}
              />
            </div>

            {/* Week Day */}
            <div className="space-y-1.5">
              <Label>
                {t("Packages.StoreOnlinePackages.weekDaySelectKey")}
              </Label>
              <Select
                isSearchable={false}
                className="react-select"
                classNamePrefix="select"
                options={weekDaysOptions}
                value={
                  weekDaysOptions.find((o) => o.value === weekDay) || null
                }
                onChange={(opt) => setWeekDay(opt ? opt.value : "saturday")}
              />
            </div>

            {/* From Time */}
            <div className="space-y-1.5">
              <Label>
                {t("Packages.StoreOnlinePackages.fromTimeSelectKey")}
              </Label>
              <Input
                type="time"
                value={fromTime}
                onChange={(e) => setFromTime(e.target.value)}
              />
            </div>

            {/* To Time */}
            <div className="space-y-1.5">
              <Label>{t("Packages.StoreOnlinePackages.toTimeSelectKey")}</Label>
              <Input
                type="time"
                value={toTime}
                onChange={(e) => setToTime(e.target.value)}
              />
            </div>

            {/* Price */}
            <div className="space-y-1.5">
              <Label>{t("Packages.StoreOnlinePackages.price")}</Label>
              <Input
                type="number"
                step="0.01"
                min="0"
                value={price}
                onChange={(e) => {
                  const val = e.target.value;
                  setPrice(val);
                  if (priceAfterDiscount === "" || priceAfterDiscount === price) {
                    setPriceAfterDiscount(val);
                  }
                }}
                placeholder={t(
                  "Packages.StoreOnlinePackages.placeholders.price",
                )}
              />
            </div>

            {/* Price After Discount */}
            <div className="space-y-1.5">
              <Label>
                {t("Packages.StoreOnlinePackages.priceAfterDiscount")}
              </Label>
              <Input
                type="number"
                step="0.01"
                min="0"
                value={priceAfterDiscount}
                onChange={(e) => setPriceAfterDiscount(e.target.value)}
                placeholder={t(
                  "Packages.StoreOnlinePackages.placeholders.priceAfterDiscount",
                )}
              />
            </div>

            {/* Specialty */}
            <div className="space-y-1.5">
              <Label>
                {t("Packages.StoreOnlinePackages.specialitySelectKey")}
              </Label>
              <Select
                isSearchable={false}
                className="react-select"
                classNamePrefix="select"
                options={specialityOptions}
                value={
                  specialityOptions.find((o) => o.value === specialty) || null
                }
                onChange={(opt) =>
                  setSpecialty(opt ? opt.value : "Scientific")
                }
              />
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <Label>{t("Packages.StoreOnlinePackages.emailSelectKey")}</Label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t(
                  "Packages.StoreOnlinePackages.placeholders.email",
                )}
              />
            </div>

            {/* Name */}
            <div className="space-y-1.5 md:col-span-2">
              <Label>اسم الباقة</Label>
              <Input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثال: رياضيات - الصف الخامس"
              />
            </div>

            {/* Description */}
            <div className="space-y-1.5 md:col-span-2">
              <Label>{t("Packages.StoreOnlinePackages.descEn")}</Label>
              <Textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t(
                  "Packages.StoreOnlinePackages.placeholders.descEn",
                )}
              />
            </div>

            {/* Status Switch */}
            <div className="space-y-1.5 md:col-span-2">
              <Label>{t("Packages.StoreOnlinePackages.status")}</Label>
              <div className="flex items-center gap-3 pt-1">
                <Switch
                  checked={isActive}
                  onCheckedChange={setIsActive}
                  color="success"
                  size="md"
                />
                <span className="text-sm font-medium">
                  {isActive
                    ? t("Packages.StoreOnlinePackages.active")
                    : t("Packages.StoreOnlinePackages.inactive")}
                </span>
              </div>
            </div>
          </div>

          <DialogFooter
            dir={locale === "ar" ? "rtl" : "ltr"}
            className="pt-4 flex flex-wrap gap-2"
          >
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isBusy}
            >
              إلغاء
            </Button>
            <Button type="submit" variant="outline" disabled={isBusy}>
              {creatingQuickPackage ? (
                <CircularProgress value="50" loading size="xs" className="w-4 h-4" />
              ) : (
                "إضافة للاختيار"
              )}
            </Button>
            <Button
              type="button"
              disabled={isBusy}
              onClick={() => submitPackage(true)}
            >
              {isBusy ? (
                <CircularProgress value="50" loading size="xs" className="w-4 h-4" />
              ) : (
                "إنشاء وإصدار لينك الدفع"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
