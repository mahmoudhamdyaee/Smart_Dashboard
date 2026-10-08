"use client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { CircularProgress } from "@/components/ui/progress";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { useEditCourseHook } from "../../hooks/useEditCourseHook";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function EditCourseForm() {
  const {
    register,
    formState: { errors },
    handleSubmit,
    reset,
    watch,
  } = useForm();

  const t = useTranslations();
  const locale = t("locale");
  const { courseId } = useParams();
  const searchParams = useSearchParams();

  const searchGradeId = searchParams.get("grade_id");
  const searchStageId = searchParams.get("stage_id");
  const searchType = searchParams.get("type");

  const {
    EditData,
    loading,
    currentData,
    getCurrentData,
    gradesOptions,
  } = useEditCourseHook();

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

  // Reset Form with Current Data
  useEffect(() => {
    if (currentData) {
      const gradeId = searchGradeId || currentData?.grade_id || currentData?.grade?.id;
      const matchedGrade = gradesOptions?.find((g) => g.value === Number(gradeId));

      let stageId = searchStageId || currentData?.stage_id || currentData?.stage?.id || matchedGrade?.stage_id;
      if (!stageId && gradeId) {
        const num = Number(gradeId);
        stageId = num <= 5 ? 1 : num <= 9 ? 2 : 3;
      }

      const typeVal = searchType || currentData?.type || "";

      reset({
        name_ar: currentData?.name_ar || currentData?.name || "",
        name_en: currentData?.name_en || "",
        stage_id: stageId ? Number(stageId) : "",
        grade_id: gradeId ? Number(gradeId) : "",
        type: typeVal,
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
  }, [currentData, gradesOptions, searchGradeId, searchStageId, searchType, reset]);

  const onSubmit = (values) => {
    const finalGradeId =
      values.grade_id || (searchGradeId ? Number(searchGradeId) : currentData?.grade_id || currentData?.grade?.id);
    let finalStageId =
      values.stage_id || (searchStageId ? Number(searchStageId) : currentData?.stage_id || currentData?.stage?.id);
    if (!finalStageId && finalGradeId) {
      const num = Number(finalGradeId);
      finalStageId = num <= 5 ? 1 : num <= 9 ? 2 : 3;
    }
    const finalType = values.type ?? searchType ?? currentData?.type ?? "";

    const payload = {
      ...values,
      grade_id: finalGradeId,
      stage_id: finalStageId,
      type: finalType,
    };

    EditData(courseId, payload, locale, finalGradeId);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="grid grid-cols- gap-6">
        {/* Name Arabic */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="name_ar"
            className={`${
              errors["name_ar"]?.type === "required" && "text-red-600"
            }`}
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
          {errors["name_ar"]?.type === "minLength" && (
            <Label htmlFor="name_ar" className="text-red-600 mt-2">
              {t("Courses.EditCourses.formErrors.nameMinL")}
            </Label>
          )}
        </div>

        {/* Name English */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="name_en"
            className={`${
              errors["name_en"]?.type === "required" && "text-red-600"
            }`}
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
          {errors["name_en"]?.type === "minLength" && (
            <Label htmlFor="name_en" className="text-red-600 mt-2">
              {t("Courses.EditCourses.formErrors.nameMinL")}
            </Label>
          )}
        </div>

        {/* Term Price */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="term_price"
            className={`${
              errors["term_price"]?.type === "required" && "text-red-600"
            }`}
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
            <Label htmlFor="term_price" className="text-red-600 mt-2">
              {t("Courses.EditCourses.formErrors.termPriceRequired")}
            </Label>
          )}
        </div>

        {/* Monthly Price */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="monthly_price"
            className={`${
              errors["monthly_price"]?.type === "required" && "text-red-600"
            }`}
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
            <Label htmlFor="monthly_price" className="text-red-600 mt-2">
              {t("Courses.EditCourses.formErrors.monthlyPriceRequired")}
            </Label>
          )}
        </div>

        {/* Offer / Discount */}
        <div className="col-span-2 flex flex-col gap-2">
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

        {/* Cover Image Upload */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="image"
            className={`${
              errors["image"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("Courses.EditCourses.image")}{" "}
            {errors["image"]?.type === "required" && "*"}
          </Label>
          <Input
            type="file"
            accept="image/*"
            id="image"
            {...register("image")}
          />
        </div>
        {imagePreview && (
          <div className="col-span-2 flex flex-col gap-2">
            <img
              src={imagePreview}
              width={100}
              height={100}
              className="rounded-md"
              alt="current_image"
            />
          </div>
        )}

        {/* Icon Upload */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="icon"
            className={`${
              errors["icon"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("Courses.EditCourses.icon")}{" "}
            {errors["icon"]?.type === "required" && "*"}
          </Label>
          <Input
            type="file"
            accept="image/*"
            id="icon"
            {...register("icon")}
          />
        </div>
        {iconPreview && (
          <div className="col-span-2 flex flex-col gap-2">
            <img
              src={iconPreview}
              width={100}
              height={100}
              className="rounded-md"
              alt="current_icon"
            />
          </div>
        )}

        {/* Submit Button */}
        <div className="col-span-2">
          <Can permission={permissions.courses.update}>
            <Button type="submit" className="min-w-[115px]">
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
                t("Courses.EditCourses.submit")
              )}
            </Button>
          </Can>
        </div>
      </div>
      <ToastContainer />
    </form>
  );
}
