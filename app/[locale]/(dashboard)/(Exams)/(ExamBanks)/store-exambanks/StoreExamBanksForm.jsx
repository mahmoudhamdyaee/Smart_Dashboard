"use client";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Controller, useForm } from "react-hook-form";
import { CircularProgress } from "@/components/ui/progress";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useExamBanksHook } from "../hooks/useExamBanksHook";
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
  } = useExamBanksHook();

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
              {t("ExamBanks.StoreExamBanks.courseSelectKey")}{" "}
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
                {t("ExamBanks.StoreExamBanks.formErrors.courseRequired")}
              </Label>
            )}
          </div>
        )}
        {/* Titles */}
        {/* <div className="col-span-2  flex flex-col gap-2">
          <Label
            htmlFor="title_en"
            className={`${
              errors["title_en"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("ExamBanks.StoreExamBanks.titleEn")}{" "}
            {errors["title_en"]?.type === "required" && "*"}
          </Label>
          <Input
            type="text"
            placeholder={t("ExamBanks.StoreExamBanks.placeholders.titleEn")}
            id="title_en"
            {...register("title_en", { required: true, minLength: 3 })}
          />
          {errors["title_en"]?.type === "minLength" && (
            <Label htmlFor="title_en" className="text-red-600 mt-2">
              {t("ExamBanks.StoreExamBanks.formErrors.titleMinL")}
            </Label>
          )}
        </div>
        <div className="col-span-2  flex flex-col gap-2">
          <Label
            htmlFor="title_ar"
            className={`${
              errors["title_ar"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("ExamBanks.StoreExamBanks.titleAr")}{" "}
            {errors["title_ar"]?.type === "required" && "*"}
          </Label>
          <Input
            type="text"
            placeholder={t("ExamBanks.StoreExamBanks.placeholders.titleAr")}
            id="title_ar"
            {...register("title_ar", { required: true, minLength: 3 })}
          />
          {errors["title_ar"]?.type === "minLength" && (
            <Label htmlFor="title_ar" className="text-red-600 mt-2">
              {t("ExamBanks.StoreExamBanks.formErrors.titleMinL")}
            </Label>
          )}
        </div> */}
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* Solved Bank*/}
        <div className="flex flex-col gap-2">
          <Label htmlFor="solved">{t("ExamBanks.table.solved")}</Label>
          <Input type="file" id="solved" {...register("solved")} />
        </div>

        {/* UnsolvedBank */}
        <div className="flex flex-col gap-2">
          <Label htmlFor="unsolved">{t("ExamBanks.table.unsolved")}</Label>
          <Input type="file" id="unsolved" {...register("unsolved")} />
        </div>

        {/* Solved Exams */}
        {/* <div className="flex flex-col gap-2">
          <Label htmlFor="solved_exams">
            {t("Exams.StoreExams.solved_exams")}
          </Label>
          <Input type="file" id="solved_exams" {...register("solved_exams")} />
        </div> */}

        {/* Unsolved Exams */}
        {/* <div className="flex flex-col gap-2">
          <Label htmlFor="unsolved_exams">
            {t("Exams.StoreExams.unsolved_exams")}
          </Label>

          <Input
            type="file"
            id="unsolved_exams"
            {...register("unsolved_exams")}
          />
        </div> */}

        {/* Final Review */}
        {/* <div className="flex flex-col gap-2">
          <Label htmlFor="final_review">
            {t("Exams.StoreExams.final_review")}
          </Label>

          <Input type="file" id="final_review" {...register("final_review")} />
        </div> */}

        {/* Main Image */}
        {/* <div className="col-span-2  flex flex-col gap-2">
          <Label
            className={`${
              errors["image"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("Exams.StoreExams.image")}{" "}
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
        <Can permission={permissions.examBanks.create}>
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
                t("Exams.StoreExams.update")
              )}
            </Button>
          </div>
        </Can>
      </div>
      <ToastContainer />
    </form>
  );
}
