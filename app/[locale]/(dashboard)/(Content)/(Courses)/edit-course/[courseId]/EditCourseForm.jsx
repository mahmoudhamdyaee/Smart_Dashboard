"use client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Controller, useForm } from "react-hook-form";
import { CircularProgress } from "@/components/ui/progress";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { useEditCourseHook } from "../../hooks/useEditCourseHook";
import Select from "react-select";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function EditCourseForm() {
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
  const locale = t("locale");
  const { courseId } = useParams();
  const searchParams = useSearchParams();
  const searchGradeId = searchParams.get("grade_id");

  const {
    EditData,
    loading,
    currentData,
    getCurrentData,
    gradesOptions,
    loadingGrades,
  } = useEditCourseHook();

  const [stage, setStage] = useState(null);
  const [selectedGrade, setSelectedGrade] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [iconPreview, setIconPreview] = useState(null);

  const imgWatch = watch("image");
  const iconWatch = watch("icon");

  // Fetch Current Course Data
  useEffect(() => {
    if (courseId) {
      getCurrentData(courseId, locale);
    }
  }, [courseId, locale]);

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

  // Reset Form with Current Data
  useEffect(() => {
    if (currentData) {
      const gradeId = currentData?.grade_id || (currentData?.grade?.id);
      const matchedGrade = gradesOptions?.find((g) => g.value === Number(gradeId));

      let stageId = currentData?.stage_id || currentData?.stage?.id || matchedGrade?.stage_id;
      if (!stageId && gradeId) {
        const num = Number(gradeId);
        stageId = num <= 5 ? 1 : num <= 9 ? 2 : 3;
      }

      if (stageId) {
        setStage(stageId);
      }

      const gradeObj = matchedGrade || (gradeId ? {
        value: Number(gradeId),
        label: currentData?.grade?.name || currentData?.grade || `الصف ${gradeId}`,
      } : null);

      if (gradeObj) {
        setSelectedGrade(gradeObj);
      }

      reset({
        name_ar: currentData?.name_ar || currentData?.name || "",
        name_en: currentData?.name_en || "",
        stage_id: stageId,
        grade_id: gradeObj,
        type: currentData?.type || null,
        term_price: currentData?.term_price ?? "",
        monthly_price: currentData?.monthly_price ?? "",
        offer: currentData?.offer ?? "",
      });

      if (currentData?.image) {
        setImagePreview(currentData.image);
      }
      if (currentData?.icon) {
        setIconPreview(currentData.icon);
      }
    }
  }, [currentData, gradesOptions, reset]);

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
      values.grade_id?.value ?? values.grade_id ?? searchGradeId ?? currentData?.grade_id;
    EditData(courseId, values, locale, targetGrade);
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
            {t("Courses.EditCourses.nameAr")}{" "}
            {errors["name_ar"]?.type === "required" && "*"}
          </Label>
          <Input
            type="text"
            placeholder={t("Courses.EditCourses.placeholders.nameAr")}
            id="name_ar"
            {...register("name_ar", { required: true, minLength: 3 })}
          />
          {errors["name_ar"]?.type === "required" && (
            <Label htmlFor="name_ar" className="text-red-600 mt-1">
              {t("Courses.EditCourses.formErrors.nameArRequired")}
            </Label>
          )}
          {errors["name_ar"]?.type === "minLength" && (
            <Label htmlFor="name_ar" className="text-red-600 mt-1">
              {t("Courses.EditCourses.formErrors.nameMinL")}
            </Label>
          )}
        </div>

        {/* Name English */}
        <div className="col-span-2 md:col-span-1 flex flex-col gap-2">
          <Label
            htmlFor="name_en"
            className={errors["name_en"] ? "text-red-600" : ""}
          >
            {t("Courses.EditCourses.nameEn")}{" "}
            {errors["name_en"]?.type === "required" && "*"}
          </Label>
          <Input
            type="text"
            placeholder={t("Courses.EditCourses.placeholders.nameEn")}
            id="name_en"
            {...register("name_en", { required: true, minLength: 3 })}
          />
          {errors["name_en"]?.type === "required" && (
            <Label htmlFor="name_en" className="text-red-600 mt-1">
              {t("Courses.EditCourses.formErrors.nameEnRequired")}
            </Label>
          )}
          {errors["name_en"]?.type === "minLength" && (
            <Label htmlFor="name_en" className="text-red-600 mt-1">
              {t("Courses.EditCourses.formErrors.nameMinL")}
            </Label>
          )}
        </div>

        {/* Stage Select */}
        <div className="col-span-2 md:col-span-1 flex flex-col gap-2">
          <Label
            htmlFor="stage_id"
            className={errors["stage_id"] ? "text-red-600" : ""}
          >
            {t("Courses.EditCourses.stage")}{" "}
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
              {t("Courses.EditCourses.formErrors.stageRequired")}
            </Label>
          )}
        </div>

        {/* Grade Select */}
        <div className="col-span-2 md:col-span-1 flex flex-col gap-2">
          <Label
            htmlFor="grade_id"
            className={errors["grade_id"] ? "text-red-600" : ""}
          >
            {t("Courses.EditCourses.grade")}{" "}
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
              {t("Courses.EditCourses.formErrors.gradeRequired")}
            </Label>
          )}
        </div>

        {/* Type Select (Optional - Scientific / Literary) */}
        <div className="col-span-2 md:col-span-1 flex flex-col gap-2">
          <Label htmlFor="type">{t("Courses.EditCourses.type")}</Label>
          <Controller
            control={control}
            name="type"
            render={({ field: { onChange, value, ref } }) => (
              <Select
                inputRef={ref}
                isClearable
                isSearchable={false}
                name="type"
                placeholder={t("Courses.EditCourses.typeSelect")}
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
          <Label htmlFor="offer">{t("Courses.EditCourses.offer")}</Label>
          <Input
            type="number"
            step="0.01"
            min="0"
            placeholder={t("Courses.EditCourses.placeholders.offer")}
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
            {t("Courses.EditCourses.termPrice")}{" "}
            {errors["term_price"]?.type === "required" && "*"}
          </Label>
          <Input
            type="number"
            step="0.01"
            min="0"
            placeholder={t("Courses.EditCourses.placeholders.termPrice")}
            id="term_price"
            {...register("term_price", { required: true, min: 0 })}
          />
          {errors["term_price"]?.type === "required" && (
            <Label htmlFor="term_price" className="text-red-600 mt-1">
              {t("Courses.EditCourses.formErrors.termPriceRequired")}
            </Label>
          )}
        </div>

        {/* Monthly Price */}
        <div className="col-span-2 md:col-span-1 flex flex-col gap-2">
          <Label
            htmlFor="monthly_price"
            className={errors["monthly_price"] ? "text-red-600" : ""}
          >
            {t("Courses.EditCourses.monthlyPrice")}{" "}
            {errors["monthly_price"]?.type === "required" && "*"}
          </Label>
          <Input
            type="number"
            step="0.01"
            min="0"
            placeholder={t("Courses.EditCourses.placeholders.monthlyPrice")}
            id="monthly_price"
            {...register("monthly_price", { required: true, min: 0 })}
          />
          {errors["monthly_price"]?.type === "required" && (
            <Label htmlFor="monthly_price" className="text-red-600 mt-1">
              {t("Courses.EditCourses.formErrors.monthlyPriceRequired")}
            </Label>
          )}
        </div>

        {/* Image (Cover) Upload & Current Preview */}
        <div className="col-span-2 md:col-span-1 flex flex-col gap-2">
          <Label htmlFor="image">{t("Courses.EditCourses.image")}</Label>
          <Input
            type="file"
            accept="image/*"
            id="image"
            {...register("image")}
          />
          {imagePreview && (
            <div className="mt-2 flex flex-col gap-1">
              <span className="text-xs text-default-500">{t("Courses.EditCourses.currentImage")}</span>
              <img
                src={imagePreview}
                alt="Cover Preview"
                className="w-24 h-24 object-cover rounded-md border border-default-200"
              />
            </div>
          )}
        </div>

        {/* Icon Upload & Current Preview */}
        <div className="col-span-2 md:col-span-1 flex flex-col gap-2">
          <Label htmlFor="icon">{t("Courses.EditCourses.icon")}</Label>
          <Input
            type="file"
            accept="image/*"
            id="icon"
            {...register("icon")}
          />
          {iconPreview && (
            <div className="mt-2 flex flex-col gap-1">
              <span className="text-xs text-default-500">{t("Courses.EditCourses.currentIcon")}</span>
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
              t("Courses.EditCourses.submit")
            )}
          </Button>
        </div>
      </div>
      <ToastContainer />
    </form>
  );
}
