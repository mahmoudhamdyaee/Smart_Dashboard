"use client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useForm, Controller } from "react-hook-form";
import { CircularProgress } from "@/components/ui/progress";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useOnlineTeachersHook } from "../../hooks/useOnlineTeachersHook";
import Select from "react-select";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Icon } from "@iconify/react";
import BackendSearchSelect from "@/components/ui/backend-search-select";
import { useDebounce } from "@/hooks/useDebounce";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function EditOnlineTeacher() {
  const {
    register,
    formState: { errors },
    handleSubmit,
    reset,
    watch,
    control,
    setValue,
  } = useForm();
  const t = useTranslations();
  const { id } = useParams();

  const {
    EditData,
    loading,
    currentData,
    getCurrentData,
    gradesOptions,
    coursesOptions,
    loadingGrades,
    loadingCourses,
    getData: getTeachers,
    data: teachers,
    loading: loadingTeachers,
  } = useOnlineTeachersHook();

  const [imagePreview, setImagePreview] = useState(null);
  const [loadingData, setLoadingData] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [selectedCourses, setSelectedCourses] = useState([]);
  const [selectedGrades, setSelectedGrades] = useState([]);
  const [teacherSearch, setTeacherSearch] = useState("");
  const debouncedTeacherSearch = useDebounce(teacherSearch, 500);
  const [teacherNameMap, setTeacherNameMap] = useState({});
  const [isInitialLoaded, setIsInitialLoaded] = useState(false);

  const filteredTeachers = (teachers || []).filter(
    (item) => String(item.id) !== String(id),
  );

  useEffect(() => {
    if (!isInitialLoaded) return;
    if (selectedCourses.length > 0) {
      getTeachers(locale, debouncedTeacherSearch, 1, 100, null, null, selectedCourses);
    }
  }, [debouncedTeacherSearch, selectedCourses, isInitialLoaded]);

  // Track teacher names from currentData
  useEffect(() => {
    if (currentData) {
      const list =
        currentData.supervised_teachers || currentData.supervisedTeachers;
      if (Array.isArray(list)) {
        const map = {};
        list.forEach((t) => {
          if (typeof t === "object" && t.id) {
            map[String(t.id)] = t.name;
          }
        });
        setTeacherNameMap((prev) => ({ ...prev, ...map }));
      }
    }
  }, [currentData]);

  // Track teacher names from search results
  useEffect(() => {
    if (Array.isArray(teachers)) {
      const map = {};
      teachers.forEach((t) => {
        if (t.id && t.name) {
          map[String(t.id)] = t.name;
        }
      });
      setTeacherNameMap((prev) => ({ ...prev, ...map }));
    }
  }, [teachers]);

  const img = watch("image");
  const locale = t("locale");
  const isRTL = locale === "ar";

  const genderOptions = [
    { value: "male", label: t("SuperTeachers.form.male")},
    { value: "female", label: t("SuperTeachers.form.female")},
  ];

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
    setIsInitialLoaded(false);
    getCurrentData(id).finally(() => setLoadingData(false));
  }, [id]);

  // Reset form values with fetched data
  useEffect(() => {
    if (currentData) {
      /*
      // Old logic for flattening courses with course_ids (commented out)
      const existingCourses = [];
      let flatIndex = 0;

      if (currentData.courses && Array.isArray(currentData.courses)) {
        currentData.courses.forEach((c) => {
          if (c.grades && Array.isArray(c.grades) && c.grades.length > 0) {
            c.grades.forEach((g) => {
              const courseId =
                currentData.course_ids?.[flatIndex] ?? g.id;
              existingCourses.push({
                value: courseId,
                label: c.course_name,
                gradeId: g.id,
                gradeName: g.grade,
                salary: g.pivot?.salary ?? "",
                teacher_salary: g.pivot?.teacher_salary ?? "",
              });
              flatIndex++;
            });
          } else {
            const courseId =
              currentData.course_ids?.[flatIndex] ?? c.id;
            existingCourses.push({
              value: courseId,
              label: c.course_name,
              gradeId: c.grade_id ?? null,
              gradeName: c.grade ?? "",
              salary: c.pivot?.salary ?? "",
              teacher_salary: c.pivot?.teacher_salary ?? "",
            });
            flatIndex++;
          }
        });
      }

      setSelectedCourses(existingCourses);
      setValue("course_ids", existingCourses);
      */

      // Extract unique course names
      const loadedCourseNames = [];
      if (Array.isArray(currentData.courses)) {
        currentData.courses.forEach((c) => {
          const cName = c.course_name || c.name;
          if (cName && !loadedCourseNames.includes(cName)) {
            loadedCourseNames.push(cName);
          }
        });
      }
      if (Array.isArray(currentData.course_names)) {
        currentData.course_names.forEach((cName) => {
          if (cName && !loadedCourseNames.includes(cName)) {
            loadedCourseNames.push(cName);
          }
        });
      }
      setSelectedCourses(loadedCourseNames);
      setValue("course_names", loadedCourseNames);

      // Extract unique grades with pricing from courses.grades.pivot
      const gradeMap = new Map();
      if (Array.isArray(currentData.courses)) {
        currentData.courses.forEach((c) => {
          if (Array.isArray(c.grades)) {
            c.grades.forEach((g) => {
              if (g && g.id && !gradeMap.has(String(g.id))) {
                gradeMap.set(String(g.id), {
                  grade_id: g.id,
                  gradeName: g.grade || g.name || `الصف ${g.id}`,
                  salary: g.pivot?.salary ?? "",
                  teacher_salary: g.pivot?.teacher_salary ?? "",
                });
              }
            });
          }
        });
      }
      if (Array.isArray(currentData.grade_salary)) {
        currentData.grade_salary.forEach((gs) => {
          const gid = gs.grade_id ?? gs.id;
          if (gid && !gradeMap.has(String(gid))) {
            gradeMap.set(String(gid), {
              grade_id: gid,
              gradeName: gs.grade || gs.gradeName || `الصف ${gid}`,
              salary: gs.salary ?? "",
              teacher_salary: gs.teacher_salary ?? "",
            });
          }
        });
      }
      const loadedGrades = Array.from(gradeMap.values());
      setSelectedGrades(loadedGrades);
      setValue("grade_salary", loadedGrades);

      const initialSupervisedTeachers = Array.isArray(
        currentData?.supervised_teachers,
      )
        ? currentData.supervised_teachers.map((item) =>
            typeof item === "object" ? item.id : item,
          )
        : Array.isArray(currentData?.supervisedTeachers)
          ? currentData.supervisedTeachers.map((item) =>
              typeof item === "object" ? item.id : item,
            )
          : [];

      const matchedGender = currentData?.gender
        ? genderOptions.find(
            (opt) => opt.value.toLowerCase() === String(currentData.gender).toLowerCase(),
          ) || currentData.gender
        : null;

      reset({
        name: currentData?.name,
        email: currentData?.email,
        password: currentData?.password,
        years_of_experience: currentData?.years_of_experience,
        supervised_teachers: initialSupervisedTeachers,
        phone: currentData?.phone,
        gender: matchedGender,
        payment_link: currentData?.payment_link || "",
        payment_method: currentData?.payment_method || "",
      });

      if (currentData?.image) {
        setImagePreview(currentData.image);
      }

      setIsInitialLoaded(true);
    }
  }, [currentData, reset, locale, setValue]);

  const handleCourseChange = (selectedOptions) => {
    const names = selectedOptions ? selectedOptions.map((opt) => opt.value) : [];
    setSelectedCourses(names);
    setValue("course_names", names, { shouldValidate: true });
    if (names.length === 0) {
      setValue("supervised_teachers", []);
    }
  };

  const handleRemoveCourse = (courseName) => {
    const updated = selectedCourses.filter((c) => c !== courseName);
    setSelectedCourses(updated);
    setValue("course_names", updated, { shouldValidate: true });
    if (updated.length === 0) {
      setValue("supervised_teachers", []);
    }
  };

  const handleAddGrade = (gradeOption) => {
    if (!gradeOption) return;
    if (!selectedGrades.some((g) => String(g.grade_id) === String(gradeOption.value))) {
      const updated = [
        ...selectedGrades,
        {
          grade_id: gradeOption.value,
          gradeName: gradeOption.label,
          salary: "",
          teacher_salary: "",
        },
      ];
      setSelectedGrades(updated);
      setValue("grade_salary", updated, { shouldValidate: true });
    }
  };

  const handleRemoveGrade = (gradeId) => {
    const updated = selectedGrades.filter(
      (g) => String(g.grade_id) !== String(gradeId),
    );
    setSelectedGrades(updated);
    setValue("grade_salary", updated, { shouldValidate: true });
  };

  const handleGradeSalaryChange = (index, field, value) => {
    const updated = [...selectedGrades];
    updated[index][field] = value;
    setSelectedGrades(updated);
  };

  const onSubmit = (values) => {
    const finalValues = {
      ...values,
      course_names: selectedCourses,
      grade_salary: selectedGrades.map((g) => ({
        grade_id: g.grade_id,
        salary: g.salary,
        teacher_salary: g.teacher_salary,
      })),
    };
    EditData(id, finalValues, locale);
  };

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
        {/* name */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="name"
            className={`${
              errors["name"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("onlineTeacher.StoreSuperTeachers.name") ||
              t("SuperTeachers.StoreSuperTeachers.name")}{" "}
            {errors["name"]?.type === "required" && "*"}
          </Label>
          <Input
            type="text"
            placeholder={
              t("onlineTeacher.StoreSuperTeachers.placeholders.name") ||
              t("SuperTeachers.StoreSuperTeachers.placeholders.name")
            }
            id="name"
            {...register("name", { required: true, minLength: 3 })}
          />
          {errors["name"]?.type === "minLength" && (
            <Label htmlFor="name" className="text-red-600 mt-2">
              {t("onlineTeacher.StoreSuperTeachers.formErrors.titleMinL") ||
                t("SuperTeachers.StoreSuperTeachers.formErrors.titleMinL")}
            </Label>
          )}
        </div>

        {/* email */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label htmlFor="email">
            {t("onlineTeacher.StoreSuperTeachers.email") ||
              t("SuperTeachers.StoreSuperTeachers.email")}{" "}
          </Label>
          <Input
            type="text"
            placeholder={
              t("onlineTeacher.StoreSuperTeachers.placeholders.email") ||
              t("SuperTeachers.StoreSuperTeachers.placeholders.email")
            }
            id="email"
            {...register("email", { minLength: 3 })}
          />
          {errors["email"]?.type === "minLength" && (
            <Label htmlFor="email" className="text-red-600 mt-2">
              {t("onlineTeacher.StoreSuperTeachers.formErrors.titleMinL") ||
                t("SuperTeachers.StoreSuperTeachers.formErrors.titleMinL")}
            </Label>
          )}
        </div>

        {/* years of experience */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label htmlFor="years_of_experience">
            {t("onlineTeacher.StoreSuperTeachers.yearsOfExp")}{" "}
          </Label>
          <Input
            type="number"
            min="0"
            step="1"
            placeholder={t(
              "onlineTeacher.StoreSuperTeachers.placeholders.yearsOfExp",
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
            {t("onlineTeacher.StoreSuperTeachers.password") ||
              t("SuperTeachers.StoreSuperTeachers.password")}
          </Label>
          <div className="relative flex items-center">
            <Input
              type={showPassword ? "text" : "password"}
              placeholder={
                t("onlineTeacher.StoreSuperTeachers.placeholders.password") ||
                t("SuperTeachers.StoreSuperTeachers.placeholders.password")
              }
              id="password"
              {...register("password", {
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
                icon={showPassword ? "heroicons:eye-slash" : "heroicons:eye"}
                className="h-4 w-4 mx-2 text-default-500"
              />
            </button>
          </div>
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
            {t("onlineTeacher.StoreSuperTeachers.phone")}{" "}
            {errors["phone"]?.type === "required" && "*"}
          </Label>
          <Input
            type="text"
            placeholder={t(
              "onlineTeacher.StoreSuperTeachers.placeholders.phone",
            )}
            id="phone"
            {...register("phone", {
              required: true,
            })}
          />
          {errors["phone"]?.type === "required" && (
            <Label htmlFor="phone" className="text-red-600 mt-2">
              {t("onlineTeacher.StoreSuperTeachers.formErrors.phoneRequired")}
            </Label>
          )}
        </div>

        {/* gender */}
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

        {/* payment_link */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label htmlFor="payment_link">
            {t("onlineTeacher.paymentLink")}
          </Label>
          <Input
            type="text"
            placeholder={t("onlineTeacher.paymentLinkPlaceholder")}
            id="payment_link"
            {...register("payment_link")}
          />
        </div>

        {/* payment_method */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label htmlFor="payment_method">
            {t("onlineTeacher.paymentMethod")}
          </Label>
          <Input
            type="text"
            placeholder={t("onlineTeacher.paymentMethodPlaceholder")}
            id="payment_method"
            {...register("payment_method")}
          />
        </div>

        {/* Course select (First) */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label htmlFor="course_names">
            {t("SuperTeachers.form.course")}{" "}
            <span className="text-red-600">*</span>
          </Label>
          <Select
            isMulti
            isClearable={true}
            isSearchable={true}
            name="course_names"
            placeholder={t("SuperTeachers.form.courseSelectKey") || "اختر المواد"}
            options={coursesOptions}
            className="react-select"
            classNamePrefix="select"
            value={coursesOptions.filter((opt) =>
              selectedCourses.includes(opt.value),
            )}
            onChange={handleCourseChange}
            isDisabled={loadingCourses}
          />
        </div>

        {/* Grade select (Second) */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label htmlFor="grade_picker">
            {t("SuperTeachers.form.gradeSelectKey") || "الصفوف الدراسية"}{" "}
            <span className="text-red-600">*</span>
          </Label>
          {/* Quick grade selection buttons */}
          {gradesOptions.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {gradesOptions.map((g) => {
                const isSelected = selectedGrades.some(
                  (item) => String(item.grade_id) === String(g.value),
                );
                return (
                  <button
                    key={g.value}
                    type="button"
                    onClick={() => {
                      if (isSelected) {
                        handleRemoveGrade(g.value);
                      } else {
                        handleAddGrade(g);
                      }
                    }}
                    className={cn(
                      "px-3 py-1 rounded-lg text-xs font-medium border transition-all cursor-pointer",
                      isSelected
                        ? "bg-primary text-primary-foreground border-primary shadow-xs"
                        : "bg-background border-default-200 text-default-700 hover:bg-default-100 hover:border-default-300",
                    )}
                  >
                    {g.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Selected Grades with Pricing UI */}
        {selectedGrades.length > 0 && (
          <div className="col-span-2 flex flex-col gap-3">
            <Label className="text-sm font-medium text-default-700">
              {`${t("SuperTeachers.form.selectedCourses") || "الصفوف المحددة والأسعار"} (${selectedGrades.length})`}
            </Label>
            <div className="flex flex-col gap-3 p-1">
              {selectedGrades.map((grade, index) => (
                <div
                  key={grade.grade_id}
                  className="bg-background border border-default-200 rounded-md p-3 flex flex-col md:flex-row md:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2 min-w-[140px]">
                    <span className="font-medium text-sm text-default-800">
                      {grade.gradeName}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 flex-1 gap-3 max-w-md">
                    <div className="space-y-1">
                      <Label className="text-xs text-default-600">
                        {t(
                          "SuperTeachers.StoreSuperTeachers.placeholders.salary",
                        )}
                      </Label>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder={t(
                          "SuperTeachers.StoreSuperTeachers.placeholders.salary",
                        )}
                        value={grade.salary}
                        onChange={(e) =>
                          handleGradeSalaryChange(index, "salary", e.target.value)
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-default-600">
                        {t(
                          "SuperTeachers.StoreSuperTeachers.placeholders.teacher_salary",
                        )}
                      </Label>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder={t(
                          "SuperTeachers.StoreSuperTeachers.placeholders.teacher_salary",
                        )}
                        value={grade.teacher_salary}
                        onChange={(e) =>
                          handleGradeSalaryChange(
                            index,
                            "teacher_salary",
                            e.target.value,
                          )
                        }
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveGrade(grade.grade_id)}
                    className="self-end md:self-center text-destructive hover:bg-destructive/10 p-2 rounded-full transition-colors focus:outline-none cursor-pointer"
                    title="حذف"
                  >
                    <Icon icon="heroicons:trash" className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Supervised Teachers Select */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label htmlFor="supervised_teachers">
            {t("onlineTeacher.StoreSuperTeachers.supervisedTeachers") ||
              "المدرسين المشرف عليهم"}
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
                      selectedCourses.length === 0
                        ? locale === "ar"
                          ? "يرجى اختيار المواد أولاً"
                          : "Please select courses first"
                        : t(
                            "onlineTeacher.StoreSuperTeachers.placeholders.supervisedTeachers",
                          ) || "اختر المدرسين المشرف عليهم"
                    }
                    options={selectedCourses.length > 0 ? filteredTeachers : []}
                    loading={loadingTeachers}
                    disabled={selectedCourses.length === 0}
                    onSearchChange={(val) => setTeacherSearch(val)}
                    onValueChange={(val) => onChange(val)}
                    value={selectedIds}
                    isMulti={true}
                  />
                  {selectedIds.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {selectedIds.map((idVal) => {
                        const teacherName =
                          teacherNameMap[String(idVal)] ||
                          (teachers || []).find(
                            (item) => String(item.id) === String(idVal),
                          )?.name ||
                          String(idVal);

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
          <div className="col-span-2 flex flex-col gap-2">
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
          <Can permission={permissions.teachersOnline.update}>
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
                t("onlineTeacher.EditSuperTeachers.title")
              )}
            </Button>
          </Can>
        </div>
      </div>
      <ToastContainer />
    </form>
  );
}
