"use client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Controller, useForm } from "react-hook-form";
import { CircularProgress } from "@/components/ui/progress";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { useEditOnlineCourseHook } from "../../hooks/useEditOnlineCourseHook";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function EditCourseForm() {
  const {
    register,
    formState: { errors },
    handleSubmit,
    control,
    reset,
    watch,
  } = useForm();

  const t = useTranslations();
  const locale = t("locale");
  const { courseId } = useParams();
  const searchParams = useSearchParams();

  const searchOnlineGradeId =
    searchParams.get("online_grade_id") || searchParams.get("grade_id");
  const searchStageId = searchParams.get("stage_id");
  const searchType = searchParams.get("type");
  const titleParam = searchParams.get("title");

  const { EditData, loading, currentData, getCurrentData, gradesOptions } =
    useEditOnlineCourseHook();

  const [imagePreview, setImagePreview] = useState(null);
  const [iconPreview, setIconPreview] = useState(null);

  const imgWatch = watch("image");
  const iconWatch = watch("icon");

  const typeOptions = [
    { value: "Scientific", label: t("Courses.EditCourses.scientific") },
    { value: "Literary", label: t("Courses.EditCourses.literary") },
    { value: "Arabic", label: t("Courses.EditCourses.arabic") },
  ];

  // Fetch Current Online Course Data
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
      const onlineGradeId =
        searchOnlineGradeId ||
        currentData?.online_grade_id ||
        currentData?.grade_id ||
        currentData?.online_grade?.id;
      const matchedGrade = gradesOptions?.find(
        (g) => g.value === Number(onlineGradeId),
      );

      let stageId =
        searchStageId ||
        currentData?.stage_id ||
        currentData?.stage?.id ||
        matchedGrade?.stage_id;
      if (!stageId && onlineGradeId) {
        const num = Number(onlineGradeId);
        stageId = num <= 5 ? 1 : num <= 9 ? 2 : 3;
      }

      const typeVal = searchType || currentData?.type || "";

      reset({
        name_ar: currentData?.name_ar || currentData?.name || "",
        name_en: currentData?.name_en || "",
        stage_id: stageId ? Number(stageId) : "",
        online_grade_id: onlineGradeId ? Number(onlineGradeId) : "",
        type: typeVal,
        is_active:
          currentData?.is_active !== undefined
            ? Boolean(currentData.is_active)
            : true,
      });

      if (currentData?.image) {
        setImagePreview(currentData.image);
      }
      if (currentData?.icon) {
        setIconPreview(currentData.icon);
      }
    }
  }, [
    currentData,
    gradesOptions,
    searchOnlineGradeId,
    searchStageId,
    searchType,
    reset,
  ]);

  const onSubmit = (values) => {
    const finalGradeId =
      values.online_grade_id?.value ??
      values.online_grade_id ??
      (searchOnlineGradeId
        ? Number(searchOnlineGradeId)
        : currentData?.online_grade_id || currentData?.grade_id);

    let finalStageId =
      values.stage_id ||
      (searchStageId ? Number(searchStageId) : currentData?.stage_id);
    if (!finalStageId && finalGradeId) {
      const num = Number(finalGradeId);
      finalStageId = num <= 5 ? 1 : num <= 9 ? 2 : 3;
    }

    const finalType =
      values.type?.value ??
      values.type ??
      searchType ??
      currentData?.type ??
      "";

    const payload = {
      ...values,
      online_grade_id: finalGradeId,
      stage_id: finalStageId,
      type: finalType,
    };

    EditData(courseId, payload, locale, titleParam);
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
            {t("Courses.EditCourses.nameAr")} {errors["name_ar"] && "*"}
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
            {t("Courses.EditCourses.isActive")}
          </Label>
        </div>

        {/* Cover Image Upload */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label htmlFor="image">{t("Courses.EditCourses.image")}</Label>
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
          <Label htmlFor="icon">{t("Courses.EditCourses.icon")}</Label>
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

        {/* Submit */}
        <div className="col-span-2">
          <Can permission={permissions.onlineCourses.update}>
            <Button type="submit" className="min-w-[115px]">
              {loading ? (
                <CircularProgress
                  value="50"
                  color="dark"
                  loading
                  size="xs"
                  className="w-8 h-8"
                />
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
