"use client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Controller, useForm } from "react-hook-form";
import { CircularProgress } from "@/components/ui/progress";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useStoreBookHook } from "../hooks/useStoreBookHook";
import Select from "react-select";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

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
  } = useStoreBookHook();

  const [imagePreview, setImagePreview] = useState(null);
  const [selectedType, setSelectedType] = useState(null);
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

  const termOptions = [
    { value: 1, label: t("Books.options.termOne") },
    { value: 2, label: t("Books.options.termTwo") },
  ];

  const handleTypeChange = (selectedOption) => {
    setSelectedType(selectedOption);
    setValue("teacher_id", null);
    if (selectedOption) {
      fetchTeachers(selectedOption.value);
    }
  };

  const handleTermChange = (selectedOption) => {
    setSelectedTerm(selectedOption);
    setValue("term_id", selectedOption ? selectedOption.value : null);
  };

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
          <Can permission={permissions.books.create}>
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
          </Can>
        </div>
      </div>
      <ToastContainer />
    </form>
  );
}
