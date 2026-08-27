"use client";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useForm, Controller } from "react-hook-form";
import { CircularProgress } from "@/components/ui/progress";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useSuperTeachersHook } from "../../hooks/useSuperTeachersHook";
import Select from "react-select";
import { Icon } from "@iconify/react";
import { ToastContainer } from "react-toastify";
import { useParams } from "next/navigation";

export default function EditSuperTeacherForm() {
  const { id } = useParams();
  const {
    register,
    formState: { errors },
    handleSubmit,
    watch,
    control,
    setValue,
    reset,
  } = useForm();
  const t = useTranslations();
  const {
    EditData,
    loading,
    gradesOptions,
    coursesOptions,
    setCoursesOptions,
    fetchCoursesByGrade,
    loadingGrades,
    loadingCourses,
    getCurrentData,
    currentData,
  } = useSuperTeachersHook();
  const locale = t("locale");
  const isRTL = locale === "ar";

  // States
  const [imagePreview, setImagePreview] = useState(null);
  const [selectedGrade, setSelectedGrade] = useState(null);
  const [selectedType, setSelectedType] = useState(null);
  const [selectedCourses, setSelectedCourses] = useState([]);
  const [showPassword, setShowPassword] = useState(false);
  const [loadingData, setLoadingData] = useState(false);

  const typeOptions = [
    { value: "Scientific", label: locale === "ar" ? "علمي" : "Scientific" },
    { value: "Literary", label: locale === "ar" ? "أدبي" : "Literary" },
  ];

  const handleGradeChange = (gradeOption, onChange) => {
    onChange(gradeOption);
    setSelectedGrade(gradeOption);
    setSelectedType(null);
    setCoursesOptions([]);

    if (gradeOption?.value) {
      const gVal = String(gradeOption.value);
      if (gVal !== "11" && gVal !== "12") {
        fetchCoursesByGrade(gradeOption.value, locale, null);
      }
    }
  };

  const handleTypeChange = (typeOption) => {
    setSelectedType(typeOption);
    if (selectedGrade?.value && typeOption?.value) {
      fetchCoursesByGrade(selectedGrade.value, locale, typeOption.value);
    } else {
      setCoursesOptions([]);
    }
  };

  const handleAddCourse = (courseOption) => {
    if (!courseOption) return;
    if (!selectedCourses.some((c) => c.value === courseOption.value)) {
      const updated = [
        ...selectedCourses,
        {
          ...courseOption,
          gradeName: selectedGrade?.label,
          typeName: selectedType?.label,
        },
      ];
      setSelectedCourses(updated);
      setValue("course_ids", updated, { shouldValidate: true });
    }
  };

  const handleRemoveCourse = (courseId) => {
    const updated = selectedCourses.filter((c) => c.value !== courseId);
    setSelectedCourses(updated);
    setValue("course_ids", updated, { shouldValidate: true });
  };

  const img = watch("image");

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

  const genderOptions = [
    { value: "male", label: t("SuperTeachers.form.male") },
    { value: "female", label: t("SuperTeachers.form.female") },
  ];

  // Reset form values with fetched data
  useEffect(() => {
    if (currentData) {
      const firstCourse = currentData.courses?.[0];
      const grade = firstCourse?.grades?.[0];

      let gradeObj = null;
      if (grade?.id) {
        gradeObj = {
          value: grade.id,
          label: grade.grade,
        };
        setSelectedGrade(gradeObj);

        const courseType = firstCourse?.type;
        if ((grade.id == 11 || grade.id == 12) && courseType) {
          const matchedType = typeOptions.find(
            (t) => t.value.toLowerCase() === courseType.toLowerCase(),
          );
          if (matchedType) {
            setSelectedType(matchedType);
            fetchCoursesByGrade(grade.id, locale, matchedType.value);
          }
        } else if (grade.id != 11 && grade.id != 12) {
          fetchCoursesByGrade(grade.id, locale, null);
        }
      }

      const existingCourses =
        currentData.courses?.map((c, index) => ({
          value: currentData.course_ids?.[index] ?? c.id,
          label: c.course_name ?? c.name,
          gradeName: c.grades?.[0]?.grade,
        })) || [];

      setSelectedCourses(existingCourses);

      reset({
        name: currentData.name,
        email: currentData.email,
        password: currentData.password,
        phone: currentData.phone,
        bio_en: currentData.bio_en,
        bio_ar: currentData.bio_ar,
        description_en: currentData.description_en,
        description_ar: currentData.description_ar,
        years_of_experience: currentData.years_of_experience,
        video_profit_rate: currentData.video_profit_rate,
        grade_id: gradeObj,
        course_ids: existingCourses,
        gender:
          genderOptions.find((option) => option.value === currentData.gender) ||
          null,
      });

      if (currentData.image) {
        setImagePreview(currentData.image);
      }
    }
  }, [currentData, reset]);

  const onSubmit = (values) => {
    EditData(
      id,
      {
        ...values,
        course_ids: selectedCourses,
      },
      locale,
    );
  };

  const isHighSchool = selectedGrade?.value == 11 || selectedGrade?.value == 12;

  if (loadingData) {
    return (
      <div className="flex justify-center items-center min-h-[300px]">
        <CircularProgress
          value="50"
          color="primary"
          loading
          size="sm"
          className="w-10 h-10"
        />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="grid grid-cols-2 gap-6">
        {/* Name */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="name"
            className={`${
              errors["name"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("SuperTeachers.form.name")}{" "}
            {errors["name"]?.type === "required" && "*"}
          </Label>
          <Input
            type="text"
            placeholder={t("SuperTeachers.form.placeholders.name")}
            id="name"
            {...register("name", { required: true, minLength: 3 })}
          />
          {errors["name"]?.type === "required" && (
            <Label htmlFor="name" className="text-red-600 mt-2">
              {t("SuperTeachers.form.formErrors.nameRequired")}
            </Label>
          )}
          {errors["name"]?.type === "minLength" && (
            <Label htmlFor="name" className="text-red-600 mt-2">
              {t("SuperTeachers.form.formErrors.nameMinL")}
            </Label>
          )}
        </div>

        {/* Gender */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="gender"
            className={`${
              errors["gender"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("SuperTeachers.form.gender")}{" "}
            {errors["gender"]?.type === "required" && "*"}
          </Label>
          <Controller
            control={control}
            name="gender"
            rules={{ required: true }}
            render={({ field: { onChange, value, ref } }) => (
              <Select
                inputRef={ref}
                isClearable={false}
                isSearchable={false}
                name="gender"
                placeholder={t("SuperTeachers.form.gender")}
                options={genderOptions}
                className="react-select"
                classNamePrefix="select"
                onChange={onChange}
                value={value}
              />
            )}
          />
          {errors["gender"]?.type === "required" && (
            <Label htmlFor="gender" className="text-red-600 mt-2">
              {t("SuperTeachers.form.formErrors.genderRequired")}
            </Label>
          )}
        </div>

        {/* Email */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="email"
            className={`${
              errors["email"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("SuperTeachers.form.email")}
          </Label>
          <Input
            type="text"
            placeholder={t("SuperTeachers.form.placeholders.email")}
            id="email"
            {...register("email", { minLength: 3 })}
          />
          {errors["email"]?.type === "minLength" && (
            <Label htmlFor="email" className="text-red-600 mt-2">
              {t("SuperTeachers.form.formErrors.emailMinL")}
            </Label>
          )}
        </div>

        {/* Password */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="password"
            className={`${
              errors["password"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("SuperTeachers.form.password")}
          </Label>
          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              placeholder={t("SuperTeachers.form.placeholders.passwordEdit")}
              id="password"
              {...register("password", {
                minLength: 6,
              })}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className={`absolute top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 ${
                isRTL ? "left-3" : "right-3"
              }`}
            >
              <Icon
                icon={showPassword ? "heroicons:eye-slash" : "heroicons:eye"}
                className="w-5 h-5"
              />
            </button>
          </div>
          {errors["password"]?.type === "minLength" && (
            <Label htmlFor="password" className="text-red-600 mt-2">
              {t("SuperTeachers.form.formErrors.passwordMinL")}
            </Label>
          )}
        </div>

        {/* Phone */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="phone"
            className={`${
              errors["phone"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("SuperTeachers.form.phone")}{" "}
            {errors["phone"]?.type === "required" && "*"}
          </Label>
          <Input
            type="text"
            placeholder={t("SuperTeachers.form.placeholders.phone")}
            id="phone"
            {...register("phone", {
              required: true,
              minLength: 8,
              maxLength: 11,
            })}
          />
          {errors["phone"]?.type === "required" && (
            <Label htmlFor="phone" className="text-red-600 mt-2">
              {t("SuperTeachers.form.formErrors.phoneRequired")}
            </Label>
          )}
          {errors["phone"]?.type === "minLength" && (
            <Label htmlFor="phone" className="text-red-600 mt-2">
              {t("SuperTeachers.form.formErrors.phoneMinL")}
            </Label>
          )}
          {errors["phone"]?.type === "maxLength" && (
            <Label htmlFor="phone" className="text-red-600 mt-2">
              {t("SuperTeachers.form.formErrors.phoneMaxL")}
            </Label>
          )}
        </div>

        {/* Bio En */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="bio_en"
            className={`${
              errors["bio_en"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("SuperTeachers.form.bioEn")}{" "}
            {errors["bio_en"]?.type === "required" && "*"}
          </Label>
          <Textarea
            placeholder={t("SuperTeachers.form.placeholders.bioEn")}
            id="bio_en"
            rows="3"
            {...register("bio_en", { required: true, minLength: 3 })}
          />
          {errors["bio_en"]?.type === "required" && (
            <Label htmlFor="bio_en" className="text-red-600 mt-2">
              {t("SuperTeachers.form.formErrors.bioEnRequired")}
            </Label>
          )}
          {errors["bio_en"]?.type === "minLength" && (
            <Label htmlFor="bio_en" className="text-red-600 mt-2">
              {t("SuperTeachers.form.formErrors.bioEnMinL")}
            </Label>
          )}
        </div>

        {/* Bio Ar */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="bio_ar"
            className={`${
              errors["bio_ar"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("SuperTeachers.form.bioAr")}{" "}
            {errors["bio_ar"]?.type === "required" && "*"}
          </Label>
          <Textarea
            placeholder={t("SuperTeachers.form.placeholders.bioAr")}
            id="bio_ar"
            rows="3"
            {...register("bio_ar", { required: true, minLength: 3 })}
          />
          {errors["bio_ar"]?.type === "required" && (
            <Label htmlFor="bio_ar" className="text-red-600 mt-2">
              {t("SuperTeachers.form.formErrors.bioArRequired")}
            </Label>
          )}
          {errors["bio_ar"]?.type === "minLength" && (
            <Label htmlFor="bio_ar" className="text-red-600 mt-2">
              {t("SuperTeachers.form.formErrors.bioArMinL")}
            </Label>
          )}
        </div>

        {/* Description En */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="description_en"
            className={`${
              errors["description_en"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("SuperTeachers.form.descEn")}{" "}
            {errors["description_en"]?.type === "required" && "*"}
          </Label>
          <Textarea
            placeholder={t("SuperTeachers.form.placeholders.descEn")}
            id="description_en"
            rows="3"
            {...register("description_en", { required: true, minLength: 3 })}
          />
          {errors["description_en"]?.type === "required" && (
            <Label htmlFor="description_en" className="text-red-600 mt-2">
              {t("SuperTeachers.form.formErrors.descEnRequired")}
            </Label>
          )}
          {errors["description_en"]?.type === "minLength" && (
            <Label htmlFor="description_en" className="text-red-600 mt-2">
              {t("SuperTeachers.form.formErrors.descEnMinL")}
            </Label>
          )}
        </div>

        {/* Description Ar */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="description_ar"
            className={`${
              errors["description_ar"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("SuperTeachers.form.descAr")}{" "}
            {errors["description_ar"]?.type === "required" && "*"}
          </Label>
          <Textarea
            placeholder={t("SuperTeachers.form.placeholders.descAr")}
            id="description_ar"
            rows="3"
            {...register("description_ar", { required: true, minLength: 3 })}
          />
          {errors["description_ar"]?.type === "required" && (
            <Label htmlFor="description_ar" className="text-red-600 mt-2">
              {t("SuperTeachers.form.formErrors.descArRequired")}
            </Label>
          )}
          {errors["description_ar"]?.type === "minLength" && (
            <Label htmlFor="description_ar" className="text-red-600 mt-2">
              {t("SuperTeachers.form.formErrors.descArMinL")}
            </Label>
          )}
        </div>

        {/* Years of experience */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="years_of_experience"
            className={`${
              errors["years_of_experience"]?.type === "required" &&
              "text-red-600"
            }`}
          >
            {t("SuperTeachers.form.yearsOfExp")}{" "}
            {errors["years_of_experience"]?.type === "required" && "*"}
          </Label>
          <Input
            type="number"
            placeholder={t("SuperTeachers.form.placeholders.yearsOfExp")}
            id="years_of_experience"
            {...register("years_of_experience")}
          />
        </div>

        {/* Video profit rate */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="video_profit_rate"
            className={`${
              errors["video_profit_rate"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("SuperTeachers.form.videoProfitRate")}{" "}
            {errors["video_profit_rate"]?.type === "required" && "*"}
          </Label>
          <Input
            type="number"
            step="0.01"
            min="0"
            placeholder={t("SuperTeachers.form.placeholders.videoProfitRate")}
            id="video_profit_rate"
            {...register("video_profit_rate", { required: true })}
          />
          {errors["video_profit_rate"]?.type === "required" && (
            <Label htmlFor="video_profit_rate" className="text-red-600 mt-2">
              {t("SuperTeachers.form.formErrors.videoProfitRateRequired")}
            </Label>
          )}
        </div>

        {/* Grade select (Direct Grade Selection) */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="grade_id"
            className={`${
              errors["grade_id"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("SuperTeachers.form.grade")}{" "}
            {errors["grade_id"]?.type === "required" && "*"}
          </Label>
          <Controller
            control={control}
            name="grade_id"
            render={({ field: { onChange, value, ref } }) => (
              <Select
                inputRef={ref}
                isClearable={false}
                isSearchable={true}
                name="grade_id"
                placeholder={t("SuperTeachers.form.gradeSelectKey")}
                options={gradesOptions}
                className="react-select"
                classNamePrefix="select"
                onChange={(selectedOption) =>
                  handleGradeChange(selectedOption, onChange)
                }
                value={selectedGrade || null}
                isDisabled={loadingGrades}
              />
            )}
          />
        </div>

        {/* Type select (Only for Grades 11 and 12) */}
        {isHighSchool && (
          <div className="col-span-2 flex flex-col gap-2">
            <Label htmlFor="type">{t("SuperTeachers.form.type")}</Label>
            <Select
              isClearable={false}
              isSearchable={false}
              name="type"
              placeholder={t("SuperTeachers.form.typeSelect")}
              options={typeOptions}
              className="react-select"
              classNamePrefix="select"
              onChange={handleTypeChange}
              value={selectedType || null}
            />
          </div>
        )}

        {/* Courses select & Selected Badges */}
        {selectedGrade && (!isHighSchool || selectedType) && (
          <div className="col-span-2 flex flex-col gap-2">
            <Label htmlFor="course_ids">{t("SuperTeachers.form.course")}</Label>

            <Select
              isClearable={false}
              isSearchable={true}
              name="course_picker"
              placeholder={t("SuperTeachers.form.courseSelectKey")}
              options={coursesOptions.filter(
                (opt) => !selectedCourses.some((c) => c.value === opt.value),
              )}
              className="react-select"
              classNamePrefix="select"
              onChange={(opt) => handleAddCourse(opt)}
              value={null}
              isDisabled={loadingCourses}
            />
          </div>
        )}

        {/* Selected Courses Chips / Badges with 'X' */}
        {selectedCourses.length > 0 && (
          <div className="col-span-2 flex flex-col gap-2">
            <Label className="text-sm font-medium text-default-700">
              {`${t("SuperTeachers.form.selectedCourses")} (${selectedCourses.length})`}
            </Label>
            <div className="flex flex-wrap gap-2 p-3 bg-default-50 border border-default-200 rounded-lg">
              {selectedCourses.map((course) => (
                <div
                  key={course.value}
                  className="inline-flex items-center gap-2 bg-primary/10 text-primary border border-primary/20 px-3 py-1.5 rounded-full text-sm font-medium transition-all"
                >
                  <span>
                    {course.label}
                    {course.gradeName ? ` (${course.gradeName})` : ""}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveCourse(course.value)}
                    className="text-red-500 hover:text-red-700 hover:bg-red-100 rounded-full p-0.5 transition-colors focus:outline-none"
                    title="حذف"
                  >
                    <Icon
                      icon="heroicons:x-mark"
                      className="w-4 h-4 stroke-[2.5]"
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Main Image */}
        <div className="col-span-2 flex flex-col gap-2">
          {t("SuperTeachers.form.image")}{" "}
          <Input type="file" variant="flat" {...register("image")} />
        </div>
        {imagePreview && (
          <div className="col-span-2 flex flex-col gap-2">
            <img
              src={imagePreview}
              width={100}
              height={100}
              className="rounded-md"
              alt="Preview"
            />
          </div>
        )}

        {/* Submit */}
        <div className="col-span-2">
          <Button type="submit" className="min-w-[115px]" disabled={loading}>
            {loading ? (
              <CircularProgress
                value="50"
                color="dark"
                loading
                size="xs"
                className="w-8 h-8"
              />
            ) : (
              t("SuperTeachers.form.submitUpdate")
            )}
          </Button>
        </div>
      </div>
      <ToastContainer />
    </form>
  );
}
