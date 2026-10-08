"use client";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Controller, useForm } from "react-hook-form";
import { CircularProgress } from "@/components/ui/progress";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useAgentsHook } from "../hooks/useAgentsHook";
import Select from "react-select";
import { Icon } from "@iconify/react";
import { ToastContainer } from "react-toastify";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function StoreAgentForm() {
  const {
    register,
    formState: { errors },
    handleSubmit,
    watch,
    control,
  } = useForm();
  const t = useTranslations();
  const { storeData, loading, citiesData, loadingCites } = useAgentsHook();
  const locale = t("locale");
  const isRTL = locale === "ar";
  // State to store image preview
  const [imagePreview, setImagePreview] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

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
    storeData(values, locale);
    // console.log(values);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="grid grid-cols- gap-6">
        {/* Name */}
        <div className="col-span-2  flex flex-col gap-2">
          <Label
            htmlFor="name"
            className={`${
              errors["name"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("Agents.StoreAgents.name")}{" "}
            {errors["name"]?.type === "required" && "*"}
          </Label>
          <Input
            type="text"
            placeholder={t("Agents.StoreAgents.placeholders.name")}
            id="name"
            {...register("name", { required: true, minLength: 3 })}
          />
          {errors["name"]?.type === "minLength" && (
            <Label htmlFor="name" className="text-red-600 mt-2">
              {t("Agents.StoreAgents.formErrors.titleMinL")}
            </Label>
          )}
        </div>

        {/* email */}
        <div className="col-span-2  flex flex-col gap-2">
          <Label htmlFor="email">{t("Agents.StoreAgents.email")} </Label>
          <Input
            type="text"
            placeholder={t("Agents.StoreAgents.placeholders.email")}
            id="email"
            {...register("email", { minLength: 3 })}
          />
          {errors["email"]?.type === "minLength" && (
            <Label htmlFor="email" className="text-red-600 mt-2">
              {t("Agents.StoreAgents.formErrors.titleMinL")}
            </Label>
          )}
        </div>

        {/* Password */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="password"
            className={`${errors["password"]?.type && "text-red-600"}`}
          >
            {t("Agents.StoreAgents.password")} {errors["password"]?.type && "*"}
          </Label>
          <div className="relative flex items-center">
            <Input
              type={showPassword ? "text" : "password"}
              placeholder={t("Agents.StoreAgents.placeholders.password")}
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
            {t("Agents.StoreAgents.phone")}{" "}
            {errors["phone"]?.type === "required" && "*"}
          </Label>
          <Input
            type="text"
            placeholder={t("Agents.StoreAgents.placeholders.phone")}
            id="phone"
            {...register("phone", {
              required: true,
              pattern: {
                value: /^[0-9]{8}$/,
                message: t("Agents.StoreAgents.formErrors.phoneLength"),
              },
            })}
          />
          {errors["phone"]?.type === "required" && (
            <Label htmlFor="phone" className="text-red-600 mt-2">
              {t("Agents.StoreAgents.formErrors.phoneRequired")}
            </Label>
          )}
          {errors["phone"]?.type === "pattern" && (
            <Label htmlFor="phone" className="text-red-600 mt-2">
              {t("Agents.StoreAgents.formErrors.phoneLength")}
            </Label>
          )}
        </div>

        {/* cities multi select */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="cities"
            className={`${
              errors["cities"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("Agents.StoreAgents.citiesSelectKey")}{" "}
            {errors["cities"]?.type === "required" && "*"}
          </Label>
          <Controller
            rules={{ required: true }}
            control={control}
            name="cities"
            render={({ field: { onChange, value, ref } }) => (
              <Select
                inputRef={ref}
                isMulti
                isClearable
                name="cities"
                options={citiesData}
                className="react-select"
                classNamePrefix="select"
                onChange={onChange}
                value={value}
                isDisabled={loadingCites}
              />
            )}
          />
          {errors["cities"]?.type === "required" && (
            <Label htmlFor="cities" className="text-red-600 mt-2">
              {t("Agents.StoreAgents.formErrors.citiesRequired")}
            </Label>
          )}
        </div>

        {/* Main Image */}
        <div className="col-span-2  flex flex-col gap-2">
          <Label>{t("Agents.StoreAgents.image")} </Label>
          <Input
            type="file"
            variant="flat"
            {...register("image", { required: false })}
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
          <Can permission={permissions.mandubs.create}>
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
                t("Agents.StoreAgents.title")
              )}
            </Button>
          </Can>
        </div>
      </div>
      <ToastContainer />
    </form>
  );
}
