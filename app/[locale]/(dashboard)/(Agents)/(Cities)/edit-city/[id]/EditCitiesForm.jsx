"use client";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { CircularProgress } from "@/components/ui/progress";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useCitiesHook } from "../../hooks/useCitiesHook";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function EditCitiesForm() {
  const {
    register,
    formState: { errors },
    handleSubmit,
    reset,
    watch,
  } = useForm();
  const t = useTranslations();
  const locale = t("locale");
  const { id } = useParams();

  const { EditData, loading, currentData, getCurrentData } = useCitiesHook();

  // Getting Current  Data
  useEffect(() => {
    getCurrentData(id);
  }, []);

  // Setting Current Data to the inputs
  useEffect(() => {
    reset({
      name_en: currentData?.name_en,
      name_ar: currentData?.name_ar,
      deliver_price: currentData?.deliver_price,
    });
  }, [currentData]);

  // console.log(currentData);

  const onSubmit = (values) => {
    EditData(id, values, locale);
  };
  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="grid grid-cols- gap-6">
        {/* Names */}
        <div className="col-span-2  flex flex-col gap-2">
          <Label
            htmlFor="name_en"
            className={`${
              errors["name_en"]?.type === "minLength" && "text-red-600"
            }`}
          >
            {t("Cities.StoreCities.nameEn")}
          </Label>
          <Input
            type="text"
            placeholder={t("Cities.StoreCities.placeholders.nameEn")}
            id="name_en"
            {...register("name_en", { minLength: 3 })}
          />
          {errors["name_en"]?.type === "minLength" && (
            <Label htmlFor="name_en" className="text-red-600 mt-2">
              {t("Cities.StoreCities.formErrors.nameMinL")}
            </Label>
          )}
        </div>

        <div className="col-span-2  flex flex-col gap-2">
          <Label
            htmlFor="name_ar"
            className={`${
              errors["name_ar"]?.type === "minLength" && "text-red-600"
            }`}
          >
            {t("Cities.StoreCities.nameAr")}
          </Label>
          <Input
            type="text"
            placeholder={t("Cities.StoreCities.placeholders.nameAr")}
            id="name_ar"
            {...register("name_ar", { minLength: 3 })}
          />
          {errors["name_ar"]?.type === "minLength" && (
            <Label htmlFor="name_ar" className="text-red-600 mt-2">
              {t("Cities.StoreCities.formErrors.nameMinL")}
            </Label>
          )}
        </div>

        {/*Delivery Price */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="deliver_price"
            className={`${
              errors["deliver_price"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("Cities.StoreCities.price")}{" "}
            {errors["deliver_price"]?.type === "required" && "*"}
          </Label>
          <Input
            type="number"
            step="0.01"
            min="0"
            placeholder={t("Cities.StoreCities.placeholders.price")}
            id="deliver_price"
            {...register("deliver_price", { required: true, min: 0 })}
          />
          {errors["deliver_price"]?.type === "min" && (
            <Label htmlFor="deliver_price" className="text-red-600 mt-2">
              {t("Cities.StoreCities.formErrors.priceMin")}
            </Label>
          )}
        </div>

        {/* Submit */}
        <div className="col-span-2">
          <Can permission={permissions.cities.update}>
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
                t("Cities.EditCities.title")
              )}
            </Button>
          </Can>
        </div>
      </div>
      <ToastContainer />
    </form>
  );
}
