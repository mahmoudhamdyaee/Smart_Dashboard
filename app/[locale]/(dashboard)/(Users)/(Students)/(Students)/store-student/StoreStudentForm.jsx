"use client";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Controller, useForm } from "react-hook-form";
import { CircularProgress } from "@/components/ui/progress";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useStudentsHook } from "../hooks/useStudentsHook";
import { Icon } from "@iconify/react";
import Select from "react-select";
import { Checkbox } from "@/components/ui/checkbox";
import { ToastContainer } from "react-toastify";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function StoreStudentForm() {
  const {
    register,
    formState: { errors },
    handleSubmit,
    control,
    watch,
    setValue,
  } = useForm();
  const t = useTranslations();
  const { storeData, loading, gradesOptions, loadingGrades, fetchGrades } =
    useStudentsHook();
  const [stage, setStage] = useState();
  const [showPassword, setShowPassword] = useState(false);

  const locale = t("locale");
  const isRTL = locale === "ar";
  const grade_id = watch("grade_id");

  useEffect(() => {
    fetchGrades(locale);
  }, [locale]);

  // State to store image preview
  // const [imagePreview, setImagePreview] = useState(null);
  // const img = watch("image");

  // useEffect(() => {
  //   if (img && img.length > 0) {
  //     const file = img[0];
  //     const reader = new FileReader();

  //     reader.onloadend = () => {
  //       setImagePreview(reader.result);
  //     };

  //     if (file) {
  //       reader.readAsDataURL(file);
  //     }
  //   }
  // }, [img]);

  const onSubmit = (values) => {
    storeData(values, locale);
  };

  const options = [
    { value: 1, label: t("Students.options.primarySchool") },
    { value: 2, label: t("Students.options.preparatorySchool") },
    { value: 3, label: t("Students.options.highSchool") },
  ];

  const filteredGradesOptions = stage
    ? gradesOptions?.filter((grade) => {
        if (stage === 1) return grade.value >= 1 && grade.value <= 5;
        if (stage === 2) return grade.value >= 6 && grade.value <= 9;
        if (stage === 3) return grade.value >= 10 && grade.value <= 12;
        return false;
      })
    : [];

  const specialityOptions = [
    {
      value: "Scientific",
      label: t("Students.StoreStudents.scientific"),
    },
    { value: "Literary", label: t("Students.StoreStudents.literary") },
  ];

  const handleStageChange = (selectedOption, onChange) => {
    onChange(selectedOption ? selectedOption.value : null);
    setStage(selectedOption ? selectedOption.value : null);
    setValue("grade_id", null);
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
            {t("Students.StoreStudents.name")}{" "}
            {errors["name"]?.type === "required" && "*"}
          </Label>
          <Input
            type="text"
            placeholder={t("Students.StoreStudents.placeholders.name")}
            id="name"
            {...register("name", { required: true, minLength: 3 })}
          />
          {errors["name"]?.type === "minLength" && (
            <Label htmlFor="name" className="text-red-600 mt-2">
              {t("Students.StoreStudents.formErrors.titleMinL")}
            </Label>
          )}
        </div>
        {/* Email */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label htmlFor="email">{t("Students.StoreStudents.email")}</Label>
          <Input
            type="email"
            placeholder={t("Students.StoreStudents.placeholders.email")}
            id="email"
            {...register("email", {
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: t("Students.StoreStudents.formErrors.invalidEmail"),
              },
            })}
          />
          {errors["email"]?.type === "pattern" && (
            <Label htmlFor="email" className="text-red-600 mt-2">
              {errors["email"].message}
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
            {t("Students.StoreStudents.phone")}{" "}
            {errors["phone"]?.type === "required" && "*"}
          </Label>
          <Input
            type="text"
            placeholder={t(
              "Students.StoreStudents.placeholders.phone"
            )}
            id="phone"
            {...register("phone", {
              required: true,
              pattern: {
                value: /^[0-9]{8}$/,
                message: t(
                  "Students.StoreStudents.formErrors.phoneLength"
                ),
              },
            })}
          />
          {errors["phone"]?.type === "required" && (
            <Label htmlFor="phone" className="text-red-600 mt-2">
              {t("Students.StoreStudents.formErrors.phoneRequired")}
            </Label>
          )}
          {errors["phone"]?.type === "pattern" && (
            <Label htmlFor="phone" className="text-red-600 mt-2">
              {t("Students.StoreStudents.formErrors.phoneLength")}
            </Label>
          )}
        </div>
        {/* Password */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="password"
            className={`${errors["password"]?.type && "text-red-600"}`}
          >
            {t("Students.StoreStudents.password")}{" "}
            {errors["password"]?.type && "*"}
          </Label>
          <div className="relative flex items-center">
            <Input
              type={showPassword ? "text" : "password"}
              placeholder={t(
                "Students.StoreStudents.placeholders.password"
              )}
              id="password"
              {...register("password", {
                required: t("Students.StoreStudents.formErrors.passwordRequired"),
                minLength: {
                  value: 4,
                  message: t("Students.StoreStudents.formErrors.passwordLength"),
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
                icon={showPassword ? "heroicons:eye-slash" : "heroicons:eye"}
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
        {/* stage */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="stage_id"
            className={`${
              errors["stage_id"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("Students.StoreStudents.stageSelectKey")}{" "}
            {errors["stage_id"]?.type === "required" && "*"}
          </Label>
          <Controller
            rules={{ required: true }}
            control={control}
            name="stage_id"
            render={({ field: { onChange, value, ref } }) => (
              <Select
                inputRef={ref}
                isClearable={false}
                isSearchable={false}
                name="stage_id"
                options={options}
                className="react-select"
                classNamePrefix="select"
                onChange={(selectedOption) =>
                  handleStageChange(selectedOption, onChange)
                }
                value={options.find((option) => option.value === value) || null}
              />
            )}
          />
          {errors["stage_id"]?.type === "required" && (
            <Label htmlFor="stage_id" className="text-red-600 mt-2">
              {t("Students.StoreStudents.formErrors.stageRequired")}
            </Label>
          )}
        </div>
        {/* Grades  */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="grade_id"
            className={`${
              errors["grade_id"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("Students.StoreStudents.gradesSelectKey")}{" "}
            {errors["grade_id"]?.type === "required" && "*"}
          </Label>
          <Controller
            rules={{ required: true }}
            control={control}
            name="grade_id"
            render={({ field: { onChange, value, ref } }) => (
              <Select
                inputRef={ref}
                isClearable={false}
                isSearchable={false}
                name="grade_id"
                options={filteredGradesOptions}
                className="react-select"
                classNamePrefix="select"
                onChange={(val) => onChange(val)}
                value={value}
                isDisabled={loadingGrades || !stage} // Disable if loading or no stage selected
              />
            )}
          />
          {errors["grade_id"]?.type === "required" && (
            <Label htmlFor="grade_id" className="text-red-600 mt-2">
              {t("Students.StoreStudents.formErrors.gradesRequired")}
            </Label>
          )}
        </div>
        {/* speciality select based on grade_id */}
        {grade_id?.value === 11 || grade_id?.value === 12 ? (
          <div className="col-span-2 flex flex-col gap-2">
            <Label
              htmlFor="speciality"
              className={`${
                errors["speciality"]?.type === "required" && "text-red-600"
              }`}
            >
              {t("Students.StoreStudents.specialitySelectKey")}{" "}
              {errors["speciality"]?.type === "required" && "*"}
            </Label>
            <Controller
              rules={{ required: true }}
              control={control}
              name="speciality"
              render={({ field: { onChange, value, ref } }) => (
                <Select
                  inputRef={ref}
                  isClearable={false}
                  isSearchable={false}
                  name="speciality"
                  options={specialityOptions}
                  className="react-select"
                  classNamePrefix="select"
                  onChange={(val) => onChange(val)}
                  value={value}
                  isDisabled={loadingGrades}
                />
              )}
            />
            {errors["speciality"]?.type === "required" && (
              <Label htmlFor="speciality" className="text-red-600 mt-2">
                {t("Students.StoreStudents.formErrors.specialityRequired")}
              </Label>
            )}
          </div>
        ) : null}
        {/* Main Image */}
        {/* <div className="col-span-2  flex flex-col gap-2">
          <Label
            className={`${
              errors["image"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("Students.StoreStudents.image")}{" "}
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
        )} */}
        {/* Submit */}
        <div className="col-span-2">
          <Can permission={permissions.students.create}>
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
                t("Students.StoreStudents.title")
              )}
            </Button>
          </Can>
        </div>
      </div>
      <ToastContainer />
    </form>
  );
}
