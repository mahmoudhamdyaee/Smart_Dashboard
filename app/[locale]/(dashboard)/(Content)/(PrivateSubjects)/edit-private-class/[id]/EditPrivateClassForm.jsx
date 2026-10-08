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
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function EditPrivateClassForm({ currentData }) {
  const {
    register,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm({
    defaultValues: {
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
        price_one: currentData?.price_one || "",
        price_one_and_half: currentData?.price_one_and_half || "",
        price_two: currentData?.price_two || "",
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentData]);

  const onSubmit = (values) => {
    EditData(id, values, locale);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="grid grid-cols- gap-6">
        {/* Price One */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="price_one"
            className={`${
              errors["price_one"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("PrivateSubjects.edit.price_one")}{" "}
            {errors["price_one"]?.type === "required" && "*"}
          </Label>
          <Input
            type="number"
            step="0.01"
            min="0"
            placeholder={t("PrivateSubjects.edit.placeholders.price_one")}
            id="price_one"
            {...register("price_one", { required: true, min: 0 })}
          />
          {errors["price_one"]?.type === "min" && (
            <Label htmlFor="price_one" className="text-red-600 mt-2">
              {t("PrivateSubjects.edit.formErrors.priceMin")}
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
            {t("PrivateSubjects.edit.price_one_and_half")}{" "}
            {errors["price_one_and_half"]?.type === "required" && "*"}
          </Label>
          <Input
            type="number"
            step="0.01"
            min="0"
            placeholder={t(
              "PrivateSubjects.edit.placeholders.price_one_and_half"
            )}
            id="price_one_and_half"
            {...register("price_one_and_half", { required: true, min: 0 })}
          />
          {errors["price_one_and_half"]?.type === "min" && (
            <Label htmlFor="price_one_and_half" className="text-red-600 mt-2">
              {t("PrivateSubjects.edit.formErrors.priceMin")}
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
            {t("PrivateSubjects.edit.price_two")}{" "}
            {errors["price_two"]?.type === "required" && "*"}
          </Label>
          <Input
            type="number"
            step="0.01"
            min="0"
            placeholder={t("PrivateSubjects.edit.placeholders.price_two")}
            id="price_two"
            {...register("price_two", { required: true, min: 0 })}
          />
          {errors["price_two"]?.type === "min" && (
            <Label htmlFor="price_two" className="text-red-600 mt-2">
              {t("PrivateSubjects.edit.formErrors.priceMin")}
            </Label>
          )}
        </div>

        {/* Submit */}
        <Can permission={permissions.privateCourses.update}>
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
                t("PrivateSubjects.edit.submit")
              )}
            </Button>
          </div>
        </Can>
      </div>
      <ToastContainer />
    </form>
  );
}

