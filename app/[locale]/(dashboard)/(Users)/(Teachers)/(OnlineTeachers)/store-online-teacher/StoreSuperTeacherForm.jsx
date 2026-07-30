"use client";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useForm, Controller } from "react-hook-form";
import { CircularProgress } from "@/components/ui/progress";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useOnlineTeachersHook } from "../hooks/useOnlineTeachersHook";
import Select from "react-select";
import { Icon } from "@iconify/react";
import { ToastContainer } from "react-toastify";
import BackendSearchSelect from "@/components/ui/backend-search-select";
import { useDebounce } from "@/hooks/useDebounce";
import { Badge } from "@/components/ui/badge";

export default function StoreSuperTeacherForm() {
  const {
    register,
    formState: { errors },
    handleSubmit,
    watch,
    control,
    reset,
  } = useForm();
  const t = useTranslations();
  const {
    storeData,
    loading,
    uniqueCourseNames,
    gradesOptions,
    fetchGradesByCourse,
    loadingGrades,
    loadingCourses,
    getData: getTeachers,
    data: teachers,
    loading: loadingTeachers,
  } = useOnlineTeachersHook();
  const locale = t("locale");
  const isRTL = locale === "ar";

  // State to store image preview
  const [imagePreview, setImagePreview] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [gradeSalaryData, setGradeSalaryData] = useState([]);
  const [teacherSearch, setTeacherSearch] = useState("");
  const debouncedTeacherSearch = useDebounce(teacherSearch, 500);

  useEffect(() => {
    getTeachers(locale, debouncedTeacherSearch, 1,100);
  }, [debouncedTeacherSearch]);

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

  // Function to sync grade_salary with selected grades
  const syncGradeSalary = (selectedGrades, currentGradeSalary = []) => {
    if (!selectedGrades || selectedGrades.length === 0) {
      setGradeSalaryData([]);
      return;
    }

    // Create a map of existing salary and teacher_salary data by grade_id
    const existingSalaryMap = {};
    const existingTeacherSalaryMap = {};
    currentGradeSalary.forEach(item => {
      if (item.grade_id) {
        existingSalaryMap[item.grade_id] = item.salary || '';
        existingTeacherSalaryMap[item.grade_id] = item.teacher_salary || '';
      }
    });

    // Create new grade_salary array based on selected grades
    const newGradeSalary = selectedGrades.map(grade => ({
      grade_id: grade.value,
      salary: existingSalaryMap[grade.value] || '',
      teacher_salary: existingTeacherSalaryMap[grade.value] || ''
    }));

    setGradeSalaryData(newGradeSalary);
  };

  // Watch for changes in grades and sync grade_salary
  const watchedGrades = watch("grades");
  useEffect(() => {
    if (watchedGrades) {
      syncGradeSalary(watchedGrades, gradeSalaryData);
    }
  }, [watchedGrades]);

  const onSubmit = (values) => {
    // Ensure grade_salary is properly formatted with only selected grades
    const finalValues = {
      ...values,
      grade_salary: gradeSalaryData
    };
    storeData(finalValues, locale);
  };

  // Updated handleCourseChange function
  // const handleCourseChange = (course) => {
  //   setSelectedCourse(course);
  //   if (course) {
  //     fetchGradesByCourse(course.value, locale);
  //   }
  // };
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
            {t("SuperTeachers.StoreSuperTeachers.name")}{" "}
            {errors["name"]?.type === "required" && "*"}
          </Label>
          <Input
            type="text"
            placeholder={t(
              "SuperTeachers.StoreSuperTeachers.placeholders.name"
            )}
            id="name"
            {...register("name", { required: true, minLength: 3 })}
          />
          {errors["name"]?.type === "minLength" && (
            <Label htmlFor="name" className="text-red-600 mt-2">
              {t("SuperTeachers.StoreSuperTeachers.formErrors.titleMinL")}
            </Label>
          )}
        </div>
        {/* email */}
        <div className="col-span-2  flex flex-col gap-2">
          <Label htmlFor="email">
            {t("SuperTeachers.StoreSuperTeachers.email")}{" "}
          </Label>
          <Input
            type="text"
            placeholder={t(
              "SuperTeachers.StoreSuperTeachers.placeholders.email"
            )}
            id="email"
            {...register("email", { minLength: 3 })}
          />
          {errors["email"]?.type === "minLength" && (
            <Label htmlFor="email" className="text-red-600 mt-2">
              {t("SuperTeachers.StoreSuperTeachers.formErrors.titleMinL")}
            </Label>
          )}
        </div>
        {/* years of experience */}
        <div className="col-span-2  flex flex-col gap-2">
          <Label htmlFor="years_of_experience">
            {t("onlineTeacher.StoreSuperTeachers.yearsOfExp")}{" "}
          </Label>
          <Input
            type="number"
            min="0"
            step="1"
            placeholder={t(
              "onlineTeacher.StoreSuperTeachers.placeholders.yearsOfExp"
            )}
            id="years_of_experience"
            {...register("years_of_experience")}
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
            })}
          />
          {errors["phone"]?.type === "required" && (
            <Label htmlFor="phone" className="text-red-600 mt-2">
              {t("SuperTeachers.StoreSuperTeachers.formErrors.phoneRequired")}
            </Label>
          )}
        </div>

        {/* Course select */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="course_name"
            className={`${
              errors["course_name"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("SuperTeachers.StoreSuperTeachers.courseSelectKey")}{" "}
            {errors["course_name"]?.type === "required" && "*"}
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
                  setSelectedCourse(val);
                  if (val?.value) {
                    fetchGradesByCourse(val.value, locale);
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
        {selectedCourse && (
          <div className="col-span-2 flex flex-col gap-2">
            <Label
              htmlFor="grades"
              className={`${
                errors["grades"]?.type === "required" && "text-red-600"
              }`}
            >
              {t("onlineTeacher.StoreSuperTeachers.gradesSelectGrades")}{" "}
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
                  onChange={(selectedGrades) => {
                    onChange(selectedGrades);
                    syncGradeSalary(selectedGrades, gradeSalaryData);
                  }}
                  value={value}
                  isDisabled={loadingGrades}
                />
              )}
            />
            {errors["grades"]?.type === "required" && (
              <Label htmlFor="grades" className="text-red-600 mt-2">
                {t(
                  "onlineTeacher.StoreSuperTeachers.formErrors.gradesRequired"
                )}
              </Label>
            )}
          </div>
        )}

        {/* Grade Salary per Grade */}
        {gradeSalaryData?.length > 0 && (
          <div className="col-span-2 flex flex-col gap-2">
            {/* <Label>
              {t("SuperTeachers.StoreSuperTeachers.salaryPerGrade")}
            </Label> */}
            {gradeSalaryData.map((gradeSalary, index) => {
              const grade = watchedGrades?.find(g => g.value === gradeSalary.grade_id);
              return (
                <div key={gradeSalary.grade_id} className="flex items-center gap-4 mb-2">
                  <span className="w-[80px] flex-1">{grade?.label || 'Unknown'}</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 w-full gap-4">
                  <Input
                    type="number"
                    step="0.01"
                    placeholder={t(
                      "SuperTeachers.StoreSuperTeachers.placeholders.salary"
                    )}
                    value={gradeSalary.salary}
                    onChange={(e) => {
                      const newGradeSalaryData = [...gradeSalaryData];
                      newGradeSalaryData[index].salary = e.target.value;
                      setGradeSalaryData(newGradeSalaryData);
                    }}
                  />
                  <Input
                    type="number"
                    step="0.01"
                    placeholder={t(
                      "SuperTeachers.StoreSuperTeachers.placeholders.teacher_salary"
                    )}
                    value={gradeSalary.teacher_salary || ""}
                    onChange={(e) => {
                      const newGradeSalaryData = [...gradeSalaryData];
                      newGradeSalaryData[index].teacher_salary = e.target.value;
                      setGradeSalaryData(newGradeSalaryData);
                    }}
                  />
                    </div>
                  <input
                    type="hidden"
                    value={gradeSalary.grade_id}
                    {...register(`grade_salary.${index}.grade_id`)}
                  />
                </div>
              );
            })}
          </div>
        )}

        {/* Supervised Teachers Select */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label htmlFor="supervised_teachers">
            {t("onlineTeacher.StoreSuperTeachers.supervisedTeachers") || "المدرسين المشرف عليهم"}
          </Label>
          <Controller
            control={control}
            name="supervised_teachers"
            defaultValue={[]}
            render={({ field: { onChange, value } }) => {
              const selectedIds = Array.isArray(value) ? value : [];
              return (
                <div className="flex flex-col gap-2">
                  <BackendSearchSelect
                    placeholder={
                      t("onlineTeacher.StoreSuperTeachers.placeholders.supervisedTeachers") ||
                      "اختر المدرسين المشرف عليهم"
                    }
                    searchPlaceholder={
                      t("onlineTeacher.searchPlaceholder") || "ابحث عن اسم المعلم الأونلاين"
                    }
                    options={teachers || []}
                    loading={loadingTeachers}
                    onSearchChange={(val) => setTeacherSearch(val)}
                    onValueChange={(val) => onChange(val)}
                    value={selectedIds}
                    isMulti={true}
                  />
                  {selectedIds.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {selectedIds.map((idVal) => {
                        const teacherObj = (teachers || []).find(
                          (t) => String(t.id) === String(idVal),
                        );
                        const teacherName = teacherObj?.name || String(idVal);

                        return (
                          <Badge
                            key={idVal}
                            variant="soft"
                            color="primary"
                            className="flex items-center gap-1.5 px-2.5 py-1 text-xs bg-primary/10 text-primary border border-primary/20 rounded-md font-medium"
                          >
                            <span>{teacherName}</span>
                            <Icon
                              icon="lucide:x"
                              className="h-3.5 w-3.5 cursor-pointer opacity-70 hover:opacity-100 hover:text-destructive transition-opacity"
                              onClick={() => {
                                const updated = selectedIds.filter(
                                  (item) => String(item) !== String(idVal),
                                );
                                onChange(updated);
                              }}
                            />
                          </Badge>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }}
          />
        </div>

        {/* Main Image */}
        <div className="col-span-2  flex flex-col gap-2">
          {t("onlineTeacher.StoreSuperTeachers.image")}{" "}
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
              t("onlineTeacher.StoreSuperTeachers.title")
            )}
          </Button>
        </div>
      </div>
      <ToastContainer />
    </form>
  );
}
