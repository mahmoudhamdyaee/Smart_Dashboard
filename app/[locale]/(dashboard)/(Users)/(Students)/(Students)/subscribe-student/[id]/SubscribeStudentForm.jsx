"use client";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Controller, useForm } from "react-hook-form";
import { CircularProgress } from "@/components/ui/progress";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useStudentsHook } from "../../hooks/useStudentsHook";
import { Icon } from "@iconify/react";
import Select from "react-select";
import { toast, ToastContainer } from "react-toastify";
import { useParams } from "next/navigation";
import {
  computeEndTime,
  doSessionsOverlap,
  generateSlotOptions,
} from "./lib/subscribeStudentHelpers";
import BackendSearchSelect from "@/components/ui/backend-search-select";
import { useDebounce } from "@/hooks/useDebounce";
import PaymentModal from "./PaymentModal";
import AddTeacherAvailabilityModal from "./components/AddTeacherAvailabilityModal";
import StudentPackageSubscription from "./components/StudentPackageSubscription";
import Can, { useCan } from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function SubscribeStudentForm() {
  const {
    register,
    formState: { errors },
    handleSubmit,
    control,
    reset,
    setValue,
    watch,
  } = useForm();
  const t = useTranslations();
  const { id } = useParams();
  const { can } = useCan();
  const studentsHook = useStudentsHook();
  const {
    activateData,
    loading,
    loadingCourses,
    coursesData,
    currentData,
    getCurrentData,
    getCourses,
    getPackages,
    packagesData,
    getPackageDetails,
    loadingPackages,
    getCitiesData,
    citiesData,
    loadingCites,
    onlineTeachersData,
    loadingOnlineTeachers,
    getOnlineTeachers,
    availabilitySlots,
    loadingAvailability,
    getTeacherAvailability,
    addTeacherAvailability,
    loadingAddAvailability,
    bookOnlineLesson,
    fetchOnlineGrades,
    onlineGradesOptions,
    loadingOnlineGrades,
  } = studentsHook;

  const locale = t("locale");

  const [coursesPaymentType, setCoursesPaymentType] = useState("free");
  const [packagesPaymentType, setPackagesPaymentType] = useState("free");
  const [subscriptionType, setSubscriptionType] = useState(null);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [packageCourses, setPackageCourses] = useState([]);
  const [loadingPackageDetails, setLoadingPackageDetails] = useState(false);
  const [packageTeachers, setPackageTeachers] = useState({});
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);

  // Online booking state
  const [selectedOnlineGradeId, setSelectedOnlineGradeId] = useState(null);
  const [selectedOnlineTeacher, setSelectedOnlineTeacher] = useState(null);
  const [selectedOnlineCourse, setSelectedOnlineCourse] = useState(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [selectedOnlineSessions, setSelectedOnlineSessions] = useState([]);
  const [onlineWithoutInvoice, setOnlineWithoutInvoice] = useState(false);
  const [teacherSearch, setTeacherSearch] = useState("");
  const debouncedTeacherSearch = useDebounce(teacherSearch, 500);

  const getSlotDisableReason = (slotOption) => {
    if (!slotOption || !selectedDate) return null;
    const isAlreadyAdded = selectedOnlineSessions.some(
      (session) =>
        String(session.teacher_id) === String(selectedOnlineTeacher?.value) &&
        session.date === selectedDate &&
        session.start_time === slotOption.start_time &&
        Number(session.hours) === Number(slotOption.hours),
    );
    if (isAlreadyAdded) return "alreadyAdded";
    if (isSlotOverlappingWithSelected(slotOption)) return "overlaps";
    return null;
  };

  const isSlotOverlappingWithSelected = (slotOption) => {
    if (!slotOption || !selectedDate) return false;
    return selectedOnlineSessions.some((session) =>
      doSessionsOverlap(
        {
          date: selectedDate,
          start_time: slotOption.start_time,
          hours: slotOption.hours,
        },
        session,
      ),
    );
  };

  const handleAddOnlineSession = () => {
    if (!selectedOnlineGradeId) {
      toast.error(t("Students.subscribe.selectGradeFirst"));
      return;
    }
    if (!selectedOnlineTeacher) {
      toast.error(t("Students.subscribe.selectTeacherError"));
      return;
    }
    if (!selectedOnlineCourse) {
      toast.error(t("Students.subscribe.selectCourseError"));
      return;
    }
    if (!selectedDate) {
      toast.error(t("Students.subscribe.selectDateError"));
      return;
    }
    if (!selectedSlot) {
      toast.error(t("Students.subscribe.selectSlotError"));
      return;
    }

    const disableReason = getSlotDisableReason(selectedSlot);
    if (disableReason === "alreadyAdded") {
      toast.error(t("Students.subscribe.slotAlreadyAdded"));
      return;
    }
    if (disableReason === "overlaps") {
      toast.error(t("Students.subscribe.slotOverlapsSelected"));
      return;
    }

    const hourlyPrice =
      selectedOnlineCourse.salary !== null &&
      selectedOnlineCourse.salary !== undefined
        ? Number(selectedOnlineCourse.salary)
        : 0;
    const hours = Number(selectedSlot.hours || 1);
    const originalPrice = Number((hourlyPrice * hours).toFixed(2));
    const endTime = computeEndTime(selectedSlot.start_time, hours);
    const gradeObj = (onlineGradesOptions || []).find(
      (g) => String(g.value) === String(selectedOnlineGradeId),
    );

    const newSession = {
      id: `${selectedOnlineTeacher.value}-${selectedDate}-${selectedSlot.start_time}-${hours}-${Date.now()}`,
      grade_id: selectedOnlineGradeId ? Number(selectedOnlineGradeId) : null,
      grade_label: gradeObj?.label || "---",
      teacher_id: Number(selectedOnlineTeacher.value),
      teacher_label:
        selectedOnlineTeacher.label ||
        selectedOnlineTeacher.name ||
        `#${selectedOnlineTeacher.value}`,
      course_id: Number(selectedOnlineCourse.value),
      course_label:
        selectedOnlineCourse.label || `#${selectedOnlineCourse.value}`,
      date: selectedDate,
      start_time: selectedSlot.start_time,
      end_time: endTime,
      hours,
      original_price: originalPrice,
      custom_price: String(originalPrice),
    };

    setSelectedOnlineSessions((prev) => [...prev, newSession]);
    setSelectedSlot(null);
  };

  const handleUpdateSessionPrice = (sessionId, newPrice) => {
    setSelectedOnlineSessions((prev) =>
      prev.map((session) =>
        session.id === sessionId
          ? { ...session, custom_price: newPrice }
          : session,
      ),
    );
  };

  const handleResetSessionPrice = (sessionId) => {
    setSelectedOnlineSessions((prev) =>
      prev.map((session) =>
        session.id === sessionId
          ? { ...session, custom_price: String(session.original_price) }
          : session,
      ),
    );
  };

  const handleRemoveOnlineSession = (sessionId) => {
    setSelectedOnlineSessions((prev) =>
      prev.filter((session) => session.id !== sessionId),
    );
  };

  // Payment Link Popup Modal state
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentInvoiceUrl, setPaymentInvoiceUrl] = useState("");
  const [isCopied, setIsCopied] = useState(false);

  // Add Availability Slot Modal state
  const [isAddSlotModalOpen, setIsAddSlotModalOpen] = useState(false);

  const handleSlotAdded = async ({ teacher_id, date }) => {
    setSelectedDate(date);
    await getTeacherAvailability(teacher_id, date);
  };

  // 1. Fetch current student data only once when id is present
  useEffect(() => {
    if (id) {
      getCurrentData(id);
    }
  }, [id, locale]);

  // 2. Fetch courses ONLY on-demand when subscriptionType is 1 (Course)
  useEffect(() => {
    const gradeId = currentData?.grade_id;
    if (subscriptionType === 1 && gradeId) {
      getCourses(gradeId, locale);
    }
  }, [subscriptionType, currentData?.grade_id, locale]);

  // 3. Fetch packages ONLY on-demand when subscriptionType is 2 (Package)
  useEffect(() => {
    const gradeId = currentData?.grade_id;
    if (subscriptionType === 2 && gradeId) {
      const specialityValue = currentData?.specialty ?? "";
      getPackages(gradeId, specialityValue, locale);
    }
  }, [subscriptionType, currentData?.grade_id, currentData?.specialty, locale]);

  // 4. Fetch online teachers & online grades ONLY on-demand when subscriptionType is 3 (Online)
  useEffect(() => {
    if (subscriptionType === 3 && id) {
      getOnlineTeachers(debouncedTeacherSearch, id, selectedOnlineGradeId);
    }
  }, [subscriptionType, debouncedTeacherSearch, id, selectedOnlineGradeId]);

  useEffect(() => {
    if (subscriptionType === 3 && (!onlineGradesOptions || onlineGradesOptions.length === 0)) {
      fetchOnlineGrades();
    }
  }, [subscriptionType]);

  // Default selected grade for Online Teacher booking to student's grade
  useEffect(() => {
    if (currentData?.grade_id) {
      setSelectedOnlineGradeId(currentData.grade_id);
    }
  }, [currentData?.grade_id]);

  // 5. Fetch cities ONLY on-demand when Address modal is opened
  useEffect(() => {
    if (isAddressModalOpen && (!citiesData || citiesData.length === 0)) {
      getCitiesData(locale);
    }
  }, [isAddressModalOpen, locale]);

  const onSubmit = (values) => {
    values.user_id = id;

    if (subscriptionType === 3) {
      if (selectedOnlineSessions.length === 0) {
        toast.error(t("Students.subscribe.selectAtLeastOneSession"));
        return;
      }

      const hasInvalidPrice = selectedOnlineSessions.some((session) => {
        if (
          session.custom_price === "" ||
          session.custom_price === null ||
          session.custom_price === undefined
        ) {
          return true;
        }
        const numericPrice = Number(session.custom_price);
        if (Number.isNaN(numericPrice) || numericPrice < 0) {
          return true;
        }
        if (!onlineWithoutInvoice && numericPrice <= 0) {
          return true;
        }
        return false;
      });

      if (hasInvalidPrice) {
        toast.error(t("Students.subscribe.invalidSessionPrice"));
        return;
      }

      const onlinePayload = {
        user_id: id,
        without_invoice: onlineWithoutInvoice,
        lessons: selectedOnlineSessions,
      };

      bookOnlineLesson(onlinePayload, locale, (invoiceUrl) => {
        reset({
          subscription_options: null,
          course_id: null,
          package_id: null,
          subscription_type: null,
          custom_price: "",
          city: null,
          address: "",
        });
        setSubscriptionType(null);
        setSelectedOnlineGradeId(currentData?.grade_id ?? null);
        setSelectedOnlineTeacher(null);
        setSelectedOnlineCourse(null);
        setSelectedDate("");
        setSelectedSlot(null);
        setSelectedOnlineSessions([]);
        setOnlineWithoutInvoice(false);

        if (invoiceUrl) {
          setPaymentInvoiceUrl(invoiceUrl);
          setIsPaymentModalOpen(true);
        }
      });
      return;
    }

    const isPackageSub = subscriptionType === 2;
    const isCourseSub = subscriptionType === 1;
    const paymentStatus = isPackageSub
      ? packagesPaymentType
      : coursesPaymentType;

    // Validation: Teacher selection is mandatory only when there are multiple teachers (> 1)
    if (isCourseSub) {
      const currentCourseId = values.course_id?.value ?? values.course_id;
      const selectedCourse = coursesData?.find(
        (c) => String(c.value) === String(currentCourseId),
      );
      const teacherCount = (selectedCourse?.teachers || []).length;

      if (teacherCount > 1) {
        const selectedTeacherId = values.teacher_id?.value ?? values.teacher_id;
        if (!selectedTeacherId) {
          toast.error(t("Students.subscribe.selectCourseTeacherError"));
          return;
        }
      }
    }

    if (isPackageSub && !isInteractivePackage) {
      if (packageCourses.length > 0) {
        const missingTeacherCourses = packageCourses.filter((course) => {
          const teachers = Array.isArray(course.teachers)
            ? course.teachers
            : [];
          return teachers.length > 1 && !packageTeachers[course.id];
        });

        if (missingTeacherCourses.length > 0) {
          toast.error(
            `${t("Students.subscribe.selectPackageTeachersError")} (${missingTeacherCourses.map((c) => c.name).join("، ")})`,
          );
          return;
        }
      }
    }

    const packageTeachersPayload = Object.entries(packageTeachers)
      .filter(([_, tId]) => Boolean(tId))
      .map(([cId, tId]) => ({
        course_id: Number(cId),
        teacher_id: Number(tId),
      }));

    const formData = {
      ...values,
      user_id: values.user_id || id,
      status: paymentStatus,
      ...(isCourseSub
        ? {
            teacher_id: values.teacher_id?.value ?? values.teacher_id,
          }
        : {}),
      ...(isPackageSub && packageTeachersPayload.length > 0
        ? {
            teachers: packageTeachersPayload,
          }
        : {}),
    };

    activateData(formData, locale, () => {
      reset({
        subscription_options: null,
        course_id: null,
        teacher_id: null,
        package_id: null,
        subscription_type: null,
        custom_price: "",
        city: null,
        address: "",
      });
      setSubscriptionType(null);
      setSelectedPackage(null);
      setPackageCourses([]);
      setPackageTeachers({});
      setCoursesPaymentType("free");
      setPackagesPaymentType("free");
    });
  };

  const options = [
    { value: "per_semester", label: t("Students.options.perSimister") },
    { value: "per_month", label: t("Students.options.perMonth") },
  ];

  const canBookOnlineLesson = can(permissions.bookings.bookLesson);

  const subscriptionOptions = [
    { value: 1, label: t("Students.options.course") },
    { value: 2, label: t("Students.options.package") },
    ...(canBookOnlineLesson
      ? [{ value: 3, label: t("Students.options.online") }]
      : []),
  ];

  const isInteractivePackage =
    subscriptionType === 2 &&
    selectedPackage?.type &&
    (selectedPackage.type.toLowerCase() === "daheh" ||
      selectedPackage.type.toLowerCase() === "vip" ||
      selectedPackage.type.toLowerCase() === "online");

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols- gap-6">
          {/* subscriptionOptions */}
          <div className="col-span-2 flex flex-col gap-2">
            <Label htmlFor="subscription_options">
              {t("Students.StoreStudents.subscribtionTypeSelectKey")}
            </Label>
            <Controller
              control={control}
              name="subscription_options"
              render={({ field: { onChange, value, ref } }) => (
                <Select
                  inputId="subscription_options"
                  inputRef={ref}
                  isClearable={false}
                  isSearchable={false}
                  name="subscription_options"
                  options={subscriptionOptions}
                  className="react-select"
                  classNamePrefix="select"
                  onChange={(selectedOption) => {
                    const val = selectedOption ? selectedOption.value : "";
                    onChange(val);
                    setSubscriptionType(val);
                    setSelectedPackage(null);
                    setValue("course_id", null);
                    setValue("package_id", null);
                    setValue("subscription_type", null);
                    setValue("custom_price", "");
                  }}
                  value={
                    subscriptionOptions.find(
                      (option) => String(option.value) === String(value),
                    ) || null
                  }
                />
              )}
            />
          </div>

          {/* courses handling */}
          {subscriptionType === 1 && (
            <>
              {/* Course select */}
              <div className="col-span-2 flex flex-col gap-2">
                <Label htmlFor="course_id">
                  {t("Students.EditStudents.selectKey")}
                </Label>
                <Controller
                  control={control}
                  name="course_id"
                  rules={{
                    required: t("Students.StoreStudents.formErrors.required"),
                  }}
                  render={({ field: { onChange, value, ref } }) => (
                    <Select
                      inputRef={ref}
                      isClearable={false}
                      isSearchable={false}
                      name="course_id"
                      options={coursesData}
                      className="react-select"
                      classNamePrefix="select"
                      onChange={(val) => {
                        onChange(val);
                        const currentCourseId = val?.value ?? val;
                        const selectedCourse = coursesData?.find(
                          (c) => String(c.value) === String(currentCourseId),
                        );
                        const firstTeacher = selectedCourse?.teachers?.[0];
                        if (firstTeacher) {
                          setValue("teacher_id", {
                            value: firstTeacher.id,
                            label: firstTeacher.name,
                          });
                        } else {
                          setValue("teacher_id", null);
                        }
                      }}
                      value={value}
                      isDisabled={loadingCourses}
                    />
                  )}
                />
                {errors["course_id"] && (
                  <Label htmlFor="course_id" className="text-red-600 mt-2">
                    {errors["course_id"].message}
                  </Label>
                )}
              </div>

              {/* Teacher select (Required) */}
              {(() => {
                const currentCourseId =
                  watch("course_id")?.value ?? watch("course_id");
                const selectedCourse = coursesData?.find(
                  (c) => String(c.value) === String(currentCourseId),
                );
                const teacherOptions = (selectedCourse?.teachers || []).map(
                  (t) => ({
                    value: t.id,
                    label: t.name,
                  }),
                );

                // Only show teacher selector when there are multiple teachers (> 1)
                if (teacherOptions.length <= 1) {
                  return null;
                }

                return (
                  <div className="col-span-2 flex flex-col gap-2">
                    <Label htmlFor="teacher_id">
                      {t("Students.StoreStudents.teacher")}{" "}
                    </Label>
                    <Controller
                      control={control}
                      name="teacher_id"
                      rules={{
                        required:
                          t(
                            "Students.StoreStudents.formErrors.teacherRequired",
                          ) || t("Students.StoreStudents.formErrors.required"),
                      }}
                      render={({ field: { onChange, value, ref } }) => {
                        const selectedTeacherOption =
                          teacherOptions.find(
                            (opt) =>
                              String(opt.value) ===
                              String(value?.value ?? value),
                          ) || null;

                        return (
                          <Select
                            inputRef={ref}
                            isClearable={false}
                            isSearchable={true}
                            name="teacher_id"
                            options={teacherOptions}
                            placeholder={
                              !currentCourseId
                                ? t("Students.subscribe.selectCourseFirst")
                                : teacherOptions.length === 0
                                  ? t("Students.subscribe.noTeachersAvailable")
                                  : t("Students.subscribe.selectTeacher")
                            }
                            className="react-select"
                            classNamePrefix="select"
                            onChange={(val) => onChange(val)}
                            value={selectedTeacherOption}
                            isDisabled={
                              !currentCourseId || teacherOptions.length === 0
                            }
                            noOptionsMessage={() =>
                              t("Students.subscribe.noTeachersAvailable")
                            }
                          />
                        );
                      }}
                    />
                    {errors["teacher_id"] && (
                      <Label htmlFor="teacher_id" className="text-red-600 mt-2">
                        {errors["teacher_id"].message}
                      </Label>
                    )}
                  </div>
                );
              })()}

              {/*courses subscription_type */}
              <div className="col-span-2 flex flex-col gap-2">
                <Label htmlFor="subscription_type">
                  {t("Students.StoreStudents.subscribtionTypeSelectKey")}
                </Label>
                <Controller
                  control={control}
                  name="subscription_type"
                  rules={{
                    required: t("Students.StoreStudents.formErrors.required"),
                  }}
                  render={({ field: { onChange, value, ref } }) => (
                    <Select
                      inputRef={ref}
                      isClearable={false}
                      isSearchable={false}
                      name="subscription_type"
                      options={options}
                      className="react-select"
                      classNamePrefix="select"
                      onChange={(selectedOption) => {
                        onChange(selectedOption ? selectedOption.value : null);
                      }}
                      value={
                        options.find((option) => option.value === value) || null
                      }
                    />
                  )}
                />
                {errors["subscription_type"] && (
                  <Label
                    htmlFor="subscription_type"
                    className="text-red-600 mt-2"
                  >
                    {errors["subscription_type"].message}
                  </Label>
                )}
              </div>

              {/*Courses Payment Type Selection */}
              <div className="col-span-2 flex flex-col gap-2">
                <Label>{t("Students.StoreStudents.paymentType")}</Label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      value="free"
                      checked={coursesPaymentType === "free"}
                      onChange={() => setCoursesPaymentType("free")}
                    />
                    {t("Students.StoreStudents.free")}
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      value="paid"
                      checked={coursesPaymentType === "paid"}
                      onChange={() => setCoursesPaymentType("paid")}
                    />
                    {t("Students.StoreStudents.paid")}
                  </label>
                </div>
              </div>

              {/* Price */}
              {coursesPaymentType === "paid" && (
                <div className="col-span-2 flex flex-col gap-2">
                  <Label htmlFor="custom_price">
                    {t("Students.StoreStudents.customPrice")}
                  </Label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder={t(
                      "Students.StoreStudents.placeholders.customPrice",
                    )}
                    id="custom_price"
                    {...register("custom_price", {
                      required: t("Students.StoreStudents.formErrors.required"), // Add required validation
                      min: 0,
                    })}
                  />
                  {/* Required field error message */}
                  {errors["custom_price"]?.type === "required" && (
                    <Label htmlFor="custom_price" className="text-red-600 mt-2">
                      {errors["custom_price"].message}
                    </Label>
                  )}

                  {/* Minimum value error message */}
                  {errors["custom_price"]?.type === "min" && (
                    <Label htmlFor="custom_price" className="text-red-600 mt-2">
                      {t("Students.StoreStudents.formErrors.priceMin")}
                    </Label>
                  )}
                </div>
              )}

              {/* Add Session Button */}
              {selectedOnlineTeacher && selectedDate && (
                <div className="col-span-2 flex justify-end">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleAddOnlineSession}
                    className="gap-2 border-primary text-primary hover:bg-primary hover:text-white"
                  >
                    <Icon icon="lucide:plus-circle" className="w-4 h-4" />
                    {t("Students.subscribe.addSession")}
                  </Button>
                </div>
              )}

              {/* Selected Sessions Review List */}
              {selectedOnlineSessions.length > 0 && (
                <div className="col-span-2 rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-card p-4 space-y-3 shadow-sm">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-gray-100 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <Icon
                        icon="lucide:calendar-check-2"
                        className="w-5 h-5 text-primary"
                      />
                      <span className="font-semibold text-sm">
                        {t("Students.subscribe.selectedSessions")} (
                        {selectedOnlineSessions.length})
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedOnlineSessions([])}
                      className="text-xs text-destructive hover:text-destructive h-7 px-2"
                    >
                      {t("Students.subscribe.clearAll")}
                    </Button>
                  </div>

                  <div className="space-y-2.5">
                    {selectedOnlineSessions.map((session) => {
                      const isModified =
                        String(session.custom_price) !==
                        String(session.original_price);
                      return (
                        <div
                          key={session.id}
                          className="rounded-lg border border-gray-200 dark:border-slate-800 bg-gray-50/70 dark:bg-slate-900/40 p-3 flex flex-col gap-3"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="space-y-1 text-xs sm:text-sm">
                              <div className="font-semibold text-foreground flex flex-wrap items-center gap-x-2 gap-y-1">
                                <span>{session.teacher_label}</span>
                                <span className="text-muted-foreground">•</span>
                                <span className="text-primary">
                                  {session.course_label}
                                </span>
                                <span className="text-muted-foreground">•</span>
                                <span className="text-muted-foreground font-normal">
                                  {session.grade_label}
                                </span>
                              </div>
                              <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <Icon
                                    icon="lucide:calendar"
                                    className="w-3.5 h-3.5"
                                  />
                                  {session.date}
                                </span>
                                <span
                                  dir="ltr"
                                  className="flex items-center gap-1"
                                >
                                  <Icon
                                    icon="lucide:clock"
                                    className="w-3.5 h-3.5"
                                  />
                                  {session.start_time} - {session.end_time}
                                </span>
                                <span>
                                  ({session.hours}{" "}
                                  {t("Students.subscribe.hoursCount")})
                                </span>
                              </div>
                            </div>

                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() =>
                                handleRemoveOnlineSession(session.id)
                              }
                              title={t("Students.subscribe.removeSession")}
                              className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10 shrink-0"
                            >
                              <Icon icon="lucide:trash-2" className="w-4 h-4" />
                            </Button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end pt-2 border-t border-gray-200/70 dark:border-slate-800">
                            <div className="text-xs text-muted-foreground">
                              {t("Students.subscribe.originalPrice")}:{" "}
                              <span className="font-semibold text-foreground">
                                {session.original_price}{" "}
                                {t("Students.subscribe.currencyKwd")}
                              </span>
                            </div>

                            <div className="flex flex-col gap-1">
                              <Label
                                htmlFor={`session-price-${session.id}`}
                                className="text-xs"
                              >
                                {t("Students.subscribe.sessionPrice")} (
                                {t("Students.subscribe.currencyKwd")})
                              </Label>
                              <div className="flex items-center gap-1.5">
                                <Input
                                  id={`session-price-${session.id}`}
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  value={session.custom_price}
                                  onChange={(e) =>
                                    handleUpdateSessionPrice(
                                      session.id,
                                      e.target.value,
                                    )
                                  }
                                  className="h-8 text-sm"
                                />
                                {isModified && (
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() =>
                                      handleResetSessionPrice(session.id)
                                    }
                                    className="h-8 px-2 text-xs shrink-0"
                                  >
                                    {t("Students.subscribe.resetPrice")}
                                  </Button>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Global "Book without invoice" toggle */}
              <div className="col-span-2 rounded-lg border border-gray-200 dark:border-slate-800 bg-gray-50/60 dark:bg-slate-900/30 p-3.5 flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <Label
                    htmlFor="online_without_invoice"
                    className="text-sm font-semibold cursor-pointer"
                  >
                    {t("Students.subscribe.withoutInvoice")}
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    {t("Students.subscribe.withoutInvoiceDesc")}
                  </p>
                </div>
                <Switch
                  id="online_without_invoice"
                  checked={onlineWithoutInvoice}
                  onCheckedChange={setOnlineWithoutInvoice}
                />
              </div>

              {/* Live Price & Invoice Preview */}
              {(selectedOnlineSessions.length > 0 || selectedOnlineCourse) && (
                <div className="col-span-2 rounded-lg border border-primary/20 bg-primary/5 p-4 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                      <Icon icon="lucide:receipt" className="w-4 h-4" />
                      <span>{t("Students.subscribe.invoicePreview")}</span>
                    </div>
                    {onlineWithoutInvoice && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200 px-2.5 py-0.5 text-xs font-medium">
                        <Icon icon="lucide:check-circle" className="w-3.5 h-3.5" />
                        {t("Students.subscribe.withoutInvoiceBadge")}
                      </span>
                    )}
                  </div>
                  {selectedOnlineSessions.length > 0 ? (
                    (() => {
                      const totalSessions = selectedOnlineSessions.length;
                      const totalHours = selectedOnlineSessions.reduce(
                        (sum, s) => sum + Number(s.hours || 0),
                        0,
                      );
                      const totalPrice = selectedOnlineSessions
                        .reduce((sum, s) => {
                          const p = Number(s.custom_price);
                          return sum + (Number.isNaN(p) ? 0 : p);
                        }, 0)
                        .toFixed(2);
                      return (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm pt-1">
                          <div className="flex flex-col">
                            <span className="text-xs text-muted-foreground">
                              {t("Students.subscribe.totalSessionsLabel")}
                            </span>
                            <span className="font-semibold text-foreground">
                              {totalSessions}
                            </span>
                          </div>
                          <div className="flex flex-col">
                            <span className="text-xs text-muted-foreground">
                              {t("Students.subscribe.totalHoursLabel")}
                            </span>
                            <span className="font-semibold text-foreground">
                              {totalHours}
                            </span>
                          </div>
                          <div className="flex flex-col">
                            <span className="text-xs text-muted-foreground">
                              {t("Students.subscribe.totalInvoice")}
                            </span>
                            <span className="font-bold text-primary text-base">
                              {totalPrice} {t("Students.subscribe.currencyKwd")}
                            </span>
                          </div>
                        </div>
                      );
                    })()
                  ) : (
                    (() => {
                      const hourlyPrice =
                        selectedOnlineCourse.salary !== null &&
                        selectedOnlineCourse.salary !== undefined
                          ? Number(selectedOnlineCourse.salary)
                          : null;
                      const hours = selectedSlot?.hours
                        ? Number(selectedSlot.hours)
                        : 1;
                      const total =
                        hourlyPrice !== null
                          ? (hourlyPrice * hours).toFixed(2)
                          : null;
                      return (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm pt-1">
                          <div className="flex flex-col">
                            <span className="text-xs text-muted-foreground">
                              {t("Students.subscribe.hourlyPrice")}
                            </span>
                            <span className="font-semibold text-foreground">
                              {hourlyPrice !== null
                                ? `${hourlyPrice} ${t("Students.subscribe.currencyKwd")}`
                                : "---"}
                            </span>
                          </div>
                          <div className="flex flex-col">
                            <span className="text-xs text-muted-foreground">
                              {t("Students.subscribe.hoursCount")}
                            </span>
                            <span className="font-semibold text-foreground">
                              {hours}
                            </span>
                          </div>
                          <div className="flex flex-col">
                            <span className="text-xs text-muted-foreground">
                              {t("Students.subscribe.totalInvoice")}
                            </span>
                            <span className="font-bold text-primary text-base">
                              {total !== null
                                ? `${total} ${t("Students.subscribe.currencyKwd")}`
                                : "---"}
                            </span>
                          </div>
                        </div>
                      );
                    })()
                  )}
                </div>
              )}
            </>
          )}

          {/* packages handling */}
          {subscriptionType === 2 && (
            <>
              {/* Package select */}
              <div className="col-span-2 flex flex-col gap-2">
                <Label htmlFor="package_id">
                  {t("Students.EditStudents.packageSelectKey")}
                </Label>
                <Controller
                  control={control}
                  name="package_id"
                  rules={{
                    required: t("Students.StoreStudents.formErrors.required"),
                  }}
                  render={({ field: { onChange, value, ref } }) => (
                    <Select
                      inputRef={ref}
                      isClearable={false}
                      isSearchable={false}
                      name="package_id"
                      options={packagesData}
                      className="react-select"
                      classNamePrefix="select"
                      onChange={(selectedOption) => {
                        onChange(selectedOption);
                        setSelectedPackage(selectedOption);
                        setPackageTeachers({});
                        setPackageCourses([]);

                        // Check if package type requires Address Modal (Diamond, Book, Silver, Daheh, Vip)
                        const pkgType = selectedOption?.type?.toLowerCase();
                        if (
                          pkgType === "diamond" ||
                          pkgType === "book" ||
                          pkgType === "silver" ||
                          pkgType === "daheh" ||
                          pkgType === "vip"
                        ) {
                          setIsAddressModalOpen(true);
                        } else {
                          setIsAddressModalOpen(false);
                        }

                        // Fetch package details to get courses & teachers if not purely online
                        const isPureOnline = pkgType === "online";

                        if (selectedOption?.value && !isPureOnline) {
                          setLoadingPackageDetails(true);
                          getPackageDetails(selectedOption.value, locale)
                            .then((pkgDetails) => {
                              if (
                                pkgDetails?.courses &&
                                Array.isArray(pkgDetails.courses)
                              ) {
                                setPackageCourses(pkgDetails.courses);
                                const defaultTeachers = {};
                                pkgDetails.courses.forEach((course) => {
                                  const teachers = Array.isArray(
                                    course.teachers,
                                  )
                                    ? course.teachers
                                    : [];
                                  if (teachers.length > 0) {
                                    defaultTeachers[course.id] = teachers[0].id;
                                  }
                                });
                                setPackageTeachers(defaultTeachers);
                              } else {
                                setPackageCourses([]);
                                setPackageTeachers({});
                              }
                            })
                            .finally(() => {
                              setLoadingPackageDetails(false);
                            });
                        }
                      }}
                      value={value}
                      isDisabled={loadingPackages}
                    />
                  )}
                />
                {errors["package_id"] && (
                  <Label htmlFor="package_id" className="text-red-600 mt-2">
                    {errors["package_id"].message}
                  </Label>
                )}
              </div>

              {/* Package Courses & Teachers Selection (Rendered when package has courses with > 1 teacher) */}
              {loadingPackageDetails && (
                <div className="col-span-2 flex items-center justify-center p-4 bg-muted/20 rounded-md">
                  <CircularProgress size="sm" />
                  <span className="ltr:ml-2 rtl:mr-2 text-sm text-muted-foreground">
                    {t("Students.subscribe.loadingPackageDetails")}
                  </span>
                </div>
              )}

              {!loadingPackageDetails &&
                (() => {
                  const coursesWithMultipleTeachers = packageCourses.filter(
                    (course) => {
                      const teachers = Array.isArray(course.teachers)
                        ? course.teachers
                        : course.teacher
                          ? [course.teacher]
                          : [];
                      return teachers.length > 1;
                    },
                  );

                  if (coursesWithMultipleTeachers.length === 0) {
                    return null;
                  }

                  return (
                    <div className="col-span-2 flex flex-col gap-3 p-4 border border-default-200 rounded-lg bg-default-50/50">
                      <div className="flex flex-col gap-1">
                        <Label className="text-sm font-semibold text-foreground">
                          {t(
                            "Students.subscribe.packageCoursesTeachersTitle",
                          )}{" "}
                        </Label>
                      </div>

                      <div className="grid grid-cols-1 gap-4 mt-2">
                        {coursesWithMultipleTeachers.map((course) => {
                          const teachers = Array.isArray(course.teachers)
                            ? course.teachers
                            : course.teacher
                              ? [course.teacher]
                              : [];
                          const teacherOpts = teachers.map((t) => ({
                            value: t.id,
                            label: t.name,
                          }));
                          const currentTeacherId = packageTeachers[course.id];
                          const selectedVal =
                            teacherOpts.find(
                              (opt) =>
                                String(opt.value) === String(currentTeacherId),
                            ) || null;

                          return (
                            <div
                              key={course.id}
                              className="flex flex-col gap-1.5 p-3 bg-background border border-default-200 rounded-md"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-foreground">
                                  {course.name}
                                </span>
                              </div>
                              <Select
                                isClearable={false}
                                isSearchable={true}
                                options={teacherOpts}
                                value={selectedVal}
                                onChange={(opt) => {
                                  setPackageTeachers((prev) => ({
                                    ...prev,
                                    [course.id]: opt ? opt.value : null,
                                  }));
                                }}
                                placeholder={t(
                                  "Students.subscribe.selectTeacher",
                                )}
                                className="react-select"
                                classNamePrefix="select"
                                noOptionsMessage={() =>
                                  t("Students.subscribe.noTeachers")
                                }
                              />
                              {!currentTeacherId && (
                                <span className="text-xs text-destructive">
                                  {t(
                                    "Students.subscribe.teacherSelectionRequired",
                                  )}
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

              {/* If package is Daheh, Vip, or Online -> Interactive Booking Flow */}
              {isInteractivePackage ? (
                <StudentPackageSubscription
                  studentId={id}
                  parentPackageId={selectedPackage?.value}
                  packageType={selectedPackage?.type}
                  useStudentsHookInstance={studentsHook}
                  cityId={watch("city")?.value}
                  address={watch("address")}
                  packageTeachers={packageTeachers}
                  packageCourses={packageCourses}
                  studentEmail={currentData?.email}
                  studentGradeId={currentData?.grade_id}
                  studentSpecialty={currentData?.specialty}
                  onBookingSuccess={(paymentUrl) => {
                    if (paymentUrl) {
                      setPaymentInvoiceUrl(paymentUrl);
                      setIsPaymentModalOpen(true);
                    }
                  }}
                />
              ) : (
                <>
                  {/*Packages Payment Type Selection */}
                  <div className="col-span-2 flex flex-col gap-2">
                    <Label>{t("Students.StoreStudents.paymentType")}</Label>
                    <div className="flex gap-4">
                      <label className="flex items-center gap-2">
                        <input
                          type="radio"
                          value="free"
                          checked={packagesPaymentType === "free"}
                          onChange={() => setPackagesPaymentType("free")}
                        />
                        {t("Students.StoreStudents.free")}
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="radio"
                          value="paid"
                          checked={packagesPaymentType === "paid"}
                          onChange={() => setPackagesPaymentType("paid")}
                        />
                        {t("Students.StoreStudents.paid")}
                      </label>
                    </div>
                  </div>

                  {/* Package Price */}
                  {packagesPaymentType === "paid" && (
                    <div className="col-span-2 flex flex-col gap-2">
                      <Label htmlFor="custom_price">
                        {t("Students.StoreStudents.customPrice")}
                      </Label>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder={t(
                          "Students.StoreStudents.placeholders.customPrice",
                        )}
                        id="custom_price"
                        {...register("custom_price", {
                          required: t(
                            "Students.StoreStudents.formErrors.required",
                          ), // Add required validation
                          min: 0,
                        })}
                      />

                      {/* Required field error message */}
                      {errors["custom_price"]?.type === "required" && (
                        <Label
                          htmlFor="custom_price"
                          className="text-red-600 mt-2"
                        >
                          {errors["custom_price"].message}
                        </Label>
                      )}

                      {/* Minimum value error message */}
                      {errors["custom_price"]?.type === "min" && (
                        <Label
                          htmlFor="custom_price"
                          className="text-red-600 mt-2"
                        >
                          {t("Students.StoreStudents.formErrors.priceMin")}
                        </Label>
                      )}
                    </div>
                  )}
                </>
              )}
            </>
          )}

          {/* Online Teacher handling */}
          {subscriptionType === 3 && (
            <>
              {/* Online Grade select (defaults to student's grade) */}
              <div className="col-span-2 flex flex-col gap-2">
                <Label htmlFor="online_grade_id">
                  {t("Courses.StoreCourses.grade")}
                </Label>
                <Select
                  inputId="online_grade_id"
                  isClearable
                  isSearchable={false}
                  isLoading={loadingOnlineGrades}
                  className="react-select"
                  classNamePrefix="select"
                  placeholder={t("Courses.StoreCourses.grade")}
                  options={onlineGradesOptions}
                  value={
                    onlineGradesOptions.find(
                      (option) =>
                        String(option.value) === String(selectedOnlineGradeId),
                    ) || null
                  }
                  onChange={(option) => {
                    setSelectedOnlineGradeId(option ? option.value : null);
                    setSelectedOnlineTeacher(null);
                    setSelectedOnlineCourse(null);
                    setSelectedSlot(null);
                  }}
                />
              </div>

              {/* Online Teacher select with Backend Search */}
              <div className="col-span-2 flex flex-col gap-2">
                <Label htmlFor="online_teacher_id">
                  {t("Students.subscribe.selectOnlineTeacher")}
                </Label>
                <BackendSearchSelect
                  placeholder={t("Students.subscribe.placeholderOnlineTeacher")}
                  searchPlaceholder={t(
                    "Students.subscribe.placeholderOnlineTeacher",
                  )}
                  options={onlineTeachersData || []}
                  loading={loadingOnlineTeachers}
                  onSearchChange={(val) => setTeacherSearch(val)}
                  onValueChange={(val) => {
                    const foundTeacher = (onlineTeachersData || []).find(
                      (item) => String(item.id || item.value) === String(val),
                    );
                    const teacherObj = foundTeacher || { value: val, id: val };
                    setSelectedOnlineTeacher(teacherObj);
                    setSelectedOnlineCourse(null);
                    setSelectedSlot(null);
                    if (val && selectedDate) {
                      getTeacherAvailability(val, selectedDate);
                    }
                  }}
                />
              </div>

              {/* Online Subject (course_id) select filtered to selected teacher + grade */}
              {(() => {
                const onlineCourseOptions = (
                  selectedOnlineTeacher?.courses || []
                ).reduce((acc, course) => {
                  const matchedGrade = (course.grades || []).find(
                    (g) =>
                      selectedOnlineGradeId &&
                      String(g.id) === String(selectedOnlineGradeId),
                  );
                  if (matchedGrade?.course_id) {
                    acc.push({
                      value: matchedGrade.course_id,
                      label: course.course_name || course.name,
                      salary: matchedGrade.salary ?? null,
                    });
                  }
                  return acc;
                }, []);

                return (
                  <div className="col-span-2 flex flex-col gap-2">
                    <Label htmlFor="online_course_id">
                      {t("Students.subscribe.selectSubject")}{" "}
                      <span className="text-red-600">*</span>
                    </Label>
                    <Select
                      inputId="online_course_id"
                      isClearable
                      isSearchable={true}
                      className="react-select"
                      classNamePrefix="select"
                      placeholder={
                        !selectedOnlineTeacher
                          ? t("Students.subscribe.selectTeacherFirst")
                          : !selectedOnlineGradeId
                            ? t("Students.subscribe.selectGradeFirst")
                            : t("Students.subscribe.placeholderSubject")
                      }
                      options={onlineCourseOptions}
                      value={selectedOnlineCourse}
                      onChange={(option) => setSelectedOnlineCourse(option)}
                      isDisabled={
                        !selectedOnlineTeacher || !selectedOnlineGradeId
                      }
                      noOptionsMessage={() =>
                        t("Students.subscribe.noSubjectsForGrade")
                      }
                    />
                  </div>
                );
              })()}

              {/* Date select */}
              <div className="col-span-2 flex flex-col gap-2">
                  <Label htmlFor="booking_date">
                    {t("Students.subscribe.bookingDate")}
                  </Label>
                <Input
                  type="date"
                  id="booking_date"
                  min={new Date().toISOString().split("T")[0]}
                  value={selectedDate}
                  onChange={(e) => {
                    const dateVal = e.target.value;
                    setSelectedDate(dateVal);
                    setSelectedSlot(null);
                    if (selectedOnlineTeacher && dateVal) {
                      getTeacherAvailability(
                        selectedOnlineTeacher.value,
                        dateVal,
                      );
                    }
                  }}
                />
              </div>

              {/* Available Slots */}
              {selectedOnlineTeacher && selectedDate && (
                <div className="col-span-2 flex flex-col gap-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <Label className="text-base font-semibold">
                      {t("Students.subscribe.availableSlots")}
                    </Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setIsAddSlotModalOpen(true)}
                      className="text-xs h-8 gap-1.5"
                    >
                      <Icon icon="lucide:plus" className="w-3.5 h-3.5" />
                      {t("Students.subscribe.addSlot")}
                    </Button>
                  </div>
                  {loadingAvailability ? (
                    <div className="flex items-center gap-2 text-sm text-gray-500 py-2">
                      <CircularProgress
                        value="50"
                        color="dark"
                        loading
                        size="xs"
                        className="w-5 h-5"
                      />
                      {t("Students.subscribe.loadingSlots")}
                    </div>
                  ) : availabilitySlots.length === 0 ? (
                    <div className="text-sm py-3">
                        {t("Students.subscribe.noSlotsAvailable")}
                    </div>
                  ) : (
                    <div className="flex flex-col gap-4">
                      {(() => {
                        const allOptions = generateSlotOptions(
                          availabilitySlots,
                          t,
                        );

                        return availabilitySlots.map((rawSlot, slotIndex) => {
                          const slotOptions = allOptions.filter((opt) =>
                            opt.id.startsWith(`${slotIndex}-`),
                          );

                          if (slotOptions.length === 0) return null;

                          const isTwoHours = slotOptions.length === 3;

                          if (!isTwoHours) {
                            // Single hour slot
                            const option = slotOptions[0];
                            const disableReason = getSlotDisableReason(option);

                            const isSelected = selectedSlot?.id === option.id;
                            const isOverlapping = disableReason !== null;

                            return (
                              <div
                                key={`slot-container-${slotIndex}`}
                                className={`border rounded-xl p-3 sm:p-4 transition-all bg-white dark:bg-card shadow-sm ${
                                  isOverlapping
                                    ? "border-gray-200 dark:border-slate-800 opacity-60"
                                    : isSelected
                                      ? "border-primary-500 ring-2 ring-primary-500/20 bg-primary-50/20 dark:bg-primary-950/20 dark:border-primary-500"
                                      : "border-gray-200 dark:border-slate-800 hover:border-primary-300 dark:hover:border-primary-500"
                                }`}
                              >
                                <button
                                  type="button"
                                  disabled={isOverlapping}
                                  onClick={() => setSelectedSlot(option)}
                                  className={`w-full flex items-center justify-between p-3 rounded-lg border transition-all ${
                                    isOverlapping
                                      ? "cursor-not-allowed border-gray-200 dark:border-slate-800 bg-gray-100 dark:bg-slate-900 text-gray-400 dark:text-slate-500"
                                      : isSelected
                                        ? "border-primary-600 bg-primary-600 text-white font-semibold shadow-sm"
                                        : "border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/60 hover:bg-primary-50 dark:hover:bg-slate-800 hover:border-primary-300 dark:hover:border-primary-500 text-gray-700 dark:text-gray-200"
                                  }`}
                                >
                                  <div className="flex items-center gap-3">
                                    <Icon
                                      icon="lucide:clock"
                                      className={`w-5 h-5 ${
                                        isOverlapping
                                          ? "text-gray-400 dark:text-slate-500"
                                          : isSelected
                                            ? "text-white"
                                            : "text-primary-600 dark:text-primary-400"
                                      }`}
                                    />
                                    <div className="text-start">
                                      <span
                                        dir="ltr"
                                        className="text-sm font-semibold block"
                                      >
                                        {rawSlot.start_time} -{" "}
                                        {rawSlot.end_time}
                                      </span>
                                      {disableReason === "overlaps" && (
                                        <span className="text-[11px] text-amber-600 dark:text-amber-400 block">
                                          {t(
                                            "Students.subscribe.slotOverlapsSelected",
                                          )}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                  {isOverlapping ? (
                                    <Icon
                                      icon="lucide:ban"
                                      className="w-4 h-4 text-amber-500"
                                    />
                                  ) : isSelected ? (
                                    <Icon
                                      icon="lucide:check-circle-2"
                                      className="w-5 h-5 text-white"
                                    />
                                  ) : (
                                    <div className="w-5 h-5 rounded-full border-2 border-gray-300 dark:border-slate-600" />
                                  )}
                                </button>
                              </div>
                            );
                          }

                          // 2-Hour Slot (3 options connected together)
                          const fullOption = slotOptions.find((opt) =>
                            opt.id.endsWith("-full"),
                          );
                          const h1Option = slotOptions.find((opt) =>
                            opt.id.endsWith("-h1"),
                          );
                          const h2Option = slotOptions.find((opt) =>
                            opt.id.endsWith("-h2"),
                          );
                          const fullDisableReason = fullOption
                            ? getSlotDisableReason(fullOption)
                            : null;
                          const h1DisableReason = h1Option
                            ? getSlotDisableReason(h1Option)
                            : null;
                          const h2DisableReason = h2Option
                            ? getSlotDisableReason(h2Option)
                            : null;

                          const isAnySelected = slotOptions.some(
                            (opt) => selectedSlot?.id === opt.id,
                          );
                          const isFullOverlapping = fullDisableReason !== null;
                          const isH1Overlapping = h1DisableReason !== null;
                          const isH2Overlapping = h2DisableReason !== null;

                          return (
                            <div
                              key={`slot-container-${slotIndex}`}
                              className={`border rounded-xl p-4 transition-all bg-white dark:bg-card shadow-sm space-y-3 ${
                                isAnySelected
                                  ? "border-primary-500 ring-2 ring-primary-500/20 bg-primary-50/10 dark:bg-primary-950/20 dark:border-primary-500"
                                  : "border-gray-200 dark:border-slate-800 hover:border-primary-300 dark:hover:border-primary-500"
                              }`}
                            >
                              {/* Header for the 2-Hour slot */}
                              <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-slate-800">
                                <div className="flex items-center gap-2">
                                  <Icon
                                    icon="lucide:clock"
                                    className="w-5 h-5 text-primary-600 dark:text-primary-400"
                                  />
                                  <span
                                    dir="ltr"
                                    className="text-sm font-bold text-gray-800 dark:text-gray-100"
                                  >
                                    {rawSlot.start_time} - {rawSlot.end_time}
                                  </span>
                                </div>
                              </div>

                              {/* Connected 3 Options */}
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                                {/* Option 1: Full 2 Hours */}
                                {fullOption && (
                                  <button
                                    type="button"
                                    disabled={isFullOverlapping}
                                    onClick={() => setSelectedSlot(fullOption)}
                                    className={`p-3 rounded-lg border text-center transition-all flex flex-col items-center justify-center gap-1 ${
                                      isFullOverlapping
                                        ? "cursor-not-allowed opacity-55 border-gray-200 dark:border-slate-800 bg-gray-100 dark:bg-slate-900 text-gray-400 dark:text-slate-500"
                                        : selectedSlot?.id === fullOption.id
                                          ? "border-primary-600 bg-primary-600 text-white font-semibold shadow-md ring-2 ring-primary-600/30"
                                          : "border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/60 hover:bg-primary-50 dark:hover:bg-slate-800 hover:border-primary-300 dark:hover:border-primary-500 text-gray-700 dark:text-gray-200"
                                    }`}
                                  >
                                    <div className="flex items-center gap-1">
                                      <span className="text-xs font-bold">
                                        {t("Students.subscribe.fullTwoHours")}
                                      </span>
                                    </div>
                                    <span
                                      dir="ltr"
                                      className="text-[11px] opacity-90"
                                    >
                                      {rawSlot.start_time} - {rawSlot.end_time}
                                    </span>
                                    {fullDisableReason === "overlaps" && (
                                      <span className="text-[10px] text-amber-600 dark:text-amber-400">
                                        {t(
                                          "Students.subscribe.slotOverlapsSelected",
                                        )}
                                      </span>
                                    )}
                                  </button>
                                )}

                                {/* Option 2: First Hour */}
                                {h1Option && (
                                  <button
                                    type="button"
                                    disabled={isH1Overlapping}
                                    onClick={() => setSelectedSlot(h1Option)}
                                    className={`p-3 rounded-lg border text-center transition-all flex flex-col items-center justify-center gap-1 ${
                                      isH1Overlapping
                                        ? "cursor-not-allowed opacity-55 border-gray-200 dark:border-slate-800 bg-gray-100 dark:bg-slate-900 text-gray-400 dark:text-slate-500"
                                        : selectedSlot?.id === h1Option.id
                                          ? "border-primary-600 bg-primary-600 text-white font-semibold shadow-md ring-2 ring-primary-600/30"
                                          : "border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/60 hover:bg-primary-50 dark:hover:bg-slate-800 hover:border-primary-300 dark:hover:border-primary-500 text-gray-700 dark:text-gray-200"
                                    }`}
                                  >
                                    <div className="flex items-center gap-1">
                                      <span className="text-xs font-bold">
                                        {t("Students.subscribe.firstHour")}
                                      </span>
                                    </div>
                                    <span
                                      dir="ltr"
                                      className="text-[11px] opacity-90"
                                    >
                                      {h1Option.label?.split("(")[0]?.trim()}
                                    </span>
                                    {h1DisableReason === "overlaps" && (
                                      <span className="text-[10px] text-amber-600 dark:text-amber-400">
                                        {t(
                                          "Students.subscribe.slotOverlapsSelected",
                                        )}
                                      </span>
                                    )}
                                  </button>
                                )}

                                {/* Option 3: Second Hour */}
                                {h2Option && (
                                  <button
                                    type="button"
                                    disabled={isH2Overlapping}
                                    onClick={() => setSelectedSlot(h2Option)}
                                    className={`p-3 rounded-lg border text-center transition-all flex flex-col items-center justify-center gap-1 ${
                                      isH2Overlapping
                                        ? "cursor-not-allowed opacity-55 border-gray-200 dark:border-slate-800 bg-gray-100 dark:bg-slate-900 text-gray-400 dark:text-slate-500"
                                        : selectedSlot?.id === h2Option.id
                                          ? "border-primary-600 bg-primary-600 text-white font-semibold shadow-md ring-2 ring-primary-600/30"
                                          : "border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/60 hover:bg-primary-50 dark:hover:bg-slate-800 hover:border-primary-300 dark:hover:border-primary-500 text-gray-700 dark:text-gray-200"
                                    }`}
                                  >
                                    <div className="flex items-center gap-1">
                                      <span className="text-xs font-bold">
                                        {t("Students.subscribe.secondHour")}
                                      </span>
                                    </div>
                                    <span
                                      dir="ltr"
                                      className="text-[11px] opacity-90"
                                    >
                                      {h2Option.label?.split("(")[0]?.trim()}
                                    </span>
                                    {h2DisableReason === "overlaps" && (
                                      <span className="text-[10px] text-amber-600 dark:text-amber-400">
                                        {t(
                                          "Students.subscribe.slotOverlapsSelected",
                                        )}
                                      </span>
                                    )}
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        });
                      })()}
                    </div>
                  )}
                </div>
              )}

              {/* Add Session Button */}
              {selectedOnlineTeacher && selectedDate && (
                <div className="col-span-2 flex justify-end">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleAddOnlineSession}
                    className="gap-2 border-primary text-primary hover:bg-primary hover:text-white"
                  >
                    <Icon icon="lucide:plus-circle" className="w-4 h-4" />
                    {t("Students.subscribe.addSession")}
                  </Button>
                </div>
              )}

              {/* Selected Sessions Review List */}
              {selectedOnlineSessions.length > 0 && (
                <div className="col-span-2 rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-card p-4 space-y-3 shadow-sm">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-gray-100 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <Icon
                        icon="lucide:calendar-check-2"
                        className="w-5 h-5 text-primary"
                      />
                      <span className="font-semibold text-sm">
                        {t("Students.subscribe.selectedSessions")} (
                        {selectedOnlineSessions.length})
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedOnlineSessions([])}
                      className="text-xs text-destructive hover:text-destructive h-7 px-2"
                    >
                      {t("Students.subscribe.clearAll")}
                    </Button>
                  </div>

                  <div className="space-y-2.5">
                    {selectedOnlineSessions.map((session) => {
                      const isModified =
                        String(session.custom_price) !==
                        String(session.original_price);
                      return (
                        <div
                          key={session.id}
                          className="rounded-lg border border-gray-200 dark:border-slate-800 bg-gray-50/70 dark:bg-slate-900/40 p-3 flex flex-col gap-3"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="space-y-1 text-xs sm:text-sm">
                              <div className="font-semibold text-foreground flex flex-wrap items-center gap-x-2 gap-y-1">
                                <span>{session.teacher_label}</span>
                                <span className="text-muted-foreground">•</span>
                                <span className="text-primary">
                                  {session.course_label}
                                </span>
                                <span className="text-muted-foreground">•</span>
                                <span className="text-muted-foreground font-normal">
                                  {session.grade_label}
                                </span>
                              </div>
                              <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <Icon
                                    icon="lucide:calendar"
                                    className="w-3.5 h-3.5"
                                  />
                                  {session.date}
                                </span>
                                <span
                                  dir="ltr"
                                  className="flex items-center gap-1"
                                >
                                  <Icon
                                    icon="lucide:clock"
                                    className="w-3.5 h-3.5"
                                  />
                                  {session.start_time} - {session.end_time}
                                </span>
                                <span>
                                  ({session.hours}{" "}
                                  {t("Students.subscribe.hoursCount")})
                                </span>
                              </div>
                            </div>

                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() =>
                                handleRemoveOnlineSession(session.id)
                              }
                              title={t("Students.subscribe.removeSession")}
                              className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10 shrink-0"
                            >
                              <Icon icon="lucide:trash-2" className="w-4 h-4" />
                            </Button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end pt-2 border-t border-gray-200/70 dark:border-slate-800">
                            <div className="text-xs text-muted-foreground">
                              {t("Students.subscribe.originalPrice")}:{" "}
                              <span className="font-semibold text-foreground">
                                {session.original_price}{" "}
                                {t("Students.subscribe.currencyKwd")}
                              </span>
                            </div>

                            <div className="flex flex-col gap-1">
                              <Label
                                htmlFor={`session-price-${session.id}`}
                                className="text-xs"
                              >
                                {t("Students.subscribe.sessionPrice")} (
                                {t("Students.subscribe.currencyKwd")})
                              </Label>
                              <div className="flex items-center gap-1.5">
                                <Input
                                  id={`session-price-${session.id}`}
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  value={session.custom_price}
                                  onChange={(e) =>
                                    handleUpdateSessionPrice(
                                      session.id,
                                      e.target.value,
                                    )
                                  }
                                  className="h-8 text-sm"
                                />
                                {isModified && (
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() =>
                                      handleResetSessionPrice(session.id)
                                    }
                                    className="h-8 px-2 text-xs shrink-0"
                                  >
                                    {t("Students.subscribe.resetPrice")}
                                  </Button>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Global "Book without invoice" toggle */}
              <div className="col-span-2 rounded-lg border border-gray-200 dark:border-slate-800 bg-gray-50/60 dark:bg-slate-900/30 p-3.5 flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <Label
                    htmlFor="online_without_invoice"
                    className="text-sm font-semibold cursor-pointer"
                  >
                    {t("Students.subscribe.withoutInvoice")}
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    {t("Students.subscribe.withoutInvoiceDesc")}
                  </p>
                </div>
                <Switch
                  id="online_without_invoice"
                  checked={onlineWithoutInvoice}
                  onCheckedChange={setOnlineWithoutInvoice}
                />
              </div>

              {/* Live Price & Invoice Preview */}
              {(selectedOnlineSessions.length > 0 || selectedOnlineCourse) && (
                <div className="col-span-2 rounded-lg border border-primary/20 bg-primary/5 p-4 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                      <Icon icon="lucide:receipt" className="w-4 h-4" />
                      <span>{t("Students.subscribe.invoicePreview")}</span>
                    </div>
                    {onlineWithoutInvoice && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200 px-2.5 py-0.5 text-xs font-medium">
                        <Icon icon="lucide:check-circle" className="w-3.5 h-3.5" />
                        {t("Students.subscribe.withoutInvoiceBadge")}
                      </span>
                    )}
                  </div>
                  {selectedOnlineSessions.length > 0 ? (
                    (() => {
                      const totalSessions = selectedOnlineSessions.length;
                      const totalHours = selectedOnlineSessions.reduce(
                        (sum, s) => sum + Number(s.hours || 0),
                        0,
                      );
                      const totalPrice = selectedOnlineSessions
                        .reduce((sum, s) => {
                          const p = Number(s.custom_price);
                          return sum + (Number.isNaN(p) ? 0 : p);
                        }, 0)
                        .toFixed(2);
                      return (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm pt-1">
                          <div className="flex flex-col">
                            <span className="text-xs text-muted-foreground">
                              {t("Students.subscribe.totalSessionsLabel")}
                            </span>
                            <span className="font-semibold text-foreground">
                              {totalSessions}
                            </span>
                          </div>
                          <div className="flex flex-col">
                            <span className="text-xs text-muted-foreground">
                              {t("Students.subscribe.totalHoursLabel")}
                            </span>
                            <span className="font-semibold text-foreground">
                              {totalHours}
                            </span>
                          </div>
                          <div className="flex flex-col">
                            <span className="text-xs text-muted-foreground">
                              {t("Students.subscribe.totalInvoice")}
                            </span>
                            <span className="font-bold text-primary text-base">
                              {totalPrice} {t("Students.subscribe.currencyKwd")}
                            </span>
                          </div>
                        </div>
                      );
                    })()
                  ) : (
                    (() => {
                      const hourlyPrice =
                        selectedOnlineCourse.salary !== null &&
                        selectedOnlineCourse.salary !== undefined
                          ? Number(selectedOnlineCourse.salary)
                          : null;
                      const hours = selectedSlot?.hours
                        ? Number(selectedSlot.hours)
                        : 1;
                      const total =
                        hourlyPrice !== null
                          ? (hourlyPrice * hours).toFixed(2)
                          : null;
                      return (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm pt-1">
                          <div className="flex flex-col">
                            <span className="text-xs text-muted-foreground">
                              {t("Students.subscribe.hourlyPrice")}
                            </span>
                            <span className="font-semibold text-foreground">
                              {hourlyPrice !== null
                                ? `${hourlyPrice} ${t("Students.subscribe.currencyKwd")}`
                                : "---"}
                            </span>
                          </div>
                          <div className="flex flex-col">
                            <span className="text-xs text-muted-foreground">
                              {t("Students.subscribe.hoursCount")}
                            </span>
                            <span className="font-semibold text-foreground">
                              {hours}
                            </span>
                          </div>
                          <div className="flex flex-col">
                            <span className="text-xs text-muted-foreground">
                              {t("Students.subscribe.totalInvoice")}
                            </span>
                            <span className="font-bold text-primary text-base">
                              {total !== null
                                ? `${total} ${t("Students.subscribe.currencyKwd")}`
                                : "---"}
                            </span>
                          </div>
                        </div>
                      );
                    })()
                  )}
                </div>
              )}
            </>
          )}

          {/* Submit (only for course, non-interactive package, and online teacher bookings) */}
          {!isInteractivePackage && (
            <div className="col-span-2">
              <Can
                permission={
                  subscriptionType === 3
                    ? permissions.bookings.bookLesson
                    : permissions.students.subscribe
                }
              >
                <Button type="submit" className="min-w-[115px] dark:text-white">
                  {loading ? (
                    <div>
                      <CircularProgress
                        value="50"
                        color="dark"
                        loading
                        size="xs"
                        className="w-8 h-8"
                      />
                    </div>
                  ) : (
                    t("Students.StoreStudents.subscribe")
                  )}
                </Button>
              </Can>
            </div>
          )}
        </div>
        <ToastContainer />
      </form>

      {isAddressModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-96 max-w-full">
            <h2 className="text-xl font-semibold mb-4">
              {t("Students.subscribe.address")}
            </h2>

            {/* City Select*/}
            <div className="mb-4">
              <Label>{t("Students.subscribe.city")}</Label>
              <Controller
                control={control}
                name="city"
                rules={{
                  required:
                    t("Students.subscribe.cityRequired") ||
                    t("Students.StoreStudents.formErrors.required"),
                }}
                render={({ field: { onChange, value, ref } }) => (
                  <Select
                    inputRef={ref}
                    isClearable
                    name="city"
                    options={citiesData}
                    className="react-select"
                    classNamePrefix="select"
                    onChange={(selectedOption) => {
                      // console.log("Selected City:", selectedOption);
                      onChange(selectedOption);
                    }}
                    value={value}
                    isDisabled={loadingCites}
                  />
                )}
              />
              {errors.city && (
                <Label className="text-red-600 mt-2">
                  {errors.city.message}
                </Label>
              )}
            </div>

            {/* Address*/}
            <div className="mb-4">
              <Label>{t("Students.subscribe.addressinput")}</Label>
              <Textarea
                placeholder={t("Students.subscribe.addressinput")}
                {...register("address", {
                  required:
                    t("Students.subscribe.addressRequired") ||
                    t("Students.StoreStudents.formErrors.required"),
                })}
              />
              {errors.address && (
                <Label className="text-red-600 mt-2">
                  {errors.address.message}
                </Label>
              )}
            </div>

            {/* Buttons */}
            <div className="flex justify-end gap-3 mt-4">
              <Button
                color="secondary"
                onClick={() => setIsAddressModalOpen(false)}
              >
                {t("Students.subscribe.cancel")}
              </Button>
              <Button
                color="primary"
                onClick={() => {
                  // console.log("City:", city);
                  setIsAddressModalOpen(false);
                }}
              >
                {t("Students.subscribe.save")}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Link Popup Modal */}
      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        paymentUrl={paymentInvoiceUrl}
      />

      {/* Add Teacher Availability Modal */}
      <AddTeacherAvailabilityModal
        isOpen={isAddSlotModalOpen}
        onClose={() => setIsAddSlotModalOpen(false)}
        selectedTeacher={selectedOnlineTeacher}
        selectedDate={selectedDate}
        addTeacherAvailability={addTeacherAvailability}
        loading={loadingAddAvailability}
        onSlotAdded={handleSlotAdded}
      />
    </>
  );
}
