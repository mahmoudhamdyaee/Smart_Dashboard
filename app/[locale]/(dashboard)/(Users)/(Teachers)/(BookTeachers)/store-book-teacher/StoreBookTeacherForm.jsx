"use client";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useForm, Controller } from "react-hook-form";
import { CircularProgress } from "@/components/ui/progress";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useBookTeachersHook } from "../hooks/useBookTeachersHook";
import Select from "react-select";
import { Icon } from "@iconify/react";
import { ToastContainer } from "react-toastify";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function StoreBookTeacherForm() {
  const {
    register,
    formState: { errors },
    handleSubmit,
  } = useForm();
  const t = useTranslations();
  const { storeData, loading } = useBookTeachersHook();
  const locale = t("locale");
  const isRTL = locale === "ar";

  const [showPassword, setShowPassword] = useState(false);

  const onSubmit = (values) => {
    storeData(values, locale);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="grid grid-cols- gap-6">
        {/* name */}
        <div className="col-span-2  flex flex-col gap-2">
          <Label
            htmlFor="name"
            className={`${
              errors["name"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("BookTeachers.StoreBookTeachers.name")}{" "}
            {errors["name"]?.type === "required" && "*"}
          </Label>
          <Input
            type="text"
            placeholder={t("BookTeachers.StoreBookTeachers.placeholders.name")}
            id="name"
            {...register("name", { required: true, minLength: 3 })}
          />
          {errors["name"]?.type === "minLength" && (
            <Label htmlFor="name" className="text-red-600 mt-2">
              {t("BookTeachers.StoreBookTeachers.formErrors.titleMinL")}
            </Label>
          )}
        </div>
        {/* email */}
        <div className="col-span-2  flex flex-col gap-2">
          <Label htmlFor="email">
            {t("BookTeachers.StoreBookTeachers.email")}{" "}
          </Label>
          <Input
            type="text"
            placeholder={t("BookTeachers.StoreBookTeachers.placeholders.email")}
            id="email"
            {...register("email", { minLength: 3 })}
          />
          {errors["email"]?.type === "minLength" && (
            <Label htmlFor="email" className="text-red-600 mt-2">
              {t("BookTeachers.StoreBookTeachers.formErrors.titleMinL")}
            </Label>
          )}
        </div>

        {/* Password */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="password"
            className={`${errors["password"]?.type && "text-red-600"}`}
          >
            {t("BookTeachers.StoreBookTeachers.password")}{" "}
            {errors["password"]?.type && "*"}
          </Label>
          <div className="relative flex items-center">
            <Input
              type={showPassword ? "text" : "password"}
              placeholder={t(
                "BookTeachers.StoreBookTeachers.placeholders.password"
              )}
              id="password"
              {...register("password", {
                required: t("formErrors.passwordRequired"),
                minLength: {
                  value: 4,
                  message: t("formErrors.passwordLength"),
                },
              })}
              className={`${isRTL ? "pl-10" : "pr-10"}`}
            />
            <button
              type="button"
              className={`absolute inset-y-0 ${
                isRTL ? "left-0" : "right-0"
              } flex items-center pr-3`}
              onClick={() => setShowPassword(!showPassword)}
            >
              <Icon
                icon={showPassword ? "heroicons:eye" : "heroicons:eye"}
                className="h-4 w-4 mx-2"
              />
            </button>
          </div>
          {/* Error Message */}
          {errors["password"] && (
            <Label htmlFor="password" className="text-red-600 mt-2">
              {errors["password"].message}
            </Label>
          )}
        </div>

        {/* phone */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="phone"
            className={`${
              errors["phone"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("BookTeachers.StoreBookTeachers.phone")}{" "}
            {errors["phone"]?.type === "required" && "*"}
          </Label>
          <Input
            type="text"
            placeholder={t("BookTeachers.StoreBookTeachers.placeholders.phone")}
            id="phone"
            {...register("phone", {
              required: true,
              pattern: {
                value: /^[0-9]{8}$/,
                message: t(
                  "BookTeachers.StoreBookTeachers.formErrors.phoneLength"
                ),
              },
            })}
          />
          {errors["phone"]?.type === "required" && (
            <Label htmlFor="phone" className="text-red-600 mt-2">
              {t("BookTeachers.StoreBookTeachers.formErrors.phoneRequired")}
            </Label>
          )}
          {errors["phone"]?.type === "pattern" && (
            <Label htmlFor="phone" className="text-red-600 mt-2">
              {t("BookTeachers.StoreBookTeachers.formErrors.phoneLength")}
            </Label>
          )}
        </div>

        {/* Submit */}
        <div className="col-span-2">
          <Can permission={permissions.teachersBook.create}>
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
                t("BookTeachers.StoreBookTeachers.title")
              )}
            </Button>
          </Can>
        </div>
      </div>
      <ToastContainer />
    </form>
  );
}
