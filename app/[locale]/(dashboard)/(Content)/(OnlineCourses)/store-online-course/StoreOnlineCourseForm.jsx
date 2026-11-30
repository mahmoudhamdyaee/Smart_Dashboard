"use client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Controller, useForm } from "react-hook-form";
import { CircularProgress } from "@/components/ui/progress";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useStoreOnlineCourseHook } from "../hooks/useStoreOnlineCourseHook";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useSearchParams } from "next/navigation";
import Select from "react-select";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function StoreOnlineCourseForm({title}) {
  const {
    register,
    formState: { errors },
    handleSubmit,
    setValue,
    control,
    watch,
  } = useForm({
    defaultValues: {
      is_active: true,
    },
  });

  const t = useTranslations();
  const locale = t("locale");
  const searchParams = useSearchParams();

  const onlineGradeIdParam =
    searchParams.get("online_grade_id") || searchParams.get("grade_id");
  const stageIdParam = searchParams.get("stage_id");
  const typeParam = searchParams.get("type");

  const { storeData, loading, gradesOptions } = useStoreOnlineCourseHook();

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

  // Set stage_id, online_grade_id, type from URL params
  useEffect(() => {
    if (onlineGradeIdParam) {
      const numGrade = Number(onlineGradeIdParam);
      setValue("online_grade_id", numGrade);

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


  }, [onlineGradeIdParam, stageIdParam, gradesOptions, setValue]);

  const onSubmit = (values) => {
    const finalGradeId =
      values.online_grade_id?.value ??
      values.online_grade_id ??
      (onlineGradeIdParam ? Number(onlineGradeIdParam) : "");

    let finalStageId =
      values.stage_id || (stageIdParam ? Number(stageIdParam) : "");
    if (!finalStageId && finalGradeId) {
      const matched = gradesOptions?.find(
        (g) => g.value === Number(finalGradeId),
      );
      if (matched?.stage_id) {
        finalStageId = matched.stage_id;
      } else {
        const num = Number(finalGradeId);
        finalStageId = num <= 5 ? 1 : num <= 9 ? 2 : 3;
      }
    }

    const finalType = typeParam ?? "";

    const payload = {
      ...values,
      online_grade_id: finalGradeId,
      stage_id: finalStageId,
      type: finalType,
    };

    storeData(payload, locale,title);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="grid grid-cols- gap-6">
        {/* Name Arabic */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="name_ar"
            className={`${errors["name_ar"] && "text-red-600"}`}
          >
            {t("Courses.StoreCourses.nameAr")} {errors["name_ar"] && "*"}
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

        {/* Is Active */}
        <div className="col-span-2 flex items-center gap-3">
          <Controller
            name="is_active"
            control={control}
            render={({ field }) => (
              <Switch
                id="is_active"
                checked={Boolean(field.value)}
                onCheckedChange={field.onChange}
              />
            )}
          />
          <Label htmlFor="is_active" className="cursor-pointer">
            {t("Courses.StoreCourses.isActive")}
          </Label>
        </div>

        {/* Cover Image Upload */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label htmlFor="image">{t("Courses.StoreCourses.image")}</Label>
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
          <Label htmlFor="icon">{t("Courses.StoreCourses.icon")}</Label>
          <Input type="file" accept="image/*" id="icon" {...register("icon")} />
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
          <Can permission={permissions.onlineCourses.create}>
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
