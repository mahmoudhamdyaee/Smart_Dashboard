"use client";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { CircularProgress } from "@/components/ui/progress";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useTeachersHook } from "../hooks/useTeachersHook";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function StoreTeacherForm() {
  const {
    register,
    formState: { errors },
    handleSubmit,
    watch,
  } = useForm();
  const t = useTranslations();
  const { storeData, loading } = useTeachersHook();

  // State to store image preview
  const [imagePreview, setImagePreview] = useState(null);
  const img = watch("image");

  useEffect(() => {
    if (img && img.length > 0) {
      const file = img[0];
      const reader = new FileReader();

      reader.onloadend = () => {
        setImagePreview(reader.result);
      };

      if (file) {
        reader.readAsDataURL(file);
      }
    }
  }, [img]);

  const onSubmit = (values) => {
    storeData(values);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="grid grid-cols- gap-6">
        {/* Titles */}
        <div className="col-span-2  flex flex-col gap-2">
          <Label
            htmlFor="title_en"
            className={`${
              errors["title_en"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("Teachers.StoreTeachers.titleEn")}{" "}
            {errors["title_en"]?.type === "required" && "*"}
          </Label>
          <Input
            type="text"
            placeholder={t("Teachers.StoreTeachers.placeholders.titleEn")}
            id="title_en"
            {...register("title_en", { required: true, minLength: 3 })}
          />
          {errors["title_en"]?.type === "minLength" && (
            <Label htmlFor="title_en" className="text-red-600 mt-2">
              {t("Teachers.StoreTeachers.formErrors.titleMinL")}
            </Label>
          )}
        </div>
        <div className="col-span-2  flex flex-col gap-2">
          <Label
            htmlFor="title_ar"
            className={`${
              errors["title_ar"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("Teachers.StoreTeachers.titleAr")}{" "}
            {errors["title_ar"]?.type === "required" && "*"}
          </Label>
          <Input
            type="text"
            placeholder={t("Teachers.StoreTeachers.placeholders.titleAr")}
            id="title_ar"
            {...register("title_ar", { required: true, minLength: 3 })}
          />
          {errors["title_ar"]?.type === "minLength" && (
            <Label htmlFor="title_ar" className="text-red-600 mt-2">
              {t("Teachers.StoreTeachers.formErrors.titleMinL")}
            </Label>
          )}
        </div>
        {/* Descriptions */}
        <div className="col-span-2  flex flex-col gap-2">
          <Label
            htmlFor="description_en"
            className={`${
              errors["description_en"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("Teachers.StoreTeachers.descEn")}{" "}
            {errors["description_en"]?.type === "required" && "*"}
          </Label>
          <Textarea
            placeholder={t("Teachers.StoreTeachers.placeholders.descEn")}
            id="description_en"
            rows="3"
            {...register("description_en", { required: true, minLength: 3 })}
          />
          {errors["description_en"]?.type === "minLength" && (
            <Label htmlFor="description_en" className="text-red-600 mt-2">
              {t("Teachers.StoreTeachers.formErrors.descMinL")}
            </Label>
          )}
        </div>
        <div className="col-span-2  flex flex-col gap-2">
          <Label
            htmlFor="description_ar"
            className={`${
              errors["description_ar"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("Teachers.StoreTeachers.descAr")}{" "}
            {errors["description_ar"]?.type === "required" && "*"}
          </Label>

          <Textarea
            placeholder={t("Teachers.StoreTeachers.placeholders.descAr")}
            id="description_ar"
            rows="3"
            {...register("description_ar", { required: true, minLength: 3 })}
          />
          {errors["description_ar"]?.type === "minLength" && (
            <Label htmlFor="description_ar" className="text-red-600 mt-2">
              {t("Teachers.StoreTeachers.formErrors.descMinL")}
            </Label>
          )}
        </div>

        {/* Main Image */}
        <div className="col-span-2  flex flex-col gap-2">
          <Label
            className={`${
              errors["image"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("Teachers.StoreTeachers.image")}{" "}
            {errors["image"]?.type === "required" && "*"}
          </Label>
          <Input
            type="file"
            variant="flat"
            {...register("image", { required: true })}
          />
        </div>
        {imagePreview && (
          <div className="col-span-2  flex flex-col gap-2">
            <img
              src={imagePreview}
              width={100}
              height={100}
              className="rounded-md"
              alt="current_image"
            />
          </div>
        )}

        {/* Submit */}
        <div className="col-span-2">
          <Can permission={permissions.teachersHero.create}>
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
                t("Teachers.StoreTeachers.title")
              )}
            </Button>
          </Can>
        </div>
      </div>
    </form>
  );
}
