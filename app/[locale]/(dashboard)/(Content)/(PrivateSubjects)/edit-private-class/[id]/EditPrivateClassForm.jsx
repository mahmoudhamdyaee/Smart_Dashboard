"use client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { CircularProgress } from "@/components/ui/progress";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { useParams } from "next/navigation";
import { usePrivateSubjectsHook } from "../../hooks/usePrivateSubjectsHook";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function EditPrivateClassForm({ currentData }) {
  const {
    register,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm({
    defaultValues: {
      name_ar: "",
      name_en: "",
      price_one: "",
      price_one_and_half: "",
      price_two: "",
    },
  });
  const t = useTranslations();
  const { id } = useParams();
  const { EditData, loading } = usePrivateSubjectsHook();
  const locale = t("locale");

  // Reset Form with Current Data
  useEffect(() => {
    if (currentData) {
      reset({
        name_ar: currentData?.name_ar || currentData?.name || "",
        name_en: currentData?.name_en || "",
        price_one: currentData?.price_one || "",
        price_one_and_half: currentData?.price_one_and_half || "",
        price_two: currentData?.price_two || "",
      });
    }
  }, [currentData, reset]);

  const onSubmit = (values) => {
    EditData(id, values, locale);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Name Arabic */}
      <div className="flex flex-col gap-2">
        <Label htmlFor="name_ar">{t("PrivateSubjects.edit.subjectNameAr")}</Label>
        <Input
          type="text"
          id="name_ar"
          placeholder={t("PrivateSubjects.edit.placeholders.name_ar")}
          {...register("name_ar", { required: true })}
        />
      </div>

      {/* Name English */}
      <div className="flex flex-col gap-2">
        <Label htmlFor="name_en">{t("PrivateSubjects.edit.subjectNameEn")}</Label>
        <Input
          type="text"
          id="name_en"
          placeholder={t("PrivateSubjects.edit.placeholders.name_en")}
          {...register("name_en")}
        />
      </div>

      {/* Price One */}
      <div className="flex flex-col gap-2">
        <Label
          htmlFor="price_one"
          className={errors["price_one"] ? "text-red-600" : ""}
        >
          {t("PrivateSubjects.edit.price_one")} (1h) *
        </Label>
        <Input
          type="number"
          step="0.01"
          min="0"
          placeholder={t("PrivateSubjects.edit.placeholders.price_one")}
          id="price_one"
          {...register("price_one", { required: true, min: 0 })}
        />
      </div>

      {/* Price One and Half */}
      <div className="flex flex-col gap-2">
        <Label
          htmlFor="price_one_and_half"
          className={errors["price_one_and_half"] ? "text-red-600" : ""}
        >
          {t("PrivateSubjects.edit.price_one_and_half")} (1.5h) *
        </Label>
        <Input
          type="number"
          step="0.01"
          min="0"
          placeholder={t("PrivateSubjects.edit.placeholders.price_one_and_half")}
          id="price_one_and_half"
          {...register("price_one_and_half", { required: true, min: 0 })}
        />
      </div>

      {/* Price Two */}
      <div className="flex flex-col gap-2">
        <Label
          htmlFor="price_two"
          className={errors["price_two"] ? "text-red-600" : ""}
        >
          {t("PrivateSubjects.edit.price_two")} (2h) *
        </Label>
        <Input
          type="number"
          step="0.01"
          min="0"
          placeholder={t("PrivateSubjects.edit.placeholders.price_two")}
          id="price_two"
          {...register("price_two", { required: true, min: 0 })}
        />
      </div>

      <Button type="submit" color="primary" className="w-full mt-4" disabled={loading}>
        {loading ? (
          <CircularProgress value="50" color="primary" loading size="xs" className="w-6 h-6" />
        ) : (
          t("PrivateSubjects.edit.submit")
        )}
      </Button>
      <ToastContainer />
    </form>
  );
}
