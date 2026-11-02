"use client";
import React, { useEffect, useState, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForm, Controller } from "react-hook-form";
import Select from "react-select";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { usePrivateClassesHook } from "../hooks/usePrivateClassesHook";
import { useHomeTeachersHook } from "../hooks/useHomeTeachersHook";
import {
  usePrivateSubjectsHook,
  STAGE_OPTIONS,
} from "../hooks/usePrivateSubjectsHook";
import BookingSuccessScreen from "./BookingSuccessScreen";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function StorePrivateBookingForm() {
  const t = useTranslations();
  const locale = t("locale");
  const isAr = locale === "ar";
  const router = useRouter();

  const {
    createBooking,
    fetchSubjects,
    citiesOptions,
    loadingCities,
    fetchCities,
  } = usePrivateClassesHook();
  const { getTeachersSelect } = useHomeTeachersHook();
  const { fetchGrades } = usePrivateSubjectsHook();

  const [submitting, setSubmitting] = useState(false);
  const [createdResult, setCreatedResult] = useState(null);

  // Options
  const [allGrades, setAllGrades] = useState([]);
  const [subjectsList, setSubjectsList] = useState([]);
  const [teachersOptions, setTeachersOptions] = useState([]);
  const [loadingTeachers, setLoadingTeachers] = useState(false);

  const paymentStatusOptions = useMemo(
    () => [
      { value: "unpaid", label: t("PrivateClasses.table.unpaid") },
      { value: "paid", label: t("PrivateClasses.table.paid") },
    ],
    [t],
  );

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: "",
      phone: "",
      stage_id: null,
      grade_id: null,
      private_subject_id: null,
      home_teacher_id: null,
      hours: null,
      date_time: "",
      governorate: null,
      address: "",
      custom_price: "",
      payment_status: { value: "unpaid", label: isAr ? "غير مدفوع" : "Unpaid" },
    },
  });

  const selectedStage = watch("stage_id");
  const selectedGrade = watch("grade_id");
  const selectedSubject = watch("private_subject_id");
  const selectedHours = watch("hours");

  // Load Grades and Cities on initial render
  useEffect(() => {
    fetchGrades().then((res) => {
      if (res) setAllGrades(res);
    });
    fetchCities();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load Subjects ONLY when stage is selected
  useEffect(() => {
    const stageVal = selectedStage?.value || selectedStage;
    if (stageVal) {
      fetchSubjects(stageVal).then((data) => {
        setSubjectsList(data || []);
      });
    } else {
      setSubjectsList([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedStage]);

  // Load Teachers dynamically based on stage / grade / subject
  useEffect(() => {
    const stageVal = selectedStage?.value || selectedStage;
    const gradeVal = selectedGrade?.value || selectedGrade;
    const subjectVal = selectedSubject?.value || selectedSubject;

    setLoadingTeachers(true);
    getTeachersSelect({
      stage_id: stageVal || undefined,
      grade_id: gradeVal || undefined,
      private_subject_id: subjectVal || undefined,
    })
      .then((teachers) => {
        setTeachersOptions(
          (teachers || []).map((tch) => ({
            value: tch.id,
            label: `${tch.name} (${tch.phone})`,
          })),
        );
      })
      .catch((e) => console.error(e))
      .finally(() => setLoadingTeachers(false));
  }, [selectedStage, selectedGrade, selectedSubject]);

  const stagesOptions = STAGE_OPTIONS.map((st) => ({
    value: st.value,
    label: isAr ? st.labelAr : st.labelEn,
  }));

  // Filter grades strictly by selected stage
  const filteredGrades = selectedStage
    ? allGrades.filter((g) => {
        const stageVal = Number(
          selectedStage?.value !== undefined
            ? selectedStage.value
            : selectedStage,
        );
        if (stageVal === 1) return g.value >= 1 && g.value <= 5;
        if (stageVal === 2) return g.value >= 6 && g.value <= 9;
        if (stageVal === 3) return g.value >= 10 && g.value <= 12;
        return true;
      })
    : allGrades;

  // Filter subjects strictly based on selected stage
  const filteredSubjectOptions = useMemo(() => {
    if (!selectedStage) return [];
    const stageVal = Number(
      selectedStage?.value !== undefined ? selectedStage.value : selectedStage,
    );
    return subjectsList
      .filter((sub) => {
        let subStage = sub.stage_id ? Number(sub.stage_id) : null;
        if (!subStage && sub.grade_id) {
          const g = Number(sub.grade_id);
          subStage = g <= 5 ? 1 : g <= 9 ? 2 : 3;
        }
        return subStage === stageVal;
      })
      .map((sub) => ({
        value: sub.id,
        label: `${sub.name_ar || sub.name}${sub.grade_name ? ` (${sub.grade_name})` : ""}`,
      }));
  }, [subjectsList, selectedStage]);

  // Find currently selected subject object to extract official pricing
  const selectedSubjectId =
    selectedSubject?.value !== undefined
      ? selectedSubject.value
      : selectedSubject;

  const currentSubjectObj = useMemo(() => {
    if (!selectedSubjectId || !subjectsList || subjectsList.length === 0)
      return null;
    return subjectsList.find((s) => Number(s.id) === Number(selectedSubjectId));
  }, [selectedSubjectId, subjectsList]);

  // Selected hours as a number (1, 1.5, or 2)
  const hoursNum =
    Number(
      selectedHours?.value !== undefined ? selectedHours.value : selectedHours,
    ) || 1.5;

  // Expected standard price calculated from selected subject and hours
  const expectedPrice = useMemo(() => {
    if (!currentSubjectObj) return null;
    if (hoursNum === 1) return currentSubjectObj.price_one;
    if (hoursNum === 1.5) return currentSubjectObj.price_one_and_half;
    if (hoursNum === 2) return currentSubjectObj.price_two;
    return null;
  }, [currentSubjectObj, hoursNum]);

  // Hours Dropdown Options (strictly 1, 1.5, 2)
  const hoursOptions = useMemo(() => {
    const p1 = currentSubjectObj?.price_one
      ? ` (${currentSubjectObj.price_one} د.ك)`
      : "";
    const p15 = currentSubjectObj?.price_one_and_half
      ? ` (${currentSubjectObj.price_one_and_half} د.ك)`
      : "";
    const p2 = currentSubjectObj?.price_two
      ? ` (${currentSubjectObj.price_two} د.ك)`
      : "";

    const p1En = currentSubjectObj?.price_one
      ? ` (${currentSubjectObj.price_one} KWD)`
      : "";
    const p15En = currentSubjectObj?.price_one_and_half
      ? ` (${currentSubjectObj.price_one_and_half} KWD)`
      : "";
    const p2En = currentSubjectObj?.price_two
      ? ` (${currentSubjectObj.price_two} KWD)`
      : "";

    return [
      {
        value: 1,
        label: isAr ? `1 ساعة${p1}` : `1 Hour${p1En}`,
      },
      {
        value: 1.5,
        label: isAr ? `1.5 ساعة (ساعة ونصف)${p15}` : `1.5 Hours${p15En}`,
      },
      {
        value: 2,
        label: isAr ? `2 ساعة (ساعتان)${p2}` : `2 Hours${p2En}`,
      },
    ];
  }, [isAr, currentSubjectObj]);

  const onSubmit = async (values) => {
    try {
      setSubmitting(true);
      const govVal =
        values.governorate?.name_ar ||
        values.governorate?.value ||
        values.governorate?.label ||
        values.governorate ||
        "";

      const payStatus =
        values.payment_status?.value || values.payment_status || "unpaid";

      const hoursValue =
        Number(
          values.hours?.value !== undefined ? values.hours.value : values.hours,
        ) || 1.5;

      const payload = {
        name: values.name,
        phone: values.phone,
        stage_id: values.stage_id?.value || values.stage_id,
        grade_id: values.grade_id?.value || values.grade_id,
        private_subject_id:
          values.private_subject_id?.value || values.private_subject_id,
        home_teacher_id:
          values.home_teacher_id?.value || values.home_teacher_id,
        hours: hoursValue,
        date_time: values.date_time,
        address: values.address,
        governorate: govVal,
        city_id: values.governorate?.id || undefined,
        custom_price: values.custom_price
          ? Number(values.custom_price)
          : undefined,
        payment_status: payStatus,
      };

      const res = await createBooking(payload);
      const paymentUrl = res?.payment_url || res?.data?.payment_url;
      const bookingData = res?.booking || res?.data?.booking || res?.data;

      setCreatedResult({
        booking: bookingData,
        payment_url: paymentUrl,
        phone: values.phone,
        studentName: values.name,
      });
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateAnother = () => {
    setCreatedResult(null);
    reset({
      name: "",
      phone: "",
      stage_id: null,
      grade_id: null,
      private_subject_id: null,
      home_teacher_id: null,
      hours: null,
      date_time: "",
      governorate: null,
      address: "",
      custom_price: "",
      payment_status: { value: "unpaid", label: isAr ? "غير مدفوع" : "Unpaid" },
    });
  };

  return (
    <Card className="p-6">
      {createdResult ? (
        <BookingSuccessScreen
          createdResult={createdResult}
          onCreateAnother={handleCreateAnother}
        />
      ) : (
        /* Form for Creating Booking */
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Student Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label
                htmlFor="name"
                className={errors.name ? "text-red-600" : ""}
              >
                {t("PrivateClasses.createModal.studentName")}
              </Label>
              <Input
                id="name"
                placeholder={t(
                  "PrivateClasses.createModal.placeholders.studentName",
                )}
                {...register("name", { required: true })}
              />
              {errors.name && (
                <p className="text-xs text-red-600">
                  {isAr ? "اسم الطالب مطلوب" : "Student name is required"}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <Label
                htmlFor="phone"
                className={errors.phone ? "text-red-600" : ""}
              >
                {t("PrivateClasses.createModal.studentPhone")}
              </Label>
              <Input
                id="phone"
                placeholder={t(
                  "PrivateClasses.createModal.studentPhone",
                )}
                {...register("phone", { required: true })}
              />
              {errors.phone && (
                <p className="text-xs text-red-600">
                  {isAr ? "رقم الهاتف مطلوب" : "Phone is required"}
                </p>
              )}
            </div>
          </div>

          {/* Stage, Grade, Subject */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Stage */}
            <div className="flex flex-col gap-2">
              <Label className={errors.stage_id ? "text-red-600" : ""}>
                {t("PrivateClasses.createModal.stage")}
              </Label>
              <Controller
                name="stage_id"
                control={control}
                rules={{ required: true }}
                render={({ field }) => (
                  <Select
                    {...field}
                    options={stagesOptions}
                    placeholder={t(
                      "PrivateClasses.createModal.placeholders.selectStage",
                    )}
                    className="react-select"
                    classNamePrefix="select"
                    isClearable
                    onChange={(opt) => {
                      field.onChange(opt);
                      setValue("grade_id", null);
                      setValue("private_subject_id", null);
                      setValue("home_teacher_id", null);
                    }}
                  />
                )}
              />
              {errors.stage_id && (
                <p className="text-xs text-red-600">
                  {isAr ? "المرحلة الدراسية مطلوبة" : "Stage is required"}
                </p>
              )}
            </div>

            {/* Grade */}
            <div className="flex flex-col gap-2">
              <Label className={errors.grade_id ? "text-red-600" : ""}>
                {t("PrivateClasses.createModal.grade")}
              </Label>
              <Controller
                name="grade_id"
                control={control}
                rules={{ required: true }}
                render={({ field }) => (
                  <Select
                    {...field}
                    options={filteredGrades}
                    isDisabled={!selectedStage}
                    placeholder={t(
                      "PrivateClasses.createModal.placeholders.selectGrade",
                    )}
                    className="react-select"
                    classNamePrefix="select"
                    isClearable
                  />
                )}
              />
              {errors.grade_id && (
                <p className="text-xs text-red-600">
                  {isAr ? "الصف الدراسي مطلوب" : "Grade is required"}
                </p>
              )}
            </div>

            {/* Subject */}
            <div className="flex flex-col gap-2">
              <Label
                className={errors.private_subject_id ? "text-red-600" : ""}
              >
                {t("PrivateClasses.createModal.subject")}
              </Label>
              <Controller
                name="private_subject_id"
                control={control}
                rules={{ required: true }}
                render={({ field }) => (
                  <Select
                    {...field}
                    options={filteredSubjectOptions}
                    isDisabled={!selectedStage}
                    placeholder={
                      !selectedStage
                        ? isAr
                          ? "يرجى اختيار المرحلة أولاً"
                          : "Please select stage first"
                        : filteredSubjectOptions.length === 0
                          ? isAr
                            ? "لا توجد مواد لهذه المرحلة"
                            : "No subjects for this stage"
                          : t(
                              "PrivateClasses.createModal.placeholders.selectSubject",
                            )
                    }
                    className="react-select"
                    classNamePrefix="select"
                    isClearable
                    onChange={(opt) => {
                      field.onChange(opt);
                      setValue("home_teacher_id", null);
                    }}
                  />
                )}
              />
              {errors.private_subject_id && (
                <p className="text-xs text-red-600">
                  {isAr ? "المادة مطلوبة" : "Subject is required"}
                </p>
              )}
            </div>
          </div>

          {/* Home Teacher */}
          <div className="flex flex-col gap-2">
            <Label className={errors.home_teacher_id ? "text-red-600" : ""}>
              {t("PrivateClasses.createModal.teacher")}
            </Label>
            <Controller
              name="home_teacher_id"
              control={control}
              rules={{ required: true }}
              render={({ field }) => (
                <Select
                  {...field}
                  options={teachersOptions}
                  isLoading={loadingTeachers}
                  placeholder={t(
                    "PrivateClasses.createModal.placeholders.selectTeacher",
                  )}
                  className="react-select"
                  classNamePrefix="select"
                  isClearable
                />
              )}
            />
            {errors.home_teacher_id && (
              <p className="text-xs text-red-600">
                {isAr ? "المدرس مطلوب" : "Teacher is required"}
              </p>
            )}
          </div>

          {/* Hours (Dropdown strictly 1, 1.5, 2) & Date Time */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label className={errors.hours ? "text-red-600" : ""}>
                {t("PrivateClasses.createModal.hours")}
              </Label>
              <Controller
                name="hours"
                control={control}
                rules={{ required: true }}
                render={({ field }) => (
                  <Select
                    {...field}
                    options={hoursOptions}
                    value={
                      hoursOptions.find(
                        (opt) =>
                          Number(opt.value) ===
                          Number(
                            field.value?.value !== undefined
                              ? field.value.value
                              : field.value,
                          ),
                      )
                    }
                    onChange={(opt) => field.onChange(opt)}
                    className="react-select"
                    classNamePrefix="select"
                    isClearable
                  />
                )}
              />
              {errors.hours && (
                <p className="text-xs text-red-600">
                  {isAr ? "عدد الساعات مطلوب" : "Hours is required"}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <Label
                htmlFor="date_time"
                className={errors.date_time ? "text-red-600" : ""}
              >
                {t("PrivateClasses.createModal.dateTime")}
              </Label>
              <Input
                id="date_time"
                type="datetime-local"
                {...register("date_time", { required: true })}
              />
              {errors.date_time && (
                <p className="text-xs text-red-600">
                  {isAr
                    ? "تاريخ ووقت الحصة مطلوب"
                    : "Date and time is required"}
                </p>
              )}
            </div>
          </div>

          {/* Governorate (Cities API) & Address */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex flex-col gap-2">
              <Label className={errors.governorate ? "text-red-600" : ""}>
                {t("PrivateClasses.createModal.governorate")}
              </Label>
              <Controller
                name="governorate"
                control={control}
                rules={{ required: true }}
                render={({ field }) => (
                  <Select
                    {...field}
                    options={citiesOptions}
                    isLoading={loadingCities}
                    placeholder={t(
                      "PrivateClasses.createModal.governorate",
                    )}
                    className="react-select"
                    classNamePrefix="select"
                    isClearable
                  />
                )}
              />
              {errors.governorate && (
                <p className="text-xs text-red-600">
                  {isAr ? "المحافظة مطلوبة" : "Governorate is required"}
                </p>
              )}
            </div>

            <div className="col-span-1 md:col-span-2 flex flex-col gap-2">
              <Label
                htmlFor="address"
                className={errors.address ? "text-red-600" : ""}
              >
                {t("PrivateClasses.createModal.address")}
              </Label>
              <Input
                id="address"
                placeholder={t(
                  "PrivateClasses.createModal.address",
                )}
                {...register("address", { required: true })}
              />
              {errors.address && (
                <p className="text-xs text-red-600">
                  {isAr ? "العنوان مطلوب" : "Address is required"}
                </p>
              )}
            </div>
          </div>

          {/* Custom Price & Payment Status */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <Label htmlFor="custom_price">
                  {t("PrivateClasses.createModal.customPrice")}
                </Label>
                {expectedPrice !== null && expectedPrice !== undefined && (
                  <span className="text-xs font-semibold text-primary bg-primary/10 px-2.5 py-0.5 rounded-full border border-primary/20">
                    {isAr
                      ? `السعر المفروض: ${expectedPrice} د.ك`
                      : `Standard Price: ${expectedPrice} KWD`}
                  </span>
                )}
              </div>
              <Input
                id="custom_price"
                type="number"
                step="0.01"
                min="0"
                placeholder={
                  expectedPrice !== null && expectedPrice !== undefined
                    ? isAr
                      ? `السعر المفروض ${expectedPrice} د.ك (اتركه فارغاً لاعتماده)`
                      : `Standard ${expectedPrice} KWD (leave empty to use default)`
                    : t("PrivateClasses.createModal.placeholders.customPrice")
                }
                {...register("custom_price")}
              />
              {expectedPrice !== null && expectedPrice !== undefined && (
                <p className="text-xs text-muted-foreground">
                  {isAr
                    ? `السعر المفروض لهذه المادة (${hoursNum} ساعة) هو ${expectedPrice} د.ك. اتركه فارغاً لاعتماده تلقائياً، أو اكتب سعراً خاصاً إن وجد.`
                    : `The standard price for this subject (${hoursNum} hrs) is ${expectedPrice} KWD. Leave empty to use it, or enter a custom price.`}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <Label>{t("PrivateClasses.createModal.paymentStatus")}</Label>
              <Controller
                name="payment_status"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    options={paymentStatusOptions}
                    value={
                      paymentStatusOptions.find(
                        (opt) =>
                          opt.value ===
                          (field.value?.value !== undefined
                            ? field.value.value
                            : field.value),
                      ) || paymentStatusOptions[0]
                    }
                    onChange={(opt) => field.onChange(opt)}
                    className="react-select"
                    classNamePrefix="select"
                  />
                )}
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              color="secondary"
              onClick={() =>
                router.push(`/${locale}/show-private-classes-bookings`)
              }
              disabled={submitting}
            >
              {t("PrivateSubjects.DeleteConfirmationDialog.cancelButtonText")}
            </Button>
            <Can permission={permissions.privateCourses.create}>
              <Button type="submit" color="primary" disabled={submitting}>
                {submitting ? (
                  <div className="flex items-center gap-2">
                    <span>{t("PrivateClasses.createModal.submit")}...</span>
                  </div>
                ) : (
                  t("PrivateClasses.createModal.submit")
                )}
              </Button>
            </Can>
          </div>
        </form>
      )}
      <ToastContainer />
    </Card>
  );
}
