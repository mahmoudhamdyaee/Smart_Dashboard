"use client";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useForm, Controller } from "react-hook-form";
import { CircularProgress } from "@/components/ui/progress";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useAgentsHook } from "../../hooks/useAgentsHook";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Icon } from "@iconify/react";
import Select from "react-select";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function EditAgentForm() {
  const {
    register,
    formState: { errors },
    handleSubmit,
    reset,
    watch,
    control,
  } = useForm();
  const t = useTranslations();
  const { id } = useParams();
  const locale = t("locale");
  const isRTL = locale === "ar";

  const {
    EditData,
    loading,
    currentData,
    getCurrentData,
    loadingCites,
    citiesData,
  } = useAgentsHook();

  const [imagePreview, setImagePreview] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const img = watch("image");

  // Handling Image Preview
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

  // Getting Current agent Data
  useEffect(() => {
    getCurrentData(id);
  }, []);

  // Setting Current Data to the inputs
  useEffect(() => {
    reset({
      name: currentData?.name,
      email: currentData?.email,
      password: currentData?.password,
      phone: currentData?.phone,
      cities:
        currentData?.cities?.map((city) => ({
          value: city.id,
          label: city.name,
        })) || [],
    });
    setImagePreview(currentData?.image);
  }, [currentData]);

  const onSubmit = (values) => {
    EditData(id, values, locale);
  };
  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="grid grid-cols- gap-6">
        {/* Name */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="name"
            className={`${errors["name"]?.type && "text-red-600"}`}
          >
            {t("Agents.StoreAgents.name")} {errors["name"]?.type && "*"}
          </Label>
          <Input
            type="text"
            placeholder={t("Agents.StoreAgents.placeholders.name")}
            id="name"
            {...register("name", { required: true, minLength: 3 })}
          />
        </div>

        {/* Email */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="email"
            className={`${errors["email"]?.type && "text-red-600"}`}
          >
            {t("Agents.StoreAgents.email")} {errors["email"]?.type && "*"}
          </Label>
          <Input
            type="text"
            placeholder={t("Agents.StoreAgents.placeholders.email")}
            id="email"
            {...register("email")}
          />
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
        {/* Cities Multi-Select */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="cities"
            className={`${
              errors["cities"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("Agents.EditAgents.citiesSelectKey")}{" "}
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
              {t("Agents.EditAgents.formErrors.cityRequired")}
            </Label>
          )}
        </div>

        {/* Main Image */}
        <div className="col-span-2  flex flex-col gap-2">
          <Label>{t("Agents.StoreAgents.image")} </Label>
          <Input type="file" variant="flat" {...register("image")} />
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
          <Can permission={permissions.mandubs.update}>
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
                t("Agents.EditAgents.title")
              )}
            </Button>
          </Can>
        </div>
      </div>
      <ToastContainer />
    </form>
  );
}
