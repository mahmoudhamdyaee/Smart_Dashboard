"use client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Controller, useForm } from "react-hook-form";
import { CircularProgress } from "@/components/ui/progress";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useBooksHook } from "../hooks/useBooksHook";
import Select from "react-select";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function StoreBookForm({ grade }) {
  const {
    register,
    formState: { errors },
    handleSubmit,
    control,
    setValue,
    watch,
  } = useForm();
  const t = useTranslations();
  const locale = t("locale");

  const {
    storeData,
    loading,
    teacherOptions,
    loadingTeachers,
    fetchTeachers,
    gradesOptions,
    loadingGrades,
    fetchGrades,
  } = useBooksHook();

  const [imagePreview, setImagePreview] = useState(null);
  const [selectedType, setSelectedType] = useState(null);
  const [selectedStage, setSelectedStage] = useState(null);
  const [selectedGrade, setSelectedGrade] = useState(null);
  const [selectedTerm, setSelectedTerm] = useState(null);

  const imageWatch = watch("image");

  useEffect(() => {
    if (imageWatch && imageWatch.length > 0) {
      const file = imageWatch[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      if (file) {
        reader.readAsDataURL(file);
      }
    }
  }, [imageWatch]);

  const typeOptions = [
    { value: "recorded_course", label: t("Books.options.superteacher") },
    { value: "book_teacher", label: t("Books.options.bookteacher") },
  ];

  const stageOptions = [
    { value: 1, label: t("Books.options.primarySchool") },
    { value: 2, label: t("Books.options.preparatorySchool") },
    { value: 3, label: t("Books.options.highSchool") },
  ];

  const termOptions = [
    { value: 1, label: t("Books.options.termOne") },
    { value: 2, label: t("Books.options.termTwo") },
  ];

  useEffect(() => {
    fetchGrades(locale);
  }, [locale]);

  // If grade prop is passed from URL, prefill grade and auto-detect stage
  useEffect(() => {
    if (grade) {
      const numGrade = Number(grade);
      setValue("grade_id", numGrade);
      let calculatedStage = 1;
      if (numGrade <= 5) calculatedStage = 1;
      else if (numGrade <= 9) calculatedStage = 2;
      else calculatedStage = 3;

      setValue("stage_id", calculatedStage);
      setSelectedStage(
        stageOptions.find((s) => s.value === calculatedStage) || null
      );
    }
  }, [grade]);

  // Match grade once gradesOptions load
  useEffect(() => {
    if (grade && gradesOptions.length > 0) {
      const foundGrade = gradesOptions.find((g) => g.value === Number(grade));
      if (foundGrade) {
        setSelectedGrade(foundGrade);
      }
    }
  }, [grade, gradesOptions]);

  const handleTypeChange = (selectedOption) => {
    setSelectedType(selectedOption);
    setValue("teacher_id", null);
    if (selectedOption) {
      fetchTeachers(selectedOption.value);
    }
  };

  const handleStageChange = (selectedOption) => {
    setSelectedStage(selectedOption);
    setValue("stage_id", selectedOption ? selectedOption.value : null);
    setValue("grade_id", null);
    setSelectedGrade(null);
  };

  const handleGradeSelectChange = (selectedOption) => {
    setSelectedGrade(selectedOption);
    setValue("grade_id", selectedOption ? selectedOption.value : null);
  };

  const handleTermChange = (selectedOption) => {
    setSelectedTerm(selectedOption);
    setValue("term_id", selectedOption ? selectedOption.value : null);
  };

  const filteredGradesOptions = selectedStage
    ? gradesOptions?.filter((g) => {
        if (selectedStage.value === 1) return g.value >= 1 && g.value <= 5;
        if (selectedStage.value === 2) return g.value >= 6 && g.value <= 9;
        if (selectedStage.value === 3) return g.value >= 10 && g.value <= 12;
        return true;
      })
    : gradesOptions;

  const onSubmit = (values) => {
    storeData(values, locale, grade);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="grid grid-cols- gap-6">
        {/* Name Arabic */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="name_ar"
            className={errors["name_ar"] ? "text-red-600" : ""}
          >
            {t("Books.StoreBooks.nameAr")}{" "}
            {errors["name_ar"]?.type === "required" && "*"}
          </Label>
          <Input
            type="text"
            placeholder={t("Books.StoreBooks.placeholders.nameAr")}
            id="name_ar"
            {...register("name_ar", { required: true, minLength: 3 })}
          />
          {errors["name_ar"] && (
            <Label htmlFor="name_ar" className="text-red-600 mt-2">
              {t("Books.StoreBooks.formErrors.nameMinL")}
            </Label>
          )}
        </div>

        {/* Name English */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="name_en"
            className={errors["name_en"] ? "text-red-600" : ""}
          >
            {t("Books.StoreBooks.nameEn")}{" "}
            {errors["name_en"]?.type === "required" && "*"}
          </Label>
          <Input
            type="text"
            placeholder={t("Books.StoreBooks.placeholders.nameEn")}
            id="name_en"
            {...register("name_en", { required: true, minLength: 3 })}
          />
          {errors["name_en"] && (
            <Label htmlFor="name_en" className="text-red-600 mt-2">
              {t("Books.StoreBooks.formErrors.nameMinL")}
            </Label>
          )}
        </div>

        {/* Stage */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="stage_id"
            className={errors.stage_id ? "text-red-600" : ""}
          >
            {t("Books.EditBooks.stageSelectKey")} {errors.stage_id && "*"}
          </Label>
          <Controller
            name="stage_id"
            control={control}
            rules={{ required: true }}
            render={({ field: { ref } }) => (
              <Select
                inputRef={ref}
                className="react-select"
                classNamePrefix="select"
                options={stageOptions}
                onChange={handleStageChange}
                value={selectedStage}
                placeholder={t("Books.EditBooks.stageSelectKey")}
              />
            )}
          />
        </div>

        {/* Grade */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="grade_id"
            className={errors.grade_id ? "text-red-600" : ""}
          >
            {t("Books.EditBooks.gradeSelectKey")} {errors.grade_id && "*"}
          </Label>
          <Controller
            name="grade_id"
            control={control}
            rules={{ required: true }}
            render={({ field: { ref } }) => (
              <Select
                inputRef={ref}
                className="react-select"
                classNamePrefix="select"
                options={filteredGradesOptions}
                onChange={handleGradeSelectChange}
                value={selectedGrade}
                isDisabled={loadingGrades}
                placeholder={t("Books.EditBooks.gradeSelectKey")}
              />
            )}
          />
        </div>

        {/* Term */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="term_id"
            className={errors.term_id ? "text-red-600" : ""}
          >
            {t("Books.EditBooks.termSelectKey")} {errors.term_id && "*"}
          </Label>
          <Controller
            name="term_id"
            control={control}
            rules={{ required: true }}
            render={({ field: { ref } }) => (
              <Select
                inputRef={ref}
                className="react-select"
                classNamePrefix="select"
                options={termOptions}
                onChange={handleTermChange}
                value={selectedTerm}
                placeholder={t("Books.EditBooks.termSelectKey")}
              />
            )}
          />
        </div>

        {/* Print Price */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="print_price"
            className={`${
              errors["print_price"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("Books.StoreBooks.printPrice")}{" "}
            {errors["print_price"]?.type === "required" && "*"}
          </Label>
          <Input
            type="number"
            step="0.01"
            min="0"
            placeholder={t("Books.StoreBooks.placeholders.printPrice")}
            id="print_price"
            {...register("print_price", { required: true, min: 0 })}
          />
          {errors["print_price"]?.type === "min" && (
            <Label htmlFor="print_price" className="text-red-600 mt-2">
              {t("Books.StoreBooks.formErrors.priceMin")}
            </Label>
          )}
        </div>

        {/* Price */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="price"
            className={`${
              errors["price"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("Books.StoreBooks.price")}{" "}
            {errors["price"]?.type === "required" && "*"}
          </Label>
          <Input
            type="number"
            step="0.01"
            min="0"
            placeholder={t("Books.StoreBooks.placeholders.price")}
            id="price"
            {...register("price", { required: true, min: 0 })}
          />
          {errors["price"]?.type === "min" && (
            <Label htmlFor="price" className="text-red-600 mt-2">
              {t("Books.StoreBooks.formErrors.priceMin")}
            </Label>
          )}
        </div>

        {/* Offer */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label htmlFor="offer">
            {t("Packages.table.offerPrice") || "العرض"}
          </Label>
          <Input
            type="number"
            step="0.01"
            min="0"
            placeholder={t("Packages.table.offerPrice") || "سعر العرض"}
            id="offer"
            {...register("offer")}
          />
        </div>

        {/* Teacher Type */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label htmlFor="type" className={errors.type ? "text-red-600" : ""}>
            {t("Books.StoreBooks.teacherSelectKey")}
          </Label>
          <Controller
            name="type"
            control={control}
            rules={{ required: false }}
            render={({ field: { ref } }) => (
              <Select
                className="react-select"
                classNamePrefix="select"
                ref={ref}
                options={typeOptions}
                onChange={handleTypeChange}
                value={selectedType}
                placeholder={t("Books.StoreBooks.teacherSelectKey")}
              />
            )}
          />
        </div>

        {/* Teacher */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="teacher_id"
            className={errors.teacher_id ? "text-red-600" : ""}
          >
            {t("Books.EditBooks.teacherSelectKey")}
          </Label>
          <Controller
            control={control}
            name="teacher_id"
            rules={{ required: false }}
            render={({ field: { onChange, value, ref } }) => (
              <Select
                inputRef={ref}
                options={teacherOptions}
                className="react-select"
                classNamePrefix="select"
                onChange={(selectedOption) =>
                  onChange(selectedOption ? selectedOption.value : null)
                }
                value={
                  teacherOptions.find((option) => option.value === value) ||
                  null
                }
                isDisabled={loadingTeachers}
                placeholder={t("Books.EditBooks.teacherSelectKey")}
              />
            )}
          />
        </div>

        {/* Teacher Profit */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label htmlFor="teacher_profit">
            {t("Books.StoreBooks.teacherearnings")}
          </Label>
          <Input
            type="number"
            step="0.01"
            min="0"
            placeholder={t("Books.StoreBooks.placeholders.teacherearnings")}
            id="teacher_profit"
            {...register("teacher_profit", { min: 0 })}
          />
        </div>

        {/* Image */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label htmlFor="image">{t("Books.StoreBooks.image")}</Label>
          {imagePreview && (
            <img
              src={imagePreview}
              alt="Book Preview"
              className="w-20 h-20 object-cover rounded-md border"
            />
          )}
          <Input
            type="file"
            id="image"
            accept="image/*"
            {...register("image")}
          />
        </div>

        {/* File Sample */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label htmlFor="file_sample">{t("Books.EditBooks.fileSample")}</Label>
          <Input
            type="file"
            id="file_sample"
            accept=".pdf,.doc,.docx"
            {...register("file_sample")}
          />
        </div>

        {/* Submit */}
        <div className="col-span-2">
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
              t("Books.StoreBooks.title")
            )}
          </Button>
        </div>
      </div>
      <ToastContainer />
    </form>
  );
}
