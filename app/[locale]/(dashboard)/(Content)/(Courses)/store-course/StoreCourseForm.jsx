"use client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { CircularProgress } from "@/components/ui/progress";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useStoreCourseHook } from "../hooks/useStoreCourseHook";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useSearchParams } from "next/navigation";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function StoreCourseForm() {
  const {
    register,
    formState: { errors },
    handleSubmit,
    setValue,
    watch,
  } = useForm();

  const t = useTranslations();
  const locale = t("locale");
  const searchParams = useSearchParams();

  const gradeIdParam = searchParams.get("grade_id");
  const stageIdParam = searchParams.get("stage_id");
  const typeParam = searchParams.get("type");

  const { storeData, loading, gradesOptions } = useStoreCourseHook();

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

  // Set hidden values for stage_id, grade_id, type from URL
  useEffect(() => {
    if (gradeIdParam) {
      const numGrade = Number(gradeIdParam);
      setValue("grade_id", numGrade);

      let calcStage = null;
      if (stageIdParam) {
        calcStage = Number(stageIdParam);
      } else if (gradesOptions && gradesOptions.length > 0) {
        const matched = gradesOptions.find((g) => g.value === numGrade);
        if (matched?.stage_id) {
          calcStage = matched.stage_id;
        }
      }

      if (!calcStage) {
        if (numGrade <= 5) calcStage = 1;
        else if (numGrade <= 9) calcStage = 2;
        else calcStage = 3;
      }

      setValue("stage_id", calcStage);
    }

    if (typeParam) {
      setValue("type", typeParam);
    }
  }, [gradeIdParam, stageIdParam, typeParam, gradesOptions, setValue]);

  const onSubmit = (values) => {
    const finalGradeId = values.grade_id || (gradeIdParam ? Number(gradeIdParam) : "");
    let finalStageId = values.stage_id || (stageIdParam ? Number(stageIdParam) : "");
    if (!finalStageId && finalGradeId) {
      const num = Number(finalGradeId);
      finalStageId = num <= 5 ? 1 : num <= 9 ? 2 : 3;
    }
    const finalType = values.type || typeParam || "";

    const payload = {
      ...values,
      grade_id: finalGradeId,
      stage_id: finalStageId,
      type: finalType,
    };

    storeData(payload, locale, finalGradeId);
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
            {t("Courses.StoreCourses.nameAr")}{" "}
            {errors["name_ar"]?.type === "required" && "*"}
          </Label>
          <Input
            type="text"
            placeholder={t("Courses.StoreCourses.placeholders.nameAr")}
            id="name_ar"
            {...register("name_ar", { required: true, minLength: 3 })}
          />
          {errors["name_ar"]?.type === "minLength" && (
            <Label htmlFor="name_ar" className="text-red-600 mt-2">
              {t("Courses.StoreCourses.formErrors.nameMinL")}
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
            {t("Courses.StoreCourses.nameEn")}{" "}
            {errors["name_en"]?.type === "required" && "*"}
          </Label>
          <Input
            type="text"
            placeholder={t("Courses.StoreCourses.placeholders.nameEn")}
            id="name_en"
            {...register("name_en", { required: true, minLength: 3 })}
          />
          {errors["name_en"]?.type === "minLength" && (
            <Label htmlFor="name_en" className="text-red-600 mt-2">
              {t("Courses.StoreCourses.formErrors.nameMinL")}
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
            <Label htmlFor="term_price" className="text-red-600 mt-2">
              {t("Courses.StoreCourses.formErrors.termPriceRequired")}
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
            <Label htmlFor="monthly_price" className="text-red-600 mt-2">
              {t("Courses.StoreCourses.formErrors.monthlyPriceRequired")}
            </Label>
          )}
        </div>

        {/* Offer / Discount */}
        <div className="col-span-2 flex flex-col gap-2">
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

        {/* Cover Image Upload */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="image"
            className={`${
              errors["image"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("Courses.StoreCourses.image")}{" "}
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
            {t("Courses.StoreCourses.icon")}{" "}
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
          <Can permission={permissions.courses.create}>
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
                t("Courses.StoreCourses.submit")
              )}
            </Button>
          </Can>
        </div>
      </div>
      <ToastContainer />
    </form>
  );
}
