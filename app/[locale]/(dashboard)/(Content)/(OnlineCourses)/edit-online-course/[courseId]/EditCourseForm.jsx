"use client";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Controller, useForm } from "react-hook-form";
import { CircularProgress } from "@/components/ui/progress";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useCoursesHook } from "../../hooks/useCoursesHook";
import Select from "react-select";
import { ToastContainer } from "react-toastify";

import "react-toastify/dist/ReactToastify.css";

import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function EditCourseForm({ grade }) {
  const {
    register,
    formState: { errors },
    handleSubmit,
    control,
    reset,
    watch,
  } = useForm();
  const t = useTranslations();
  const { courseId } = useParams();
  const { EditData, loading, currentData, getCurrentData } = useCoursesHook();
  const locale = t("locale");

  // Fetch Current Course Data
  useEffect(() => {
    getCurrentData(courseId);
  }, [courseId]);

  // Reset Form with Current Data
  useEffect(() => {
    if (currentData) {
      reset({
        term_price: currentData?.term_price,
        monthly_price: currentData?.monthly_price,
      });
    }
  }, [currentData]);

  const onSubmit = (values) => {
    EditData(courseId, values, t("locale"), grade);
  };

  // console.log(currentData);

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="grid grid-cols- gap-6">
        {/*term Price */}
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
          {errors["term_price"]?.type === "min" && (
            <Label htmlFor="term_price" className="text-red-600 mt-2">
              {t("Courses.EditCourses.formErrors.termPriceMin")}
            </Label>
          )}
        </div>

        {/*Print Price */}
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
          {errors["monthly_price"]?.type === "min" && (
            <Label htmlFor="monthly_price" className="text-red-600 mt-2">
              {t("Courses.EditCourses.formErrors.priceMin")}
            </Label>
          )}
        </div>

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
