"use client";
import React, { useEffect, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { CircularProgress } from "@/components/ui/progress";
import { useForm, Controller } from "react-hook-form";
import Select from "react-select";
import { useTranslations, useLocale } from "next-intl";
import { useRouter, useParams } from "next/navigation";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useHomeTeachersHook } from "../../hooks/useHomeTeachersHook";
import { STAGE_OPTIONS } from "../../hooks/usePrivateSubjectsHook";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function EditHomeTeacherForm({ initialData }) {
  const t = useTranslations();
  const locale = useLocale();
  const isAr = locale === "ar";
  const router = useRouter();
  const { id } = useParams();

  const {
    updateTeacher,
    loading,
    subjectsOptions,
    loadingSubjects,
    fetchSubjectsOptions,
  } = useHomeTeachersHook();

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: "",
      phone: "",
      is_active: true,
      notes: "",
      stages: [],
      private_subjects: [],
    },
  });

  const isActiveValue = watch("is_active");
  const watchedStages = watch("stages");

  const stagesOptions = STAGE_OPTIONS.map((st) => ({
    value: st.value,
    label: isAr ? st.labelAr : st.labelEn,
  }));

  const selectedStageIds = useMemo(() => {
    if (!watchedStages || !Array.isArray(watchedStages)) return [];
    return watchedStages.map((s) =>
      s.value !== undefined ? Number(s.value) : Number(s),
    );
  }, [watchedStages]);

  const filteredSubjectsOptions = useMemo(() => {
    if (selectedStageIds.length === 0) return [];
    return subjectsOptions.filter((sub) =>
      sub.stage_id ? selectedStageIds.includes(sub.stage_id) : true,
    );
  }, [subjectsOptions, selectedStageIds]);

  // Fetch subjects options ONLY when stage(s) are selected
  useEffect(() => {
    if (selectedStageIds.length > 0) {
      fetchSubjectsOptions(selectedStageIds);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedStageIds]);

  useEffect(() => {
    if (initialData) {
      const initialStages = (initialData.stages || []).map((s) => ({
        value: s.id,
        label: s.name,
      }));
      const initialSubjects = (initialData.private_subjects || []).map(
        (sub) => ({
          value: sub.id,
          label: sub.name,
        }),
      );

      reset({
        name: initialData.name || "",
        phone: initialData.phone || "",
        is_active:
          initialData.is_active !== undefined
            ? Boolean(initialData.is_active)
            : true,
        notes: initialData.notes || "",
        stages: initialStages,
        private_subjects: initialSubjects,
      });
    }
  }, [initialData, reset]);

  // When selected stages change, remove subjects that do not belong to the selected stages
  useEffect(() => {
    const currentSubjects = watch("private_subjects") || [];
    if (
      Array.isArray(currentSubjects) &&
      currentSubjects.length > 0 &&
      selectedStageIds.length > 0
    ) {
      const valid = currentSubjects.filter((item) => {
        const sid = item.value !== undefined ? item.value : item;
        const sub = subjectsOptions.find((s) => s.value === sid);
        return sub && sub.stage_id
          ? selectedStageIds.includes(sub.stage_id)
          : true;
      });
      if (valid.length !== currentSubjects.length) {
        setValue("private_subjects", valid);
      }
    }
  }, [selectedStageIds, subjectsOptions, setValue, watch]);

  const onSubmit = async (values) => {
    const stage_ids = Array.isArray(values.stages)
      ? values.stages.map((st) => (st.value !== undefined ? st.value : st))
      : [];
    const private_subject_ids = Array.isArray(values.private_subjects)
      ? values.private_subjects.map((sub) =>
          sub.value !== undefined ? sub.value : sub,
        )
      : [];

    const payload = {
      name: values.name,
      phone: values.phone,
      is_active: Boolean(values.is_active),
      notes: values.notes || "",
      stage_ids,
      private_subject_ids,
    };

    await updateTeacher(id, payload, true);
  };

  return (
    <Card className="p-6">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Name */}
        <div className="flex flex-col gap-2">
          <Label htmlFor="name" className={errors.name ? "text-red-600" : ""}>
            {t("HomeTeachers.form.name")}
          </Label>
          <Input
            id="name"
            placeholder={t("HomeTeachers.form.name")}
            {...register("name", { required: true })}
          />
          {errors.name && (
            <p className="text-xs text-red-600">
              {isAr ? "اسم المدرس مطلوب" : "Teacher name is required"}
            </p>
          )}
        </div>

        {/* Phone */}
        <div className="flex flex-col gap-2">
          <Label htmlFor="phone" className={errors.phone ? "text-red-600" : ""}>
            {t("HomeTeachers.form.phone")}
          </Label>
          <Input
            id="phone"
            placeholder= {t("HomeTeachers.form.phone")}
            {...register("phone", { required: true })}
          />
          {errors.phone && (
            <p className="text-xs text-red-600">
              {isAr ? "رقم الهاتف مطلوب" : "Phone is required"}
            </p>
          )}
        </div>

        {/* Stages Multi-Select */}
        <div className="flex flex-col gap-2">
          <Label>{t("HomeTeachers.form.stages")}</Label>
          <Controller
            name="stages"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                isMulti
                options={stagesOptions}
                placeholder={t("HomeTeachers.form.placeholders.selectStages")}
                className="react-select"
                classNamePrefix="select"
                isClearable
              />
            )}
          />
        </div>

        {/* Subjects Multi-Select (Dependent on selected stages) */}
        <div className="flex flex-col gap-2">
          <Label>{t("HomeTeachers.form.subjects")}</Label>
          <Controller
            name="private_subjects"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                isMulti
                isLoading={loadingSubjects}
                isDisabled={selectedStageIds.length === 0}
                options={filteredSubjectsOptions}
                placeholder={
                  selectedStageIds.length === 0
                    ? isAr
                      ? "يرجى اختيار المرحلة أولاً لتحديد المواد"
                      : "Please select stage(s) first"
                    : t("HomeTeachers.form.placeholders.selectSubjects")
                }
                className="react-select"
                classNamePrefix="select"
                isClearable
              />
            )}
          />
          {selectedStageIds.length === 0 && (
            <span className="text-xs text-muted-foreground">
              {isAr
                ? "اختر المرحلة الدراسية أولاً لإظهار المواد الخاصة بها"
                : "Select stages first to display matching subjects"}
            </span>
          )}
        </div>

        {/* Notes */}
        <div className="flex flex-col gap-2">
          <Label htmlFor="notes">{t("HomeTeachers.form.notes")}</Label>
          <Textarea
            id="notes"
            rows={3}
            placeholder={t("HomeTeachers.form.placeholders.notes")}
            {...register("notes")}
          />
        </div>

        {/* Active Switch */}
        <div className="flex items-center justify-between p-3 rounded-lg border border-border/60 bg-muted/20">
          <div>
            <p className="font-medium text-sm text-foreground">
              {t("HomeTeachers.form.isActive")}
            </p>
            <p className="text-xs text-muted-foreground">
              {isAr
                ? "تحديد ما إذا كان المدرس متاحاً للحجز والتكليف حالياً"
                : "Specify whether teacher is currently active for bookings"}
            </p>
          </div>
          <Switch
            checked={isActiveValue}
            onCheckedChange={(checked) => setValue("is_active", checked)}
            color="success"
          />
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-end gap-3 pt-4">
          <Button
            type="button"
            variant="outline"
            color="secondary"
            onClick={() => router.push(`/${locale}/show-home-teachers`)}
          >
            {t("PrivateSubjects.DeleteConfirmationDialog.cancelButtonText")}
          </Button>
          <Can permission={permissions.homeTeachers.update}>
            <Button type="submit" color="primary" disabled={loading}>
              {loading ? (
                <div className="flex items-center gap-2">
                  <span>{t("HomeTeachers.form.update")}...</span>
                </div>
              ) : (
                t("HomeTeachers.form.update")
              )}
            </Button>
          </Can>
        </div>
      </form>
      <ToastContainer />
    </Card>
  );
}
