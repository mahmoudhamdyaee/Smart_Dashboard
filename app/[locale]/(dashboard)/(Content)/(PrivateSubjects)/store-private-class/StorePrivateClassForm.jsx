"use client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Controller, useForm } from "react-hook-form";
import { CircularProgress } from "@/components/ui/progress";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { usePrivateSubjectsHook, STAGE_OPTIONS } from "../hooks/usePrivateSubjectsHook";
import Select from "react-select";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function StorePrivateClassForm() {
  const [pricingType, setPricingType] = useState("stage");
  const {
    register,
    formState: { errors },
    handleSubmit,
    control,
  } = useForm({
    defaultValues: {
      stage_id: null,
      grade_id: null,
      name_ar: "",
      name_en: "",
      price_one: "",
      price_one_and_half: "",
      price_two: "",
    },
  });
  const t = useTranslations();
  const { storeData, loading, gradesOptions, fetchGrades, loadingGrades } =
    usePrivateSubjectsHook();
  const locale = t("locale");
  const isAr = locale === "ar";

  useEffect(() => {
    fetchGrades();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stagesOptions = STAGE_OPTIONS.map((st) => ({
    value: st.value,
    label: isAr ? st.labelAr : st.labelEn,
  }));

  const onSubmit = (values) => {
    const submitValues = {
      ...values,
      pricing_type: pricingType,
      stage_id: pricingType === "stage" ? values.stage_id?.value || values.stage_id : null,
      grade_id: pricingType === "grade" ? values.grade_id?.value || values.grade_id : null,
    };
    storeData(submitValues, locale);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Pricing Type Toggle */}
      <div className="flex flex-col gap-2">
        <Label className="font-medium">{t("PrivateSubjects.store.pricingType")}</Label>
        <div className="grid grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setPricingType("stage")}
            className={`p-3 rounded-lg border text-sm font-semibold transition-all ${
              pricingType === "stage"
                ? "border-primary bg-primary/10 text-primary"
                : "border-border hover:bg-muted text-muted-foreground"
            }`}
          >
            {t("PrivateSubjects.pricingTypeStage")}
          </button>
          <button
            type="button"
            onClick={() => setPricingType("grade")}
            className={`p-3 rounded-lg border text-sm font-semibold transition-all ${
              pricingType === "grade"
                ? "border-primary bg-primary/10 text-primary"
                : "border-border hover:bg-muted text-muted-foreground"
            }`}
          >
            {t("PrivateSubjects.pricingTypeGrade")}
          </button>
        </div>
      </div>

      {/* Stage or Grade selection */}
      {pricingType === "stage" ? (
        <div className="flex flex-col gap-2">
          <Label htmlFor="stage_id" className={errors.stage_id ? "text-red-600" : ""}>
            {t("PrivateSubjects.store.stage_id")} *
          </Label>
          <Controller
            name="stage_id"
            control={control}
            rules={{ required: pricingType === "stage" }}
            render={({ field }) => (
              <Select
                {...field}
                options={stagesOptions}
                placeholder={t("PrivateSubjects.store.placeholders.stage_id")}
                className="react-select"
                classNamePrefix="select"
                isClearable
              />
            )}
          />
          {errors.stage_id && (
            <p className="text-xs text-red-600 mt-1">
              {t("PrivateSubjects.store.formErrors.stageRequired")}
            </p>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <Label htmlFor="grade_id" className={errors.grade_id ? "text-red-600" : ""}>
            {t("PrivateSubjects.store.grade_id")} *
          </Label>
          <Controller
            name="grade_id"
            control={control}
            rules={{ required: pricingType === "grade" }}
            render={({ field }) => (
              <Select
                {...field}
                options={gradesOptions}
                isLoading={loadingGrades}
                placeholder={t("PrivateSubjects.store.placeholders.grade_id")}
                className="react-select"
                classNamePrefix="select"
                isClearable
                isSearchable
              />
            )}
          />
          {errors.grade_id && (
            <p className="text-xs text-red-600 mt-1">
              {t("PrivateSubjects.store.formErrors.gradeRequired")}
            </p>
          )}
        </div>
      )}

      {/* Name Arabic */}
      <div className="flex flex-col gap-2">
        <Label htmlFor="name_ar" className={errors.name_ar ? "text-red-600" : ""}>
          {t("PrivateSubjects.store.name_ar")} *
        </Label>
        <Input
          type="text"
          placeholder={t("PrivateSubjects.store.placeholders.name_ar")}
          id="name_ar"
          {...register("name_ar", { required: true, minLength: 2 })}
        />
        {errors.name_ar && (
          <p className="text-xs text-red-600 mt-1">
            {t("PrivateSubjects.store.formErrors.nameMinL")}
          </p>
        )}
      </div>

      {/* Name English */}
      <div className="flex flex-col gap-2">
        <Label htmlFor="name_en">{t("PrivateSubjects.store.name_en")}</Label>
        <Input
          type="text"
          placeholder={t("PrivateSubjects.store.placeholders.name_en")}
          id="name_en"
          {...register("name_en")}
        />
      </div>

      {/* Price One */}
      <div className="flex flex-col gap-2">
        <Label htmlFor="price_one" className={errors.price_one ? "text-red-600" : ""}>
          {t("PrivateSubjects.store.price_one")} (1h) *
        </Label>
        <Input
          type="number"
          step="0.01"
          min="0"
          placeholder={t("PrivateSubjects.store.placeholders.price_one")}
          id="price_one"
          {...register("price_one", { required: true, min: 0 })}
        />
      </div>

      {/* Price One and Half */}
      <div className="flex flex-col gap-2">
        <Label htmlFor="price_one_and_half" className={errors.price_one_and_half ? "text-red-600" : ""}>
          {t("PrivateSubjects.store.price_one_and_half")} (1.5h) *
        </Label>
        <Input
          type="number"
          step="0.01"
          min="0"
          placeholder={t("PrivateSubjects.store.placeholders.price_one_and_half")}
          id="price_one_and_half"
          {...register("price_one_and_half", { required: true, min: 0 })}
        />
      </div>

      {/* Price Two */}
      <div className="flex flex-col gap-2">
        <Label htmlFor="price_two" className={errors.price_two ? "text-red-600" : ""}>
          {t("PrivateSubjects.store.price_two")} (2h) *
        </Label>
        <Input
          type="number"
          step="0.01"
          min="0"
          placeholder={t("PrivateSubjects.store.placeholders.price_two")}
          id="price_two"
          {...register("price_two", { required: true, min: 0 })}
        />
      </div>

      <Button type="submit" color="primary" className="w-full mt-4" disabled={loading}>
        {loading ? (
          <CircularProgress value="50" color="primary" loading size="xs" className="w-6 h-6" />
        ) : (
          t("PrivateSubjects.store.submit")
        )}
      </Button>
      <ToastContainer />
    </form>
  );
}
