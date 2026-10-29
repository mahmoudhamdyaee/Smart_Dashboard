"use client";
import React, { useEffect, useState, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CircularProgress } from "@/components/ui/progress";
import { Icon } from "@iconify/react";
import { useForm, Controller } from "react-hook-form";
import Select from "react-select";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { usePrivateClassesHook } from "../hooks/usePrivateClassesHook";
import { useHomeTeachersHook } from "../hooks/useHomeTeachersHook";
import { usePrivateSubjectsHook, STAGE_OPTIONS } from "../hooks/usePrivateSubjectsHook";

const GOVERNORATES = [
  "العاصمة",
  "حولي",
  "الفروانية",
  "الأحمدي",
  "مبارك الكبير",
  "الجهراء",
];

export default function StorePrivateBookingForm() {
  const t = useTranslations();
  const locale = t("locale");
  const isAr = locale === "ar";
  const router = useRouter();

  const { createBooking, fetchSubjects } = usePrivateClassesHook();
  const { getTeachersSelect } = useHomeTeachersHook();
  const { fetchGrades } = usePrivateSubjectsHook();

  const [submitting, setSubmitting] = useState(false);
  const [createdResult, setCreatedResult] = useState(null);

  // Options
  const [allGrades, setAllGrades] = useState([]);
  const [subjectsList, setSubjectsList] = useState([]);
  const [teachersOptions, setTeachersOptions] = useState([]);
  const [loadingTeachers, setLoadingTeachers] = useState(false);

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
      hours: 1.5,
      date_time: "",
      governorate: "حولي",
      address: "",
      custom_price: "",
      payment_status: "unpaid",
    },
  });

  const selectedStage = watch("stage_id");
  const selectedGrade = watch("grade_id");
  const selectedSubject = watch("private_subject_id");

  // Load Grades on initial render
  useEffect(() => {
    fetchGrades().then((res) => {
      if (res) setAllGrades(res);
    });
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
          }))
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
        const stageVal = Number(selectedStage?.value !== undefined ? selectedStage.value : selectedStage);
        if (stageVal === 1) return g.value >= 1 && g.value <= 5;
        if (stageVal === 2) return g.value >= 6 && g.value <= 9;
        if (stageVal === 3) return g.value >= 10 && g.value <= 12;
        return true;
      })
    : allGrades;

  // Filter subjects strictly based on selected stage
  const filteredSubjectOptions = useMemo(() => {
    if (!selectedStage) return [];
    const stageVal = Number(selectedStage?.value !== undefined ? selectedStage.value : selectedStage);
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

  const onSubmit = async (values) => {
    try {
      setSubmitting(true);
      const payload = {
        name: values.name,
        phone: values.phone,
        stage_id: values.stage_id?.value || values.stage_id,
        grade_id: values.grade_id?.value || values.grade_id,
        private_subject_id: values.private_subject_id?.value || values.private_subject_id,
        home_teacher_id: values.home_teacher_id?.value || values.home_teacher_id,
        hours: values.hours,
        date_time: values.date_time,
        address: values.address,
        governorate: values.governorate,
        custom_price: values.custom_price ? Number(values.custom_price) : undefined,
        payment_status: values.payment_status || "unpaid",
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

  const handleCopyPaymentLink = (url) => {
    if (url && navigator.clipboard) {
      navigator.clipboard.writeText(url);
      toast.success(t("PrivateClasses.toast.linkCopied"));
    }
  };

  const handleShareWhatsApp = (url, phone, name) => {
    const cleanPhone = phone ? phone.replace(/[^0-9]/g, "") : "";
    const msg = encodeURIComponent(
      isAr
        ? `مرحباً ${name}، رابط الدفع لحصة التدريس المنزلي عبر MyFatoorah:\n${url}`
        : `Hello ${name}, here is your payment link for the home tutoring session via MyFatoorah:\n${url}`
    );
    window.open(`https://wa.me/${cleanPhone}?text=${msg}`, "_blank");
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
      hours: 1.5,
      date_time: "",
      governorate: "حولي",
      address: "",
      custom_price: "",
      payment_status: "unpaid",
    });
  };

  return (
    <Card className="p-6">
      {createdResult ? (
        /* Success Screen with generated payment link */
        <div className="py-8 space-y-6 text-center">
          <div className="w-16 h-16 bg-success/15 text-success rounded-full flex items-center justify-center mx-auto">
            <Icon icon="heroicons:check-circle" className="w-10 h-10" />
          </div>

          <div>
            <h3 className="text-xl font-bold text-foreground">
              {t("PrivateClasses.createModal.successTitle")}
            </h3>
            <p className="text-sm text-muted-foreground mt-1.5 max-w-md mx-auto">
              {t("PrivateClasses.createModal.paymentUrlNote")}
            </p>
          </div>

          {createdResult.payment_url && (
            <div className="p-5 rounded-xl border border-primary/20 bg-primary/5 max-w-lg mx-auto space-y-4">
              <div className="flex items-center gap-2 p-3 rounded-lg bg-background border text-xs font-mono break-all text-start">
                <span className="flex-1 select-all">{createdResult.payment_url}</span>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  color="primary"
                  className="w-full sm:w-auto flex items-center justify-center gap-2"
                  onClick={() => handleCopyPaymentLink(createdResult.payment_url)}
                >
                  <Icon icon="heroicons:clipboard-document" className="w-4 h-4" />
                  <span>{t("PrivateClasses.createModal.copyLink")}</span>
                </Button>

                <Button
                  type="button"
                  color="success"
                  className="w-full sm:w-auto bg-[#25D366] hover:bg-[#1EBE5D] text-white flex items-center justify-center gap-2"
                  onClick={() =>
                    handleShareWhatsApp(
                      createdResult.payment_url,
                      createdResult.phone,
                      createdResult.studentName
                    )
                  }
                >
                  <Icon icon="ri:whatsapp-fill" className="w-4 h-4" />
                  <span>{t("PrivateClasses.createModal.sendWhatsApp")}</span>
                </Button>
              </div>
            </div>
          )}

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button
              type="button"
              variant="outline"
              color="secondary"
              onClick={() => router.push(`/${locale}/show-private-classes-bookings`)}
            >
              {isAr ? "العودة إلى جدول الحجوزات" : "Back to Bookings"}
            </Button>
            <Button type="button" color="primary" onClick={handleCreateAnother}>
              {isAr ? "إنشاء حجز آخر" : "Create Another Booking"}
            </Button>
          </div>
        </div>
      ) : (
        /* Form for Creating Booking */
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Student Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label htmlFor="b_name" className={errors.name ? "text-red-600" : ""}>
                {t("PrivateClasses.createModal.studentName")} *
              </Label>
              <Input
                id="b_name"
                placeholder={t("PrivateClasses.createModal.placeholders.studentName")}
                {...register("name", { required: true, minLength: 2 })}
              />
              {errors.name && (
                <p className="text-xs text-red-600">
                  {isAr ? "اسم الطالب مطلوب" : "Student name is required"}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <Label htmlFor="b_phone" className={errors.phone ? "text-red-600" : ""}>
                {t("PrivateClasses.createModal.studentPhone")} *
              </Label>
              <Input
                id="b_phone"
                placeholder={t("PrivateClasses.createModal.placeholders.studentPhone")}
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
            <div className="space-y-1">
              <Label className={errors.stage_id ? "text-red-600" : ""}>
                {t("PrivateClasses.createModal.stage")} *
              </Label>
              <Controller
                name="stage_id"
                control={control}
                rules={{ required: true }}
                render={({ field }) => (
                  <Select
                    {...field}
                    options={stagesOptions}
                    placeholder={t("PrivateClasses.createModal.placeholders.selectStage")}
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
            </div>

            {/* Grade */}
            <div className="space-y-1">
              <Label className={errors.grade_id ? "text-red-600" : ""}>
                {t("PrivateClasses.createModal.grade")} *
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
                    placeholder={t("PrivateClasses.createModal.placeholders.selectGrade")}
                    className="react-select"
                    classNamePrefix="select"
                    isClearable
                  />
                )}
              />
            </div>

            {/* Subject */}
            <div className="space-y-1">
              <Label className={errors.private_subject_id ? "text-red-600" : ""}>
                {t("PrivateClasses.createModal.subject")} *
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
                        ? (isAr ? "يرجى اختيار المرحلة أولاً" : "Please select stage first")
                        : filteredSubjectOptions.length === 0
                        ? (isAr ? "لا توجد مواد لهذه المرحلة" : "No subjects for this stage")
                        : t("PrivateClasses.createModal.placeholders.selectSubject")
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
            </div>
          </div>

          {/* Home Teacher */}
          <div className="space-y-1">
            <Label className={errors.home_teacher_id ? "text-red-600" : ""}>
              {t("PrivateClasses.createModal.teacher")} *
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
                  placeholder={t("PrivateClasses.createModal.placeholders.selectTeacher")}
                  className="react-select"
                  classNamePrefix="select"
                  isClearable
                />
              )}
            />
          </div>

          {/* Hours & Date Time */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label htmlFor="b_hours">{t("PrivateClasses.createModal.hours")} *</Label>
              <Input
                id="b_hours"
                type="number"
                step="0.5"
                min="0.5"
                {...register("hours", { required: true })}
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="b_datetime">{t("PrivateClasses.createModal.dateTime")} *</Label>
              <Input
                id="b_datetime"
                type="datetime-local"
                {...register("date_time", { required: true })}
              />
            </div>
          </div>

          {/* Governorate & Address */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <Label htmlFor="b_gov">{t("PrivateClasses.createModal.governorate")} *</Label>
              <select
                id="b_gov"
                {...register("governorate", { required: true })}
                className="w-full p-2 border rounded-md outline-none bg-background text-sm focus:border-primary transition-colors"
              >
                {GOVERNORATES.map((gov) => (
                  <option key={gov} value={gov}>
                    {gov}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-span-2 space-y-1">
              <Label htmlFor="b_address">{t("PrivateClasses.createModal.address")} *</Label>
              <Input
                id="b_address"
                placeholder={t("PrivateClasses.createModal.placeholders.address")}
                {...register("address", { required: true })}
              />
            </div>
          </div>

          {/* Custom Price & Payment Status */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <div className="space-y-1">
              <Label htmlFor="b_custom_price">
                {t("PrivateClasses.createModal.customPrice")}
              </Label>
              <Input
                id="b_custom_price"
                type="number"
                step="0.01"
                min="0"
                placeholder={t("PrivateClasses.createModal.placeholders.customPrice")}
                {...register("custom_price")}
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="b_pay_status">
                {t("PrivateClasses.createModal.paymentStatus")}
              </Label>
              <select
                id="b_pay_status"
                {...register("payment_status")}
                className="w-full p-2 border rounded-md outline-none bg-background text-sm focus:border-primary transition-colors"
              >
                <option value="unpaid">{t("PrivateClasses.table.unpaid")}</option>
                <option value="paid">{t("PrivateClasses.table.paid")}</option>
              </select>
            </div>
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t">
            <Button
              type="button"
              variant="outline"
              color="secondary"
              onClick={() => router.push(`/${locale}/show-private-classes-bookings`)}
              disabled={submitting}
            >
              {t("PrivateSubjects.DeleteConfirmationDialog.cancelButtonText")}
            </Button>
            <Button type="submit" color="primary" disabled={submitting}>
              {submitting ? (
                <div className="flex items-center gap-2">
                  <CircularProgress size="xs" color="primary" loading />
                  <span>{t("PrivateClasses.createModal.submit")}...</span>
                </div>
              ) : (
                t("PrivateClasses.createModal.submit")
              )}
            </Button>
          </div>
        </form>
      )}
    </Card>
  );
}

