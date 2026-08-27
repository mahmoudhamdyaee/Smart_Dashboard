"use client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Controller, useForm } from "react-hook-form";
import { CircularProgress } from "@/components/ui/progress";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useStoreCourseHook } from "../hooks/useStoreCourseHook";
import Select from "react-select";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useSearchParams } from "next/navigation";

export default function StoreCourseForm() {
  const {
    register,
    formState: { errors },
    handleSubmit,
    control,
    setValue,
    watch,
    reset,
  } = useForm();

  const t = useTranslations();
  const locale = t("locale");
  const searchParams = useSearchParams();
  const initialGradeId = searchParams.get("grade_id");

  const { storeData, loading, gradesOptions, loadingGrades } =
    useStoreCourseHook();

  const [stage, setStage] = useState(null);
  const [selectedGrade, setSelectedGrade] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [iconPreview, setIconPreview] = useState(null);

  const imgWatch = watch("image");
  const iconWatch = watch("icon");

  // Cover Image Preview
  useEffect(() => {
    if (imgWatch && imgWatch.length > 0 && typeof imgWatch !== "string") {
      const file = imgWatch[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      if (file) {
        reader.readAsDataURL(file);
      }
    }
  }, [imgWatch]);

  // Icon Preview
  useEffect(() => {
    if (iconWatch && iconWatch.length > 0 && typeof iconWatch !== "string") {
      const file = iconWatch[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setIconPreview(reader.result);
      };
      if (file) {
        reader.readAsDataURL(file);
      }
    }
  }, [iconWatch]);

  const stageOptions = [
    { value: 1, label: t("Students.options.primarySchool") },
    { value: 2, label: t("Students.options.preparatorySchool") },
    { value: 3, label: t("Students.options.highSchool") },
  ];

  const typeOptions = [
    { value: "Scientific", label: t("Courses.table.scientific") },
    { value: "Literary", label: t("Courses.table.literary") },
  ];

  const filteredGradesOptions = stage
    ? gradesOptions?.filter((grade) => {
        if (stage === 1)
          return grade.stage_id === 1 || (grade.value >= 1 && grade.value <= 5);
        if (stage === 2)
          return grade.stage_id === 2 || (grade.value >= 6 && grade.value <= 9);
        if (stage === 3)
          return grade.stage_id === 3 || (grade.value >= 10 && grade.value <= 12);
        return false;
      })
    : [];

  // Handle Initial Grade from query param
  useEffect(() => {
    if (initialGradeId && gradesOptions && gradesOptions.length > 0) {
      const numGrade = Number(initialGradeId);
      const matchedGrade = gradesOptions.find((g) => g.value === numGrade);
      let calculatedStage = 1;
      if (matchedGrade?.stage_id) {
        calculatedStage = matchedGrade.stage_id;
      } else if (numGrade >= 10) {
        calculatedStage = 3;
      } else if (numGrade >= 6) {
        calculatedStage = 2;
      }

      setStage(calculatedStage);
      setValue("stage_id", calculatedStage);

      if (matchedGrade) {
        setSelectedGrade(matchedGrade);
        setValue("grade_id", matchedGrade);
      }
    }
  }, [initialGradeId, gradesOptions]);

  const handleStageChange = (selectedOption, onChange) => {
    const val = selectedOption ? selectedOption.value : null;
    onChange(val);
    setStage(val);
    setValue("grade_id", null);
    setSelectedGrade(null);
  };

  const handleGradeChange = (selectedOption, onChange) => {
    onChange(selectedOption);
    setSelectedGrade(selectedOption);
  };

  const onSubmit = (values) => {
    const targetGrade =
      values.grade_id?.value ?? values.grade_id ?? initialGradeId;
    storeData(values, locale, targetGrade);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="grid grid-cols-2 gap-6">
        {/* Name Arabic */}
        <div className="col-span-2 md:col-span-1 flex flex-col gap-2">
          <Label
            htmlFor="name_ar"
            className={errors["name_ar"] ? "text-red-600" : ""}
          >
            {t("Courses.StoreCourses.nameAr")}{" "}
            {errors["name_ar"]?.type === "required" && "*"}
          </Label>
          <Input
            type="text"
            placeholder={t("Courses.StoreCourses.placeholders.nameAr")}
            id="name_ar"
            {...register("name_ar", { required: true, minLength: 3 })}
          />
          {errors["name_ar"]?.type === "required" && (
            <Label htmlFor="name_ar" className="text-red-600 mt-1">
              {t("Courses.StoreCourses.formErrors.nameArRequired")}
            </Label>
          )}
          {errors["name_ar"]?.type === "minLength" && (
            <Label htmlFor="name_ar" className="text-red-600 mt-1">
              {t("Courses.StoreCourses.formErrors.nameMinL")}
            </Label>
          )}
        </div>

        {/* Name English */}
        <div className="col-span-2 md:col-span-1 flex flex-col gap-2">
          <Label
            htmlFor="name_en"
            className={errors["name_en"] ? "text-red-600" : ""}
          >
            {t("Courses.StoreCourses.nameEn")}{" "}
            {errors["name_en"]?.type === "required" && "*"}
          </Label>
          <Input
            type="text"
            placeholder={t("Courses.StoreCourses.placeholders.nameEn")}
            id="name_en"
            {...register("name_en", { required: true, minLength: 3 })}
          />
          {errors["name_en"]?.type === "required" && (
            <Label htmlFor="name_en" className="text-red-600 mt-1">
              {t("Courses.StoreCourses.formErrors.nameEnRequired")}
            </Label>
          )}
          {errors["name_en"]?.type === "minLength" && (
            <Label htmlFor="name_en" className="text-red-600 mt-1">
              {t("Courses.StoreCourses.formErrors.nameMinL")}
            </Label>
          )}
        </div>

        {/* Stage Select */}
        <div className="col-span-2 md:col-span-1 flex flex-col gap-2">
          <Label
            htmlFor="stage_id"
            className={errors["stage_id"] ? "text-red-600" : ""}
          >
            {t("Courses.StoreCourses.stage")}{" "}
            {errors["stage_id"]?.type === "required" && "*"}
          </Label>
          <Controller
            rules={{ required: true }}
            control={control}
            name="stage_id"
            render={({ field: { onChange, value, ref } }) => (
              <Select
                inputRef={ref}
                isClearable={false}
                isSearchable={false}
                name="stage_id"
                options={stageOptions}
                className="react-select"
                classNamePrefix="select"
                onChange={(selectedOption) =>
                  handleStageChange(selectedOption, onChange)
                }
                value={
                  stageOptions.find(
                    (option) => option.value === (value?.value ?? value)
                  ) || null
                }
              />
            )}
          />
          {errors["stage_id"]?.type === "required" && (
            <Label htmlFor="stage_id" className="text-red-600 mt-1">
              {t("Courses.StoreCourses.formErrors.stageRequired")}
            </Label>
          )}
        </div>

        {/* Grade Select */}
        <div className="col-span-2 md:col-span-1 flex flex-col gap-2">
          <Label
            htmlFor="grade_id"
            className={errors["grade_id"] ? "text-red-600" : ""}
          >
            {t("Courses.StoreCourses.grade")}{" "}
            {errors["grade_id"]?.type === "required" && "*"}
          </Label>
          <Controller
            rules={{ required: true }}
            control={control}
            name="grade_id"
            render={({ field: { onChange, value, ref } }) => (
              <Select
                inputRef={ref}
                isClearable={false}
                isSearchable={false}
                name="grade_id"
                options={filteredGradesOptions}
                className="react-select"
                classNamePrefix="select"
                onChange={(selectedOption) =>
                  handleGradeChange(selectedOption, onChange)
                }
                value={
                  filteredGradesOptions.find(
                    (opt) => opt.value === (value?.value ?? value)
                  ) || selectedGrade || null
                }
                isDisabled={loadingGrades || !stage}
              />
            )}
          />
          {errors["grade_id"]?.type === "required" && (
            <Label htmlFor="grade_id" className="text-red-600 mt-1">
              {t("Courses.StoreCourses.formErrors.gradeRequired")}
            </Label>
          )}
        </div>

        {/* Type Select (Optional - Scientific / Literary) */}
        <div className="col-span-2 md:col-span-1 flex flex-col gap-2">
          <Label htmlFor="type">{t("Courses.StoreCourses.type")}</Label>
          <Controller
            control={control}
            name="type"
            render={({ field: { onChange, value, ref } }) => (
              <Select
                inputRef={ref}
                isClearable
                isSearchable={false}
                name="type"
                placeholder={t("Courses.StoreCourses.typeSelect")}
                options={typeOptions}
                className="react-select"
                classNamePrefix="select"
                onChange={onChange}
                value={
                  typeOptions.find(
                    (opt) => opt.value === (value?.value ?? value)
                  ) || null
                }
              />
            )}
          />
        </div>

        {/* Offer / Discount */}
        <div className="col-span-2 md:col-span-1 flex flex-col gap-2">
          <Label htmlFor="offer">{t("Courses.StoreCourses.offer")}</Label>
          <Input
            type="number"
            step="0.01"
            min="0"
            placeholder={t("Courses.StoreCourses.placeholders.offer")}
            id="offer"
            {...register("offer")}
          />
        </div>

        {/* Term Price */}
        <div className="col-span-2 md:col-span-1 flex flex-col gap-2">
          <Label
            htmlFor="term_price"
            className={errors["term_price"] ? "text-red-600" : ""}
          >
            {t("Courses.StoreCourses.termPrice")}{" "}
            {errors["term_price"]?.type === "required" && "*"}
          </Label>
          <Input
            type="number"
            step="0.01"
            min="0"
            placeholder={t("Courses.StoreCourses.placeholders.termPrice")}
            id="term_price"
            {...register("term_price", { required: true, min: 0 })}
          />
          {errors["term_price"]?.type === "required" && (
            <Label htmlFor="term_price" className="text-red-600 mt-1">
              {t("Courses.StoreCourses.formErrors.termPriceRequired")}
            </Label>
          )}
        </div>

        {/* Monthly Price */}
        <div className="col-span-2 md:col-span-1 flex flex-col gap-2">
          <Label
            htmlFor="monthly_price"
            className={errors["monthly_price"] ? "text-red-600" : ""}
          >
            {t("Courses.StoreCourses.monthlyPrice")}{" "}
            {errors["monthly_price"]?.type === "required" && "*"}
          </Label>
          <Input
            type="number"
            step="0.01"
            min="0"
            placeholder={t("Courses.StoreCourses.placeholders.monthlyPrice")}
            id="monthly_price"
            {...register("monthly_price", { required: true, min: 0 })}
          />
          {errors["monthly_price"]?.type === "required" && (
            <Label htmlFor="monthly_price" className="text-red-600 mt-1">
              {t("Courses.StoreCourses.formErrors.monthlyPriceRequired")}
            </Label>
          )}
        </div>

        {/* Image (Cover) Upload */}
        <div className="col-span-2 md:col-span-1 flex flex-col gap-2">
          <Label htmlFor="image">{t("Courses.StoreCourses.image")}</Label>
          <Input
            type="file"
            accept="image/*"
            id="image"
            {...register("image")}
          />
          {imagePreview && (
            <div className="mt-2">
              <img
                src={imagePreview}
                alt="Cover Preview"
                className="w-24 h-24 object-cover rounded-md border border-default-200"
              />
            </div>
          )}
        </div>

        {/* Icon Upload */}
        <div className="col-span-2 md:col-span-1 flex flex-col gap-2">
          <Label htmlFor="icon">{t("Courses.StoreCourses.icon")}</Label>
          <Input
            type="file"
            accept="image/*"
            id="icon"
            {...register("icon")}
          />
          {iconPreview && (
            <div className="mt-2">
              <img
                src={iconPreview}
                alt="Icon Preview"
                className="w-16 h-16 object-contain rounded-md border border-default-200 p-1"
              />
            </div>
          )}
        </div>

        {/* Submit Button */}
        <div className="col-span-2 mt-4">
          <Button type="submit" className="min-w-[140px]" disabled={loading}>
            {loading ? (
              <CircularProgress
                value="50"
                color="dark"
                loading
                size="xs"
                className="w-6 h-6"
              />
            ) : (
              t("Courses.StoreCourses.submit")
            )}
          </Button>
        </div>
      </div>
      <ToastContainer />
    </form>
  );
}
