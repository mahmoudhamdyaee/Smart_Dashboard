"use client";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Controller, useForm } from "react-hook-form";
import { CircularProgress } from "@/components/ui/progress";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useEditBookHook } from "../../hooks/useEditBookHook";
import Select from "react-select";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { useRouter } from "next/navigation";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function EditBookForm({ grade }) {
  const {
    register,
    formState: { errors },
    handleSubmit,
    control,
    reset,
    watch,
  } = useForm();
  const t = useTranslations();
  const { bookId } = useParams();
  const {
    EditData,
    loading,
    currentData,
    getCurrentData,
    teacherOptions,
    loadingTeachers,
    fetchTeachers,
  } = useEditBookHook();

  const [filePreview, setFilePreview] = useState(null);
  const [selectedType, setSelectedType] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const imageWatch = watch("image");
  const locale = t("locale");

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

  // Fetch Current Book Data
  useEffect(() => {
    getCurrentData(bookId);
  }, [bookId]);

  // Reset Form with Current Data
  useEffect(() => {
    if (currentData) {
      const typeOption = typeOptions.find(
        (option) => option.value === currentData.teacher_type
      );
      setSelectedType(typeOption);
      reset({
        price: currentData?.price,
        print_price: currentData?.print_price,
        teacher_profit: currentData?.teacher_prfit ?? "00.00",
        teacher_id: currentData?.teacher_id,
      });

      setFilePreview(currentData.file_sample);
      if (currentData?.image) {
        setImagePreview(currentData.image);
      }

      if (currentData?.teacher_type) {
        fetchTeachers(currentData?.teacher_type);
      }
    }
  }, [currentData]);

  const onSubmit = (values) => {
    EditData(bookId, values, t("locale"), grade);
  };

  // Fetch teachers dynamically when the type changes

  const typeOptions = [
    { value: "recorded_course", label: t("Books.options.superteacher") },
    { value: "book_teacher", label: t("Books.options.bookteacher") },
  ];

  const handleTypeChange = (selectedOption) => {
    setSelectedType(selectedOption);
    reset((prevValues) => ({
      ...prevValues,
      teacher_id: null,
    }));
    if (selectedOption) {
      fetchTeachers(selectedOption.value);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="grid grid-cols- gap-6">
        {/*Print Price */}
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

        {/* Type */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label htmlFor="type" className={errors.type ? "text-red-600" : ""}>
            {t("Books.StoreBooks.teacherSelectKey")} {errors.type && "*"}
          </Label>
          <Controller
            name="type"
            control={control}
            rules={{ required: false }}
            render={({ field: { onChange, value, ref } }) => (
              <Select
                className="react-select"
                classNamePrefix="select"
                ref={ref}
                options={typeOptions}
                onChange={(selectedOption) => {
                  onChange(selectedOption);
                  handleTypeChange(selectedOption);
                }}
                value={selectedType}
              />
            )}
          />
        </div>

        {/* Teacher */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="teacher_id"
            className={`${
              errors["teacher_id"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("Books.EditBooks.teacherSelectKey")}{" "}
            {errors["teacher_id"]?.type === "required" && "*"}
          </Label>
          <Controller
            control={control}
            name="teacher_id"
            rules={{ required: true }}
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
              />
            )}
          />
        </div>

        {/* teacherearnings */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="teacher_profit"
            className={`${
              errors["teacher_profit"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("Books.StoreBooks.teacherearnings")}{" "}
            {errors["teacher_profit"]?.type === "required" && "*"}
          </Label>
          <Input
            type="number"
            step="0.01"
            min="0"
            placeholder={t("Books.StoreBooks.placeholders.teacherearnings")}
            id="teacher_profit"
            {...register("teacher_profit", { required: true, min: 0 })}
          />
          {errors["teacher_profit"]?.type === "min" && (
            <Label htmlFor="teacher_profit" className="text-red-600 mt-2">
              {t("Books.StoreBooks.formErrors.teacherearningsMin")}
            </Label>
          )}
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

        {/* filePreview */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label htmlFor="file_sample">{t("Books.EditBooks.fileSample")}</Label>
          {filePreview && (
            <a
              href={filePreview}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 underline"
            >
              {t("Books.EditBooks.viewfile")}
            </a>
          )}
          <Input type="file" id="file_sample" {...register("file_sample")} />
        </div>

        {/* Submit */}
        <div className="col-span-2">
          <Can permission={permissions.books.update}>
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
                t("Books.EditBooks.submit")
              )}
            </Button>
          </Can>
        </div>
      </div>
      <ToastContainer />
    </form>
  );
}
