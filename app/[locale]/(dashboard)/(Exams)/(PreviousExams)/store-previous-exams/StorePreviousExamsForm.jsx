"use client";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Controller, useForm } from "react-hook-form";
import { CircularProgress } from "@/components/ui/progress";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { usePreviousExamsHook } from "../hooks/usePreviousExamsHook";
import Select from "react-select";
import { ToastContainer } from "react-toastify";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function StoreExamForm() {
  const {
    register,
    formState: { errors },
    handleSubmit,
    control,
    reset,
    setValue,
    watch,
  } = useForm();
  const t = useTranslations();
  const {
    storeData,
    loading,
    gradesOptions,
    fetchCoursesByGrades,
    coursesOptions,
    loadingGrades,
    loadingCourses,
  } = usePreviousExamsHook();

  const locale = t("locale");

  const onSubmit = (values) => {
    storeData(values, locale);
    // console.log(values);
  };

  // Updated handleGradeChange function
  const handleGradeChange = (grade) => {
    setSelectedGrade(grade);
    if (grade) {
      fetchCoursesByGrades(grade.value);
    }
  };

  const [stage, setStage] = useState();
  const [selectedGrade, setSelectedGrade] = useState(null);
  // State to store image preview
  const [imagePreview, setImagePreview] = useState(null);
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

  const handleStageChange = (selectedOption, onChange) => {
    onChange(selectedOption ? selectedOption.value : null);
    setStage(selectedOption ? selectedOption.value : null);
    setValue("grade_id", null);
    setValue("course_id", null);
    setSelectedGrade(null);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="grid grid-cols-1 gap-6 mb-[20px]">
        {/* stage */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="stage_id"
            className={`${
              errors["stage_id"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("Students.EditStudents.stageSelectKey")}{" "}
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
              {t("Students.EditStudents.formErrors.offerTypeRequired")}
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
            {t("Students.EditStudents.gradesSelectKey")}{" "}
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
                onChange={(val) => {
                  onChange(val);
                  // console.log(val);
                  handleGradeChange(val);
                  reset((prevValues) => ({
                    ...prevValues,
                    course_id: null,
                  }));
                }}
                value={value}
                isDisabled={loadingGrades || !stage} // Disable if loading or no stage selected
              />
            )}
          />
          {errors["grade_id"]?.type === "required" && (
            <Label htmlFor="grade_id" className="text-red-600 mt-2">
              {t("Students.EditStudents.formErrors.gradesRequired")}
            </Label>
          )}
        </div>

        {/* Course Select */}
        {selectedGrade && (
          <div className="col-span-2 flex flex-col gap-2">
            <Label
              htmlFor="course_id"
              className={`${
                errors["course_id"]?.type === "required" && "text-red-600"
              }`}
            >
              {t("PreviousExams.StorePreviousExams.courseSelectKey")}{" "}
              {errors["course_id"]?.type === "required" && "*"}
            </Label>
            <Controller
              rules={{ required: true }}
              control={control}
              name="course_id"
              render={({ field: { onChange, value, ref } }) => (
                <Select
                  inputRef={ref}
                  name="course_id"
                  options={coursesOptions}
                  className="react-select"
                  classNamePrefix="select"
                  onChange={onChange}
                  value={value}
                  isDisabled={loadingCourses}
                />
              )}
            />
            {errors["course_id"]?.type === "required" && (
              <Label htmlFor="course_id" className="text-red-600 mt-2">
                {t(
                  "PreviousExams.StorePreviousExams.formErrors.courseRequired"
                )}
              </Label>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* Previous Exam pdf */}
        <div className="flex flex-col gap-2">
          <Label htmlFor="previous_solved">
            {t("PreviousExams.table.previous_solved")}
          </Label>
          <Input
            type="file"
            id="previous_solved"
            {...register("previous_solved")}
          />
        </div>

        {/* Unsolved Exams */}
        <div className="flex flex-col gap-2">
          <Label htmlFor="previous_unsolved">
            {t("PreviousExams.table.previous_unsolved")}
          </Label>

          <Input
            type="file"
            id="previous_unsolved"
            {...register("previous_unsolved")}
          />
        </div>

        {/* Submit */}
        <Can permission={permissions.previousExams.create}>
          <div>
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
                t("PreviousExams.StorePreviousExams.update")
              )}
            </Button>
          </div>
        </Can>
      </div>
      <ToastContainer />
    </form>
  );
}
