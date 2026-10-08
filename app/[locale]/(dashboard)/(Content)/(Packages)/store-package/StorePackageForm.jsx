"use client";
import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { useTranslations } from "next-intl";
import { usePackagesHook } from "../hooks/usePackagesHook";
import Select from "react-select";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CircularProgress } from "@/components/ui/progress";
import { ToastContainer } from "react-toastify";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function StorePackageForm() {
  const t = useTranslations();

  const {
    register,
    formState: { errors },
    handleSubmit,
    watch,
    control,
    setValue,
  } = useForm();

  const {
    storeData,
    loading,
    booksOptions,
    gradesOptions,
    fetchCoursesByGrades,
    coursesOptions,
    fetchBooksByGrades,
    loadingGrades,
    loadingBooks,
    loadingCourses,
  } = usePackagesHook();

  const [isActive, setIsActive] = useState(0);
  const [expiryDate, setExpiryDate] = useState(null);
  const [stage, setStage] = useState(null);
  const [selectedGrade, setSelectedGrade] = useState(null);

  const watchedType = watch("type");

  const StageOptions = [
    { value: 1, label: t("Packages.options.primarySchool") },
    { value: 2, label: t("Packages.options.preparatorySchool") },
    { value: 3, label: t("Packages.options.highSchool") },
  ];

  const typeOptions = [
    { value: "Course", label: t("Packages.options.coursePackage") },
    { value: "Book", label: t("Packages.options.booksPackage") },
    { value: "Diamond", label: t("Packages.options.diamondPackage") },
  ];

  // When grade changes, fetch relevant courses & books
  const handleGradeChange = (grade) => {
    setSelectedGrade(grade);
    if (grade) {
      fetchCoursesByGrades(grade.value);
      fetchBooksByGrades(grade.value);
    }
  };

  // Clear fields depending on "type"
  useEffect(() => {
    if (watchedType === "Course") {
      setValue("books", []);
    } else if (watchedType === "Book") {
      setValue("courses", []);
    } else if (watchedType === "Diamond") {
      setValue("courses", []);
      setValue("books", []);
    } else {
      setValue("courses", []);
      setValue("books", []);
    }
  }, [watchedType, setValue]);

  const onSubmit = (values) => {
    const formattedValues = {
      ...values,
      is_active: isActive,
      expiry_day: values.expiry_day
        ? new Date(values.expiry_day.getTime() + 120 * 60 * 1000)
            .toISOString()
            .split("T")[0]
        : null,
    };
    storeData(formattedValues);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="grid grid-cols- gap-6">
        {/* Names (EN) */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="name_en"
            className={
              errors.name_en?.type === "required" ? "text-red-600" : ""
            }
          >
            {t("Packages.StorePackages.titleEn")}{" "}
            {errors.name_en?.type === "required" && "*"}
          </Label>
          <Input
            type="text"
            id="name_en"
            placeholder={t("Packages.StorePackages.placeholders.titleEn")}
            {...register("name_en", { required: true, minLength: 3 })}
          />
          {errors.name_en?.type === "minLength" && (
            <Label htmlFor="name_en" className="text-red-600 mt-2">
              {t("Packages.StorePackages.formErrors.titleMinL")}
            </Label>
          )}
        </div>

        {/* Names (AR) */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="name_ar"
            className={
              errors.name_ar?.type === "required" ? "text-red-600" : ""
            }
          >
            {t("Packages.StorePackages.titleAr")}{" "}
            {errors.name_ar?.type === "required" && "*"}
          </Label>
          <Input
            type="text"
            id="name_ar"
            placeholder={t("Packages.StorePackages.placeholders.titleAr")}
            {...register("name_ar", { required: true, minLength: 3 })}
          />
          {errors.name_ar?.type === "minLength" && (
            <Label htmlFor="name_ar" className="text-red-600 mt-2">
              {t("Packages.StorePackages.formErrors.titleMinL")}
            </Label>
          )}
        </div>

        {/* Descriptions (EN) */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="description_en"
            className={
              errors.description_en?.type === "required" ? "text-red-600" : ""
            }
          >
            {t("Packages.StorePackages.descEn")}{" "}
            {errors.description_en?.type === "required" && "*"}
          </Label>
          <Textarea
            id="description_en"
            rows={3}
            placeholder={t("Packages.StorePackages.placeholders.descEn")}
            {...register("description_en", { required: true, minLength: 3 })}
          />
          {errors.description_en?.type === "minLength" && (
            <Label htmlFor="description_en" className="text-red-600 mt-2">
              {t("Packages.StorePackages.formErrors.descMinL")}
            </Label>
          )}
        </div>

        {/* Descriptions (AR) */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="description_ar"
            className={
              errors.description_ar?.type === "required" ? "text-red-600" : ""
            }
          >
            {t("Packages.StorePackages.descAr")}{" "}
            {errors.description_ar?.type === "required" && "*"}
          </Label>
          <Textarea
            id="description_ar"
            rows={3}
            placeholder={t("Packages.StorePackages.placeholders.descAr")}
            {...register("description_ar", { required: true, minLength: 3 })}
          />
          {errors.description_ar?.type === "minLength" && (
            <Label htmlFor="description_ar" className="text-red-600 mt-2">
              {t("Packages.StorePackages.formErrors.descMinL")}
            </Label>
          )}
        </div>

        {/* Price */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="price"
            className={errors.price?.type === "required" ? "text-red-600" : ""}
          >
            {t("Packages.StorePackages.price")}{" "}
            {errors.price?.type === "required" && "*"}
          </Label>
          <Input
            type="number"
            step="0.01"
            min="0"
            id="price"
            placeholder={t("Packages.StorePackages.placeholders.price")}
            {...register("price", { required: true, min: 0 })}
          />
          {errors.price?.type === "min" && (
            <Label htmlFor="price" className="text-red-600 mt-2">
              {t("Packages.StorePackages.formErrors.priceMin")}
            </Label>
          )}
        </div>

        {/* Offer Price */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="offer_price"
            className={
              errors.offer_price?.type === "required" ? "text-red-600" : ""
            }
          >
            {t("Packages.StorePackages.offer_price")}{" "}
            {errors.offer_price?.type === "required" && "*"}
          </Label>
          <Input
            type="number"
            step="0.01"
            min="0"
            id="offer_price"
            placeholder={t("Packages.StorePackages.placeholders.offer_price")}
            {...register("offer_price", { required: true, min: 0 })}
          />
          {errors.offer_price?.type === "min" && (
            <Label htmlFor="offer_price" className="text-red-600 mt-2">
              {t("Packages.StorePackages.formErrors.priceMin")}
            </Label>
          )}
        </div>

        {/* Stage */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="stage_id"
            className={
              errors.stage_id?.type === "required" ? "text-red-600" : ""
            }
          >
            {t("Packages.StorePackages.stageSelectKey")}{" "}
            {errors.stage_id?.type === "required" && "*"}
          </Label>
          <Controller
            name="stage_id"
            control={control}
            rules={{ required: true }}
            render={({ field: { onChange, value, ref } }) => (
              <Select
                inputRef={ref}
                isClearable={false}
                isSearchable={false}
                name="stage_id"
                className="react-select"
                classNamePrefix="select"
                options={StageOptions}
                onChange={(selectedOption) => {
                  onChange(selectedOption ? selectedOption.value : null);
                  setStage(selectedOption ? selectedOption.value : null);
                }}
                value={
                  StageOptions.find((option) => option.value === value) || null
                }
              />
            )}
          />
          {errors.stage_id?.type === "required" && (
            <Label htmlFor="stage_id" className="text-red-600 mt-2">
              {t("Packages.StorePackages.formErrors.stageTypeRequired")}
            </Label>
          )}
        </div>

        {/* Package Type */}
        {/* <div className="col-span-2 flex flex-col gap-2">
          <Label htmlFor="type">
            {t("Packages.StorePackages.packageSelectKey")}
          </Label>
          <Controller
            name="type"
            control={control}
            rules={{ required: true }}
            render={({ field: { onChange, value, ref } }) => (
              <Select
                inputRef={ref}
                isClearable={false}
                isSearchable={false}
                name="type"
                className="react-select"
                classNamePrefix="select"
                options={typeOptions}
                onChange={(selectedOption) => {
                  onChange(selectedOption ? selectedOption.value : null);
                }}
                value={
                  typeOptions.find((option) => option.value === value) || null
                }
              />
            )}
          />
          {errors.type?.type === "required" && (
            <Label htmlFor="type" className="text-red-600 mt-2">
              {t("Packages.StorePackages.formErrors.typeRequired")}
            </Label>
          )}
        </div> */}

        {/* Grade Select */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label htmlFor="grade_id">
            {t("Packages.StorePackages.gradeSelectKey")}
          </Label>
          <Controller
            name="grade_id"
            control={control}
            rules={{ required: true }}
            render={({ field: { onChange, value, ref } }) => (
              <Select
                inputRef={ref}
                name="grade_id"
                className="react-select"
                classNamePrefix="select"
                options={gradesOptions}
                onChange={(val) => {
                  onChange(val);
                  handleGradeChange(val);
                }}
                value={value}
                isDisabled={loadingGrades}
              />
            )}
          />
          {errors.grade_id?.type === "required" && (
            <Label htmlFor="grade_id" className="text-red-600 mt-2">
              {t("Packages.StorePackages.formErrors.gradeIdRequired")}
            </Label>
          )}
        </div>

        {/* Display Course or Book Select Based on Type */}
        {selectedGrade && watchedType && (
          <>
            {/* Course */}
            {watchedType === "Course" && (
              <div className="col-span-2 flex flex-col gap-2">
                <Label htmlFor="courses">
                  {t("Packages.StorePackages.courseSelectKey")}
                </Label>
                <Controller
                  name="courses"
                  control={control}
                  render={({ field: { onChange, value, ref } }) => (
                    <Select
                      inputRef={ref}
                      isMulti
                      name="courses"
                      className="react-select"
                      classNamePrefix="select"
                      options={coursesOptions}
                      onChange={(selectedOptions) => {
                        const courseIds = selectedOptions.map(
                          (option) => option.value
                        );
                        onChange(courseIds);
                      }}
                      value={coursesOptions?.filter((option) =>
                        value?.includes(option.value)
                      )}
                      isDisabled={loadingCourses}
                      placeholder={t(
                        "Packages.StorePackages.placeholders.selectCoursesPlaceholder"
                      )}
                    />
                  )}
                />
              </div>
            )}

            {/* Book */}
            {watchedType === "Book" && (
              <div className="col-span-2 flex flex-col gap-2">
                <Label htmlFor="books">
                  {t("Packages.StorePackages.selectBooks")}
                </Label>
                <Controller
                  name="books"
                  control={control}
                  render={({ field: { onChange, value, ref } }) => (
                    <Select
                      ref={ref}
                      isMulti
                      options={booksOptions}
                      className="react-select"
                      classNamePrefix="select"
                      onChange={(selectedOptions) => {
                        const bookIds = selectedOptions.map(
                          (option) => option.value
                        );
                        onChange(bookIds);
                      }}
                      value={booksOptions?.filter((option) =>
                        value?.includes(option.value)
                      )}
                      isDisabled={loadingBooks}
                      placeholder={t(
                        "Packages.StorePackages.placeholders.selectBooksPlaceholder"
                      )}
                    />
                  )}
                />
              </div>
            )}

            {/* Diamond */}
            {watchedType === "Diamond" && (
              <>
                <div className="col-span-2 flex flex-col gap-2">
                  <Label htmlFor="courses">
                    {t("Packages.StorePackages.courseSelectKey")}
                  </Label>
                  <Controller
                    name="courses"
                    control={control}
                    render={({ field: { onChange, value, ref } }) => (
                      <Select
                        inputRef={ref}
                        isMulti
                        name="courses"
                        className="react-select"
                        classNamePrefix="select"
                        options={coursesOptions}
                        onChange={(selectedOptions) => {
                          const courseIds = selectedOptions.map(
                            (option) => option.value
                          );
                          onChange(courseIds);
                        }}
                        value={coursesOptions?.filter((option) =>
                          value?.includes(option.value)
                        )}
                        placeholder={t(
                          "Packages.StorePackages.placeholders.selectCoursesPlaceholder"
                        )}
                      />
                    )}
                  />
                </div>

                <div className="col-span-2 flex flex-col gap-2">
                  <Label htmlFor="books">
                    {t("Packages.StorePackages.selectBooks")}
                  </Label>
                  <Controller
                    name="books"
                    control={control}
                    render={({ field: { onChange, value, ref } }) => (
                      <Select
                        ref={ref}
                        isMulti
                        options={booksOptions}
                        className="react-select"
                        classNamePrefix="select"
                        onChange={(selectedOptions) => {
                          const bookIds = selectedOptions.map(
                            (option) => option.value
                          );
                          onChange(bookIds);
                        }}
                        value={booksOptions?.filter((option) =>
                          value?.includes(option.value)
                        )}
                        placeholder={t(
                          "Packages.StorePackages.placeholders.selectBooksPlaceholder"
                        )}
                      />
                    )}
                  />
                </div>
              </>
            )}
          </>
        )}

        {/* Is Active Status */}
        <div className="col-span-2 flex flex-col gap-2">
          <Checkbox
            defaultChecked
            id="is_active"
            className="mx-2"
            checked={isActive === 1}
            onCheckedChange={() => setIsActive(isActive === 1 ? 0 : 1)}
          >
            {t("Packages.StorePackages.isActive")}{" "}
          </Checkbox>
        </div>

        {/* Expiry Date Picker */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="expiry_day"
            className={
              errors.expiry_day?.type === "required" ? "text-red-600" : ""
            }
          >
            {t("Packages.StorePackages.expiryDay")}{" "}
            {errors.expiry_day?.type === "required" && "*"}
          </Label>
          <Controller
            name="expiry_day"
            control={control}
            rules={{ required: true }}
            render={({ field }) => (
              <DatePicker
                selected={expiryDate}
                onChange={(date) => {
                  setExpiryDate(date);
                  field.onChange(date);
                }}
                dateFormat="yyyy-MM-dd"
                className="border rounded-md p-2"
                placeholderText={t(
                  "Packages.StorePackages.placeholders.selectExpiryDay"
                )}
              />
            )}
          />
          {errors.expiry_day?.type === "required" && (
            <Label htmlFor="expiry_day" className="text-red-600 mt-2">
              {t("Packages.StorePackages.formErrors.expiryDayRequired")}
            </Label>
          )}
        </div>

        {/* Submit */}
        <Can
          permission={
            watchedType === "Course"
              ? permissions.packagesCourse.create
              : watchedType === "Book"
              ? permissions.packagesBook.create
              : watchedType === "Diamond"
              ? permissions.packagesDiamond.create
              : undefined
          }
          any={
            !watchedType
              ? [
                  permissions.packagesCourse.create,
                  permissions.packagesBook.create,
                  permissions.packagesDiamond.create,
                ]
              : undefined
          }
        >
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
                t("Packages.StorePackages.title")
              )}
            </Button>
          </div>
        </Can>
      </div>
      <ToastContainer />
    </form>
  );
}
