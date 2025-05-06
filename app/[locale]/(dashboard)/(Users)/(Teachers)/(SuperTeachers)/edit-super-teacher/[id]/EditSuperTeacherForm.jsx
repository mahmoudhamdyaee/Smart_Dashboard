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
import { useSuperTeachersHook } from "../../hooks/useSuperTeachersHook";
import Select from "react-select";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Icon } from "@iconify/react";

export default function EditSuperTeacherForm() {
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

  const {
    EditData,
    loading,
    currentData,
    getCurrentData,
    uniqueCourseNames,
    gradesOptions,
    fetchGradesByCourse,
    loadingGrades,
    loadingCourses,
  } = useSuperTeachersHook();

  const [imagePreview, setImagePreview] = useState(null);
  const [loadingData, setLoadingData] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const img = watch("image");
  const locale = t("locale");
  const isRTL = locale === "ar";

  // Handle Image Preview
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

  // Fetch current teacher data
  useEffect(() => {
    setLoadingData(true);
    getCurrentData(id).finally(() => setLoadingData(false));
  }, [id]);

  // Reset form values with fetched data
  useEffect(() => {
    if (currentData) {
      reset({
        name: currentData?.name,
        email: currentData?.email,
        password: currentData?.password,
        phone: currentData?.phone,
        bio_en: currentData?.bio_en,
        bio_ar: currentData?.bio_ar,
        description_en: currentData?.description_en,
        description_ar: currentData?.description_ar,
        years_of_experience: currentData?.years_of_experience,
        video_profit_rate: currentData?.video_profit_rate,
        course_name: currentData?.courses?.[0]
          ? {
              value: currentData.courses[0].course_name,
              label: currentData.courses[0].course_name,
            }
          : null,
        grades:
          currentData?.courses?.[0]?.grades?.map((grade) => ({
            value: grade.id,
            label: grade.grade,
          })) || [],
        gender:
          currentData?.gender === "male"
            ? {
                value: "male",
                label: t("SuperTeachers.EditSuperTeachers.male"),
              }
            : {
                value: "female",
                label: t("SuperTeachers.EditSuperTeachers.female"),
              },
      });
      setImagePreview(currentData?.image);

      if (currentData?.courses?.[0]?.course_name) {
        fetchGradesByCourse(currentData.courses[0].course_name, t("locale"));
      }
    }
  }, [currentData, reset, uniqueCourseNames]);

  const onSubmit = (values) => {
    EditData(id, values, locale);
    console.log(values);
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
            {t("SuperTeachers.StoreSuperTeachers.name")}{" "}
            {errors["name"]?.type && "*"}
          </Label>
          <Input
            type="text"
            placeholder={t(
              "SuperTeachers.StoreSuperTeachers.placeholders.name"
            )}
            id="name"
            {...register("name", { required: true, minLength: 3 })}
          />
        </div>

        {/* Gender */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="gender"
            className={`${
              errors["gender"]?.gender === "required" && "text-red-600"
            }`}
          >
            {t("SuperTeachers.EditSuperTeachers.gender")}{" "}
            {errors["gender"]?.gender === "required" && "*"}
          </Label>
          <Controller
            rules={{ required: true }}
            control={control}
            name="gender"
            render={({ field: { onChange, value, ref } }) => (
              <Select
                inputRef={ref}
                isClearable={false}
                isSearchable={false}
                name="gender"
                options={[
                  {
                    value: "male",
                    label: t("SuperTeachers.EditSuperTeachers.male"),
                  },
                  {
                    value: "female",
                    label: t("SuperTeachers.EditSuperTeachers.female"),
                  },
                ]}
                className="react-select"
                classNamePrefix="select"
                onChange={(val) => {
                  onChange(val);
                  if (val?.value) {
                    fetchGradesByCourse(val.value, t("locale"));
                  }
                  reset((prevValues) => ({
                    ...prevValues,
                    grades: [],
                  }));
                }}
                value={value}
                isDisabled={loadingCourses}
              />
            )}
          />

          {errors["gender"]?.type === "required" && (
            <Label htmlFor="gender" className="text-red-600 mt-2">
              {t(
                "SuperTeachers.StoreSuperTeachers.formErrors.productIdRequired"
              )}
            </Label>
          )}
        </div>

        {/* Email */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="email"
            className={`${errors["email"]?.type && "text-red-600"}`}
          >
            {t("SuperTeachers.StoreSuperTeachers.email")}{" "}
            {errors["email"]?.type && "*"}
          </Label>
          <Input
            type="text"
            placeholder={t(
              "SuperTeachers.StoreSuperTeachers.placeholders.email"
            )}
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
            {t("SuperTeachers.StoreSuperTeachers.password")}{" "}
            {errors["password"]?.type && "*"}
          </Label>
          <div className="relative flex items-center">
            <Input
              type={showPassword ? "text" : "password"}
              placeholder={t(
                "SuperTeachers.StoreSuperTeachers.placeholders.password"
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
            {t("SuperTeachers.StoreSuperTeachers.phone")}{" "}
            {errors["phone"]?.type === "required" && "*"}
          </Label>
          <Input
            type="text"
            placeholder={t(
              "SuperTeachers.StoreSuperTeachers.placeholders.phone"
            )}
            id="phone"
            {...register("phone", {
              required: true,
              pattern: {
                value: /^[0-9]{8}$/,
                message: t(
                  "SuperTeachers.StoreSuperTeachers.formErrors.phoneLength"
                ),
              },
            })}
          />
          {errors["phone"]?.type === "required" && (
            <Label htmlFor="phone" className="text-red-600 mt-2">
              {t("SuperTeachers.StoreSuperTeachers.formErrors.phoneRequired")}
            </Label>
          )}
          {errors["phone"]?.type === "pattern" && (
            <Label htmlFor="phone" className="text-red-600 mt-2">
              {t("SuperTeachers.StoreSuperTeachers.formErrors.phoneLength")}
            </Label>
          )}
        </div>
        {/* bio */}
        <div className="col-span-2  flex flex-col gap-2">
          <Label htmlFor="bio_en">
            {t("SuperTeachers.StoreSuperTeachers.bioEn")}
          </Label>
          <Textarea
            placeholder={t(
              "SuperTeachers.StoreSuperTeachers.placeholders.bioEn"
            )}
            id="bio_en"
            rows="3"
            {...register("bio_en", { minLength: 3 })}
          />
          {errors["bio_en"]?.type === "minLength" && (
            <Label htmlFor="bio_en" className="text-red-600 mt-2">
              {t("SuperTeachers.StoreSuperTeachers.formErrors.descMinL")}
            </Label>
          )}
        </div>

        <div className="col-span-2  flex flex-col gap-2">
          <Label htmlFor="bio_ar">
            {t("SuperTeachers.StoreSuperTeachers.bioAr")}{" "}
          </Label>

          <Textarea
            placeholder={t(
              "SuperTeachers.StoreSuperTeachers.placeholders.bioAr"
            )}
            id="bio_ar"
            rows="3"
            {...register("bio_ar", { minLength: 3 })}
          />
          {errors["bio_ar"]?.type === "minLength" && (
            <Label htmlFor="bio_ar" className="text-red-600 mt-2">
              {t("SuperTeachers.StoreSuperTeachers.formErrors.descMinL")}
            </Label>
          )}
        </div>

        {/* Descriptions */}
        <div className="col-span-2  flex flex-col gap-2">
          <Label htmlFor="description_en">
            {t("SuperTeachers.StoreSuperTeachers.descEn")}{" "}
          </Label>
          <Textarea
            placeholder={t(
              "SuperTeachers.StoreSuperTeachers.placeholders.descEn"
            )}
            id="description_en"
            rows="3"
            {...register("description_en")}
          />
          {errors["description_en"]?.type === "minLength" && (
            <Label htmlFor="description_en" className="text-red-600 mt-2">
              {t("SuperTeachers.StoreSuperTeachers.formErrors.descMinL")}
            </Label>
          )}
        </div>
        <div className="col-span-2  flex flex-col gap-2">
          <Label htmlFor="description_ar">
            {t("SuperTeachers.StoreSuperTeachers.descAr")}{" "}
          </Label>

          <Textarea
            placeholder={t(
              "SuperTeachers.StoreSuperTeachers.placeholders.descAr"
            )}
            id="description_ar"
            rows="3"
            {...register("description_ar")}
          />
          {errors["description_ar"]?.type === "minLength" && (
            <Label htmlFor="description_ar" className="text-red-600 mt-2">
              {t("SuperTeachers.StoreSuperTeachers.formErrors.descMinL")}
            </Label>
          )}
        </div>

        {/* years_of_experience */}
        <div className="col-span-2  flex flex-col gap-2">
          <Label htmlFor="years_of_experience">
            {t("SuperTeachers.StoreSuperTeachers.yearsOfExp")}{" "}
          </Label>
          <Input
            type="number"
            placeholder={t(
              "SuperTeachers.StoreSuperTeachers.placeholders.yearsOfExp"
            )}
            id="years_of_experience"
            {...register("years_of_experience")}
          />
        </div>

        {/* video_profit_rate */}
        <div className="col-span-2  flex flex-col gap-2">
          <Label
            htmlFor="video_profit_rate"
            className={`${
              errors["video_profit_rate"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("SuperTeachers.StoreSuperTeachers.videoProfitRate")}{" "}
            {errors["video_profit_rate"]?.type === "required" && "*"}
          </Label>
          <Input
            type="number"
            step="0.01"
            min="0"
            placeholder={t(
              "SuperTeachers.StoreSuperTeachers.placeholders.videoProfitRate"
            )}
            id="video_profit_rate"
            {...register("video_profit_rate", { required: true })}
          />
        </div>

        {/* Course Select */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="course_name"
            className={`${
              errors["course_name"]?.course_name === "required" &&
              "text-red-600"
            }`}
          >
            {t("SuperTeachers.EditSuperTeachers.selectKey")}{" "}
            {errors["course_name"]?.course_name === "required" && "*"}
          </Label>
          <Controller
            rules={{ required: true }}
            control={control}
            name="course_name"
            render={({ field: { onChange, value, ref } }) => (
              <Select
                inputRef={ref}
                isClearable={false}
                isSearchable={false}
                name="course_name"
                options={uniqueCourseNames}
                className="react-select"
                classNamePrefix="select"
                onChange={(val) => {
                  onChange(val);
                  if (val?.value) {
                    fetchGradesByCourse(val.value, t("locale"));
                  }
                  reset((prevValues) => ({
                    ...prevValues,
                    grades: [],
                  }));
                }}
                value={value}
                isDisabled={loadingCourses}
              />
            )}
          />

          {errors["course_name"]?.type === "required" && (
            <Label htmlFor="course_name" className="text-red-600 mt-2">
              {t(
                "SuperTeachers.StoreSuperTeachers.formErrors.productIdRequired"
              )}
            </Label>
          )}
        </div>

        {/* Grades Multi-Select */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="grades"
            className={`${
              errors["grades"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("SuperTeachers.StoreSuperTeachers.gradesSelectGrades")}{" "}
            {errors["grades"]?.type === "required" && "*"}
          </Label>
          <Controller
            rules={{ required: true }}
            control={control}
            name="grades"
            render={({ field: { onChange, value, ref } }) => (
              <Select
                inputRef={ref}
                isMulti
                isClearable
                name="grades"
                options={gradesOptions}
                className="react-select"
                classNamePrefix="select"
                onChange={onChange}
                value={value}
                isDisabled={loadingGrades}
              />
            )}
          />
          {errors["grades"]?.type === "required" && (
            <Label htmlFor="grades" className="text-red-600 mt-2">
              {t("SuperTeachers.StoreSuperTeachers.formErrors.gradesRequired")}
            </Label>
          )}
        </div>

        {/* Image Upload */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label>{t("SuperTeachers.StoreSuperTeachers.image")}</Label>
          <Input type="file" {...register("image")} />
        </div>
        {imagePreview && (
          <div className="col-span-2 flex flex-col gap-2">
            <img
              src={imagePreview}
              alt="Current Image"
              className="rounded-md"
              width={100}
              height={100}
            />
          </div>
        )}

        {/* Submit */}
        <div className="col-span-2">
          <Button type="submit" className="min-w-[115px]">
            {loading ? (
              <CircularProgress value={50} loading size="xs" />
            ) : (
              t("SuperTeachers.EditSuperTeachers.title")
            )}
          </Button>
        </div>
      </div>
      <ToastContainer />
    </form>
  );
}
