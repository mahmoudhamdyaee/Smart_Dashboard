"use client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Controller, useForm } from "react-hook-form";
import { CircularProgress } from "@/components/ui/progress";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { usePrivateSubjectsHook } from "../hooks/usePrivateSubjectsHook";
import Select from "react-select";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function StorePrivateClassForm() {
  const {
    register,
    formState: { errors },
    handleSubmit,
    control,
  } = useForm({
    defaultValues: {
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

  useEffect(() => {
    fetchGrades();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSubmit = (values) => {
    // Convert grade_id from react-select format to simple value
    const submitValues = {
      ...values,
      grade_id: values.grade_id?.value || values.grade_id,
    };
    storeData(submitValues, locale);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="grid grid-cols- gap-6">
        {/* Grade Select */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="grade_id"
            className={`${
              errors["grade_id"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("PrivateSubjects.store.grade_id")}{" "}
            {errors["grade_id"]?.type === "required" && "*"}
          </Label>
          <Controller
            name="grade_id"
            control={control}
            rules={{ required: true }}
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
          {errors["grade_id"]?.type === "required" && (
            <Label htmlFor="grade_id" className="text-red-600 mt-2">
              {t("PrivateSubjects.store.formErrors.gradeRequired")}
            </Label>
          )}
        </div>

        {/* Name Arabic */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="name_ar"
            className={`${
              errors["name_ar"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("PrivateSubjects.store.name_ar")}{" "}
            {errors["name_ar"]?.type === "required" && "*"}
          </Label>
          <Input
            type="text"
            placeholder={t("PrivateSubjects.store.placeholders.name_ar")}
            id="name_ar"
            {...register("name_ar", { required: true, minLength: 2 })}
          />
          {errors["name_ar"]?.type === "minLength" && (
            <Label htmlFor="name_ar" className="text-red-600 mt-2">
              {t("PrivateSubjects.store.formErrors.nameMinL")}
            </Label>
          )}
        </div>

        {/* Name English */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label htmlFor="name_en">
            {t("PrivateSubjects.store.name_en")}
          </Label>
          <Input
            type="text"
            placeholder={t("PrivateSubjects.store.placeholders.name_en")}
            id="name_en"
            {...register("name_en")}
          />
        </div>

        {/* Price One */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="price_one"
            className={`${
              errors["price_one"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("PrivateSubjects.store.price_one")}{" "}
            {errors["price_one"]?.type === "required" && "*"}
          </Label>
          <Input
            type="number"
            step="0.01"
            min="0"
            placeholder={t("PrivateSubjects.store.placeholders.price_one")}
            id="price_one"
            {...register("price_one", { required: true, min: 0 })}
          />
          {errors["price_one"]?.type === "min" && (
            <Label htmlFor="price_one" className="text-red-600 mt-2">
              {t("PrivateSubjects.store.formErrors.priceMin")}
            </Label>
          )}
        </div>

        {/* Price One and Half */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="price_one_and_half"
            className={`${
              errors["price_one_and_half"]?.type === "required" &&
              "text-red-600"
            }`}
          >
            {t("PrivateSubjects.store.price_one_and_half")}{" "}
            {errors["price_one_and_half"]?.type === "required" && "*"}
          </Label>
          <Input
            type="number"
            step="0.01"
            min="0"
            placeholder={t(
              "PrivateSubjects.store.placeholders.price_one_and_half"
            )}
            id="price_one_and_half"
            {...register("price_one_and_half", { required: true, min: 0 })}
          />
          {errors["price_one_and_half"]?.type === "min" && (
            <Label htmlFor="price_one_and_half" className="text-red-600 mt-2">
              {t("PrivateSubjects.store.formErrors.priceMin")}
            </Label>
          )}
        </div>

        {/* Price Two */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="price_two"
            className={`${
              errors["price_two"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("PrivateSubjects.store.price_two")}{" "}
            {errors["price_two"]?.type === "required" && "*"}
          </Label>
          <Input
            type="number"
            step="0.01"
            min="0"
            placeholder={t("PrivateSubjects.store.placeholders.price_two")}
            id="price_two"
            {...register("price_two", { required: true, min: 0 })}
          />
          {errors["price_two"]?.type === "min" && (
            <Label htmlFor="price_two" className="text-red-600 mt-2">
              {t("PrivateSubjects.store.formErrors.priceMin")}
            </Label>
          )}
        </div>

        {/* Submit */}
        <Can permission={permissions.privateCourses.create}>
          <div className="col-span-2">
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
                t("PrivateSubjects.store.submit")
              )}
            </Button>
          </div>
        </Can>
      </div>
      <ToastContainer />
    </form>
  );
}

