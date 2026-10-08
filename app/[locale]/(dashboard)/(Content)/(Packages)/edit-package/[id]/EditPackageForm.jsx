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
import { usePackagesHook } from "../../hooks/usePackagesHook";
import Select from "react-select";
import { Checkbox } from "@/components/ui/checkbox";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function EditPackageForm() {
  const {
    register,
    formState: { errors },
    handleSubmit,
    reset,
    control,
    watch,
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
    booksOptions,
    fetchCoursesByGrades,
    fetchBooksByGrades,
    loadingGrades,
    loadingBooks,
    loadingCourses,
  } = usePackagesHook();

  // State
  const [isActive, setIsActive] = useState(0);
  // const [expiryDate, setExpiryDate] = useState(null);
  // const [selectedGrade, setSelectedGrade] = useState(null);
  const [showCoursesSelect, setShowCoursesSelect] = useState(false);
  const [showBooksSelect, setShowBooksSelect] = useState(false);

  const locale = t("locale");

  // Fetch current package data
  useEffect(() => {
    getCurrentData(id);
  }, [id]);
  // console.log("this is grade_id", currentData?.grade_id);
  useEffect(() => {
    if (currentData?.grade_id) {
      fetchCoursesByGrades(currentData.grade_id, locale);
      fetchBooksByGrades(currentData.grade_id, locale);
    }
  }, [currentData]);

  // Reset form with current data
  useEffect(() => {
    if (currentData) {
      // const expiryDay = currentData.expiry_day
      //   ? new Date(currentData.expiry_day)
      //   : null;

      reset({
        name_en: currentData?.name_en,
        name_ar: currentData?.name_ar,
        description_en: currentData?.description_en,
        description_ar: currentData?.description_ar,
        price: currentData?.price,
        offer_price: currentData?.offer_price,
        // grade_id:
        //   gradesOptions?.find((g) => g.value === currentData?.grade_id),
        // stage_id: {
        //   value: currentData?.stage_id,
        //   label: currentData?.stage,
        // },
        type: {
          value: currentData?.type,
          label: currentData?.type,
        },
        courses: currentData?.courses?.map((course) => course.id),
        books: currentData?.books?.map((book) => book.id),
        // expiry_day: expiryDay,
      });

      // console.log("Processed expiry_day for reset:", expiryDay);
      // console.log(
      //   currentData?.books.map((book) => ({
      //     value: book.id,
      //     label: book.name,
      //   }))
      // );

      // setExpiryDate(expiryDay);
      setIsActive(currentData.is_active ? 1 : 0);

      if (currentData?.grade_id) {
        // setSelectedGrade(
        //   gradesOptions?.find((g) => g.value === currentData.grade_id)
        // );
        fetchCoursesByGrades(currentData?.grade_id);
        fetchBooksByGrades(currentData?.grade_id);
      }
    }
  }, [currentData]);

  // use effect to handle the inital state of course/book render
  const selectedType = watch("type")?.value;

  useEffect(() => {
    if (selectedType === "Diamond") {
      setShowCoursesSelect(true);
      setShowBooksSelect(true);
    } else if (selectedType === "Course") {
      setShowCoursesSelect(true);
      setShowBooksSelect(false);
      setValue("books", []);
    } else if (selectedType === "Book") {
      setShowCoursesSelect(false);
      setShowBooksSelect(true);
      setValue("courses", []);
    } else {
      setShowCoursesSelect(false);
      setShowBooksSelect(false);
      setValue("courses", []);
      setValue("books", []);
    }
  }, [selectedType]);

  const onSubmit = (values) => {
    const formattedValues = {
      ...values,
      is_active: isActive,
      expiry_day: values.expiry_day
        ? values.expiry_day.toISOString().split("T")[0]
        : null,
    };

    EditData(id, formattedValues);
    // console.log("this is data", formattedValues);
  };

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

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="grid grid-cols- gap-6">
        {/* Names */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="name_en"
            className={errors.name_en ? "text-red-600" : ""}
          >
            {t("Packages.StorePackages.titleEn")} {errors.name_en && "*"}
          </Label>
          <Input
            type="text"
            placeholder={t("Packages.StorePackages.placeholders.titleEn")}
            id="name_en"
            {...register("name_en", { required: true, minLength: 3 })}
          />
        </div>

        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="name_ar"
            className={errors.name_ar ? "text-red-600" : ""}
          >
            {t("Packages.StorePackages.titleAr")} {errors.name_ar && "*"}
          </Label>
          <Input
            type="text"
            placeholder={t("Packages.StorePackages.placeholders.titleAr")}
            id="name_ar"
            {...register("name_ar", { required: true, minLength: 3 })}
          />
        </div>

        {/* Description */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="description_en"
            className={errors.description_en ? "text-red-600" : ""}
          >
            {t("Packages.StorePackages.descEn")} {errors.description_en && "*"}
          </Label>
          <Textarea
            id="description_en"
            rows="3"
            {...register("description_en", { required: true, minLength: 3 })}
          />
        </div>

        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="description_ar"
            className={errors.description_ar ? "text-red-600" : ""}
          >
            {t("Packages.StorePackages.descAr")} {errors.description_ar && "*"}
          </Label>
          <Textarea
            id="description_ar"
            rows="3"
            {...register("description_ar", { required: true, minLength: 3 })}
          />
        </div>

        {/* Offer Price */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="offer_price"
            className={errors.offer_price ? "text-red-600" : ""}
          >
            {t("Packages.StorePackages.offer_price")}{" "}
            {errors.offer_price && "*"}
          </Label>
          <Input
            type="number"
            step="0.01"
            min="0"
            placeholder={t("Packages.StorePackages.placeholders.offer_price")}
            id="offer_price"
            {...register("offer_price", { required: true, min: 0 })}
          />
        </div>

        {/* Price */}
        <div className="col-span-2 flex flex-col gap-2">
          <Label htmlFor="price" className={errors.price ? "text-red-600" : ""}>
            {t("Packages.StorePackages.price")} {errors.price && "*"}
          </Label>
          <Input
            type="number"
            step="0.01"
            min="0"
            placeholder={t("Packages.StorePackages.placeholders.price")}
            id="price"
            {...register("price", { required: true, min: 0 })}
          />
        </div>

        {/* Stage */}
        {/* <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="stage_id"
            className={errors.stage_id ? "text-red-600" : ""}
          >
            {t("Packages.StorePackages.stageSelectKey")}{" "}
            {errors.stage_id && "*"}
          </Label>
          <Controller
            name="stage_id"
            control={control}
            rules={{ required: true }}
            render={({ field: { onChange, value, ref } }) => (
              <Select
                ref={ref}
                options={StageOptions}
                onChange={(selectedOption) => onChange(selectedOption)}
                value={StageOptions.find((s) => s.value === value?.value)}
              />
            )}
          />
        </div> */}

        {/* Type */}
        {/* <div className="col-span-2 flex flex-col gap-2">
          <Label htmlFor="type" className={errors.type ? "text-red-600" : ""}>
            {t("Packages.StorePackages.packageSelectKey")} {errors.type && "*"}
          </Label>
          <Controller
            name="type"
            control={control}
            rules={{ required: true }}
            render={({ field: { onChange, value, ref } }) => (
              <Select
                ref={ref}
                options={typeOptions}
                onChange={(selectedOption) => onChange(selectedOption)}
                value={typeOptions.find((t) => t.value === value?.value)}
              />
            )}
          />
        </div> */}

        {/* Grade */}
        {/* <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="grade_id"
            className={errors.grade_id ? "text-red-600" : ""}
          >
            {t("Packages.StorePackages.gradeSelectKey")}{" "}
            {errors.grade_id && "*"}
          </Label>
          <Controller
            name="grade_id"
            control={control}
            rules={{ required: true }}
            render={({ field: { onChange, value, ref } }) => (
              <Select
                ref={ref}
                options={gradesOptions}
                onChange={(selectedOption) => {
                  onChange(selectedOption);
                  setSelectedGrade(selectedOption);
                  if (selectedOption) {
                    fetchCoursesByGrades(selectedOption.value);
                    fetchBooksByGrades(selectedOption.value);
                  }
                }}
                value={gradesOptions?.find((g) => g.value === value?.value)}
                isDisabled={loadingGrades}
              />
            )}
          />
        </div> */}

        {/* Courses Select */}
        {showCoursesSelect && (
          <div className="col-span-2 flex flex-col gap-2">
            <Label
              htmlFor="courses"
              className={errors.courses ? "text-red-600" : ""}
            >
              {t("Packages.StorePackages.courseSelectKey")}{" "}
              {errors.courses && "*"}
            </Label>
            <Controller
              name="courses"
              control={control}
              render={({ field: { onChange, value, ref } }) => (
                <Select
                  className="react-select"
                  classNamePrefix="select"
                  ref={ref}
                  isMulti
                  options={coursesOptions}
                  onChange={(selectedOptions) => {
                    const ids = selectedOptions.map((option) => option.value);
                    onChange(ids);
                  }}
                  value={coursesOptions?.filter((c) =>
                    value?.includes(c.value)
                  )}
                  isDisabled={loadingCourses}
                />
              )}
            />
          </div>
        )}

        {/* Books Select */}
        {showBooksSelect && (
          <div className="col-span-2 flex flex-col gap-2">
            <Label
              htmlFor="books"
              className={errors.books ? "text-red-600" : ""}
            >
              {t("Packages.StorePackages.selectBooks")} {errors.books && "*"}
            </Label>
            <Controller
              name="books"
              control={control}
              render={({ field: { onChange, value, ref } }) => (
                <Select
                  className="react-select"
                  classNamePrefix="select"
                  ref={ref}
                  isMulti
                  options={booksOptions}
                  onChange={(selectedOptions) => {
                    const ids = selectedOptions.map((option) => option.value);
                    onChange(ids);
                  }}
                  value={booksOptions?.filter((b) => value?.includes(b.value))}
                  isDisabled={loadingBooks}
                />
              )}
            />
          </div>
        )}

        {/* Expiry Date */}
        {/* <div className="col-span-2 flex flex-col gap-2">
          <Label
            htmlFor="expiry_day"
            className={errors.expiry_day ? "text-red-600" : ""}
          >
            {t("Packages.StorePackages.expiryDay")} {errors.expiry_day && "*"}
          </Label>
          <Controller
            name="expiry_day"
            control={control}
            render={({ field }) => (
              <DatePicker
                selected={expiryDate}
                onChange={(date) => {
                  setExpiryDate(date);
                  field.onChange(date);
                }}
                dateFormat="yyyy-MM-dd"
                className="border rounded-md p-2"
              />
            )}
          />
        </div> */}

        {/* Is Active */}
        <div className="col-span-2 flex flex-col gap-2">
          <Checkbox
            id="is_active"
            checked={isActive}
            onCheckedChange={() => setIsActive((prev) => (prev === 1 ? 0 : 1))}
          >
            {t("Packages.StorePackages.isActive")}
          </Checkbox>
        </div>

        {/* Submit */}
        <Can
          permission={
            currentData?.type === "Course"
              ? permissions.packagesCourse.update
              : currentData?.type === "Book"
              ? permissions.packagesBook.update
              : currentData?.type === "Diamond"
              ? permissions.packagesDiamond.update
              : undefined
          }
          any={
            !currentData?.type
              ? [
                  permissions.packagesCourse.update,
                  permissions.packagesBook.update,
                  permissions.packagesDiamond.update,
                ]
              : undefined
          }
        >
          <div className="col-span-2">
            <Button type="submit" className="min-w-[115px]">
              {loading ? (
                <CircularProgress
                  value="50"
                  loading
                  size="xs"
                  className="w-8 h-8"
                />
              ) : (
                t("Packages.EditPackages.title")
              )}
            </Button>
          </div>
        </Can>
      </div>
      <ToastContainer />
    </form>
  );
}
