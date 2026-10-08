"use client";
import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { useTranslations } from "next-intl";
import { useOnlinePackageHook } from "../hooks/useOnlinePackage";
import Select from "react-select";
import "react-datepicker/dist/react-datepicker.css";
import CommonLabel from "@/components/CommonLabel";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { CircularProgress } from "@/components/ui/progress";
import { ToastContainer } from "react-toastify";
import { Switch } from "@/components/ui/switch";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function StoreOnlinePackageForm({
  isEdit = false,
  data = null,
  handleUpdate = null,
  isPending: updatePending = false,
}) {
  const t = useTranslations();
  const {
    register,
    formState: { errors },
    handleSubmit,
    watch,
    control,
    setValue,
    reset,
  } = useForm();
  const [stage, setStage] = useState(null);

  const {
    storeData,
    isPending: storePending,
    loadingCourses,
    loadingGrades,
    gradesOptions,
    fetchGrades,
    coursesOptions,
    fetchCoursesByGrades,
  } = useOnlinePackageHook();

  const isPending = isEdit ? updatePending : storePending;

  const [selectedGrade, setSelectedGrade] = useState(null);
  const type = watch("type");

  useEffect(() => {
    if (isEdit && data) {
      reset({
        name: data.name,
        type: data.type,
        description: data.description,
        price: data.price,
        price_after_discount: data.price_after_discount,
        stage_id: data.stage_id,
        grade_id: data.grade_id,
        course_id: data.course_id,
        term_id: data.term_id,
        week_day: data.week_day_dropdown,
        specialty: data.specialty_dropdown,
        number_of_sessions: data.number_of_sessions,
        from_time: data.from_time,
        to_time: data.to_time,
        email: data.email,
        limited_users: data.type === "multiple" ? data.limited_users : null,
        gender: data.type === "multiple" ? data.gender : null,
        is_active: data.is_active===1,
      });

      if (data.stage_id) {
        setStage({ value: data.stage_id });
        fetchGrades(data.stage_id);
      }
      if (data.grade_id) {
        setSelectedGrade({ value: data.grade_id });
        fetchCoursesByGrades(data.grade_id);
      }
    }
  }, [isEdit, data, reset]);

  const StageOptions = [
    { value: 1, label: t("Packages.options.primarySchool") },
    { value: 2, label: t("Packages.options.preparatorySchool") },
    { value: 3, label: t("Packages.options.highSchool") },
  ];

  const typeOptions = [
    { value: "single", label: t("Packages.options.single") },
    { value: "multiple", label: t("Packages.options.multiple") },
  ];
  const weekDaysOptions = [
    { value: "saturday", label: t("Packages.options.saturday") },
    { value: "sunday", label: t("Packages.options.sunday") },
    { value: "monday", label: t("Packages.options.monday") },
    { value: "tuesday", label: t("Packages.options.tuesday") },
    { value: "wednesday", label: t("Packages.options.wednesday") },
    { value: "thursday", label: t("Packages.options.thursday") },
    { value: "friday", label: t("Packages.options.friday") },
  ];
  const termOptions = [
    { value: 1, label: t("Packages.options.term1") },
    { value: 2, label: t("Packages.options.term2") },
  ];
  const specialityOptions = [
    { value: "Scientific", label: t("Packages.options.scientific") },
    { value: "Literary", label: t("Packages.options.literary") },
  ];
  const genderOptions = [
    { value: "male", label: t("Packages.options.male") },
    { value: "female", label: t("Packages.options.female") },
  ];
  //   When grade changes, fetch relevant courses & books
  const handleGradeChange = (grade) => {
    setSelectedGrade(grade);
    if (grade) {
      fetchCoursesByGrades(grade.value);
    }
  };

  useEffect(() => {
    if (stage) {
      fetchGrades(stage.value);
    }
  }, [stage]);

  const onSubmit = (values) => {
    const formattedValues = {
      ...values,
    };
    if (isEdit && handleUpdate) {
      handleUpdate(formattedValues);
    } else {
      storeData(formattedValues);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="grid grid-cols-4 gap-6">
        {/* Package Type */}
        <div className="col-span-4 md:col-span-2 flex flex-col gap-2">
          <CommonLabel
            label={t("Packages.StoreOnlinePackages.packageSelectKey")}
            htmlFor="type"
            error={
              errors.type?.type === "required"
                ? t("Packages.StoreOnlinePackages.formErrors.typeRequired")
                : ""
            }
          >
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
                  placeholder={t(
                    "Packages.StoreOnlinePackages.placeholders.select"
                  )}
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
          </CommonLabel>
        </div>

        <div className="col-span-4 md:col-span-2 flex flex-col gap-2">
          <CommonLabel
            label={t("Packages.StoreOnlinePackages.emailSelectKey")}
            htmlFor="email"
            error={
              errors.email?.type === "required"
                ? t("Packages.StoreOnlinePackages.formErrors.emailRequired")
                : ""
            }
          >
            <Input
              type="email"
              name="email"
              id="email"
              placeholder={t("Packages.StoreOnlinePackages.placeholders.email")}
              {...register("email", { required: true })}
            />
          </CommonLabel>
        </div>

        {/* name as Descriptions */}
        <div className="col-span-4 flex flex-col gap-2">
          <CommonLabel
            label={t("Packages.StoreOnlinePackages.descEn")}
            htmlFor="description"
            error={
              errors.description?.type === "required"
                ? t("Packages.StoreOnlinePackages.formErrors.descRequired")
                : errors.description?.type === "minLength"
                ? t("Packages.StoreOnlinePackages.formErrors.descMinL")
                : ""
            }
          >
            <Textarea
              id="description"
              rows={3}
              placeholder={t(
                "Packages.StoreOnlinePackages.placeholders.descEn"
              )}
              {...register("description", { required: true, minLength: 3 })}
            />
          </CommonLabel>
        </div>

        {/* Price */}
        <div className="col-span-4 md:col-span-2 flex flex-col gap-2">
          <CommonLabel
            label={t("Packages.StoreOnlinePackages.price")}
            htmlFor="price"
            error={
              errors.price?.type === "required"
                ? t("Packages.StoreOnlinePackages.formErrors.priceRequired")
                : ""
            }
          >
            <Input
              type="number"
              step="0.01"
              min="0"
              id="price"
              placeholder={t("Packages.StoreOnlinePackages.placeholders.price")}
              {...register("price", { required: true, min: 0 })}
            />
          </CommonLabel>
        </div>

        {/* Offer Price */}
        <div className="col-span-4 md:col-span-2 flex flex-col gap-2">
          <CommonLabel
            label={t("Packages.StoreOnlinePackages.priceAfterDiscount")}
            htmlFor="price_after_discount"
            error={
              errors.price_after_discount?.type === "required"
                ? t(
                    "Packages.StoreOnlinePackages.formErrors.priceAfterDiscountRequired"
                  )
                : ""
            }
          >
            <Input
              type="number"
              step="0.01"
              min="0"
              id="price_after_discount"
              placeholder={t(
                "Packages.StoreOnlinePackages.placeholders.priceAfterDiscount"
              )}
              {...register("price_after_discount", { required: true, min: 0 })}
            />
          </CommonLabel>
        </div>

        {/* Stage */}
        <div className="col-span-4 md:col-span-2 flex flex-col gap-2">
          <CommonLabel
            htmlFor="stage_id"
            label={t("Packages.StoreOnlinePackages.stageSelectKey")}
            error={
              errors.stage_id?.type === "required"
                ? t("Packages.StoreOnlinePackages.formErrors.stageRequired")
                : ""
            }
          >
            <Controller
              name="stage_id"
              control={control}
              rules={{ required: true }}
              render={({ field: { onChange, value, ref } }) => (
                <Select
                  inputRef={ref}
                  isClearable={false}
                  isSearchable={false}
                  placeholder={t(
                    "Packages.StoreOnlinePackages.placeholders.select"
                  )}
                  name="stage_id"
                  className="react-select"
                  classNamePrefix="select"
                  options={StageOptions}
                  onChange={(selectedOption) => {
                    const stageValue = selectedOption?.value ?? null;
                    onChange(stageValue);
                    setStage(selectedOption);
                    setValue("grade_id", null);
                    setValue("course_id", null);
                    setSelectedGrade(null);
                  }}
                  value={
                    StageOptions.find((option) => option.value === value) ||
                    null
                  }
                />
              )}
            />
          </CommonLabel>
        </div>

        {/* Grade Select */}
        <div className="col-span-4 md:col-span-2 flex flex-col gap-2">
          <CommonLabel
            htmlFor="grade_id"
            label={t("Packages.StoreOnlinePackages.gradeSelectKey")}
            error={
              errors.grade_id?.type === "required"
                ? t("Packages.StoreOnlinePackages.formErrors.gradeRequired")
                : ""
            }
          >
            <Controller
              name="grade_id"
              control={control}
              rules={{ required: true }}
              render={({ field: { onChange, value, ref } }) => (
                <Select
                  inputRef={ref}
                  name="grade_id"
                  className="react-select"
                  placeholder={t(
                    "Packages.StoreOnlinePackages.placeholders.select"
                  )}
                  classNamePrefix="select"
                  options={gradesOptions}
                  onChange={(val) => {
                    const gradeValue = val?.value ?? null;
                    onChange(gradeValue);
                    handleGradeChange(val);
                  }}
                  value={
                    gradesOptions.find((option) => option.value === value) ||
                    null
                  }
                  isDisabled={loadingGrades || !stage}
                />
              )}
            />
          </CommonLabel>
        </div>
        {/* Course */}
        {
          <div className="col-span-4 md:col-span-2 flex flex-col gap-2">
            <CommonLabel
              htmlFor="course_id"
              label={t("Packages.StoreOnlinePackages.courseSelectKey")}
              error={
                errors.course_id?.type === "required"
                  ? t("Packages.StoreOnlinePackages.formErrors.courseRequired")
                  : ""
              }
            >
              <Controller
                name="course_id"
                rules={{ required: true }}
                control={control}
                render={({ field: { onChange, value, ref } }) => (
                  <Select
                    inputRef={ref}
                    name="course_id"
                    className="react-select"
                    classNamePrefix="select"
                    options={coursesOptions}
                    onChange={(selectedOption) => {
                      onChange(selectedOption ? selectedOption.value : null);
                    }}
                    value={
                      coursesOptions.find((option) => option.value === value) ||
                      null
                    }
                    isDisabled={loadingCourses || !selectedGrade || !stage}
                    placeholder={t(
                      "Packages.StoreOnlinePackages.placeholders.selectCoursesPlaceholder"
                    )}
                  />
                )}
              />
            </CommonLabel>
          </div>
        }
        {/* Term  */}
        <div className="col-span-4 md:col-span-2 flex flex-col gap-2">
          <CommonLabel
            label={t("Packages.StoreOnlinePackages.termSelectKey")}
            htmlFor="term_id"
            error={
              errors.term_id?.type === "required"
                ? t("Packages.StoreOnlinePackages.formErrors.termRequired")
                : ""
            }
          >
            <Controller
              name="term_id"
              control={control}
              rules={{ required: true }}
              render={({ field: { onChange, value, ref } }) => (
                <Select
                  inputRef={ref}
                  isClearable={false}
                  isSearchable={false}
                  name="term_id"
                  className="react-select"
                  classNamePrefix="select"
                  placeholder={t(
                    "Packages.StoreOnlinePackages.placeholders.select"
                  )}
                  options={termOptions}
                  onChange={(selectedOption) => {
                    onChange(selectedOption ? selectedOption.value : null);
                  }}
                  value={
                    termOptions.find((option) => option.value === value) || null
                  }
                />
              )}
            />
          </CommonLabel>
        </div>

        {/* Week */}
        <div className="col-span-4 md:col-span-2 flex flex-col gap-2">
          <CommonLabel
            htmlFor="week_day"
            label={t("Packages.StoreOnlinePackages.weekDaySelectKey")}
            error={
              errors.week_day?.type === "required"
                ? t("Packages.StoreOnlinePackages.formErrors.weekDayRequired")
                : ""
            }
          >
            <Controller
              name="week_day"
              rules={{ required: true }}
              control={control}
              render={({ field: { onChange, value, ref } }) => (
                <Select
                  // isMulti
                  inputRef={ref}
                  name="week_day"
                  rules={{ required: true }}
                  className="react-select"
                  classNamePrefix="select"
                  options={weekDaysOptions}
                  onChange={(selectedOption) => {
                    onChange(selectedOption ? selectedOption.value : null);
                  }}
                  value={
                    weekDaysOptions.find((option) => option.value === value) ||
                    null
                  }
                  placeholder={t(
                    "Packages.StoreOnlinePackages.placeholders.select"
                  )}
                />
              )}
            />
          </CommonLabel>
        </div>
        {selectedGrade?.value > 10 && (
          <div className="col-span-4 md:col-span-2 flex flex-col gap-2">
            <CommonLabel
              htmlFor="specialty"
              label={t("Packages.StoreOnlinePackages.specialitySelectKey")}
            >
              <Controller
                name="specialty"
                control={control}
                rules={{ required: selectedGrade?.value > 10 }}
                render={({ field: { onChange, value, ref } }) => (
                  <Select
                    inputRef={ref}
                    isClearable={false}
                    isSearchable={false}
                    name="specialty"
                    className="react-select"
                    classNamePrefix="select"
                    placeholder={t(
                      "Packages.StoreOnlinePackages.placeholders.select"
                    )}
                    options={specialityOptions}
                    onChange={(selectedOption) => {
                      onChange(selectedOption ? selectedOption.value : null);
                    }}
                    value={
                      specialityOptions.find(
                        (option) => option.value === value
                      ) || null
                    }
                  />
                )}
              />
            </CommonLabel>
          </div>
        )}
        <div className="col-span-4 md:col-span-2 flex flex-col gap-2">
          <CommonLabel
            label={t("Packages.StoreOnlinePackages.numberOfSessions")}
            htmlFor="number_of_sessions"
            error={
              errors.number_of_sessions?.type === "required"
                ? t(
                    "Packages.StoreOnlinePackages.formErrors.numberOfSessionsRequired"
                  )
                : ""
            }
          >
            <Input
              type="number"
              step="1"
              min="0"
              id="number_of_sessions"
              placeholder={t(
                "Packages.StoreOnlinePackages.placeholders.numberOfSessions"
              )}
              {...register("number_of_sessions", { required: true, min: 0 })}
            />
          </CommonLabel>
        </div>

        <div className="col-span-2 md:col-span-1 flex flex-col gap-2">
          <CommonLabel
            label={t("Packages.StoreOnlinePackages.fromTimeSelectKey")}
            htmlFor="from_time"
            error={
              errors.from_time?.type === "required"
                ? t("Packages.StoreOnlinePackages.formErrors.fromTimeRequired")
                : ""
            }
          >
            <input
              name="from_time"
              id="from_time"
              type="time"
              {...register("from_time", { required: true })}
              className="border rounded px-3 py-2"
            />
          </CommonLabel>
        </div>

        <div className="col-span-2 md:col-span-1 flex flex-col gap-2">
          <CommonLabel
            label={t("Packages.StoreOnlinePackages.toTimeSelectKey")}
            htmlFor="to_time"
            error={
              errors.to_time?.type === "required"
                ? t("Packages.StoreOnlinePackages.formErrors.toTimeRequired")
                : ""
            }
          >
            <input
              name="to_time"
              id="to_time"
              type="time"
              dir="rtl"
              {...register("to_time", { required: true })}
              className="border rounded px-3 py-2"
            />
          </CommonLabel>
        </div>
        {type === "multiple" && (
          <>
            <div className="col-span-2 md:col-span-1 flex flex-col gap-2">
              <CommonLabel
                htmlFor="gender"
                label={t("Packages.StoreOnlinePackages.gender")}
                error={
                  errors.gender?.type === "required"
                    ? t(
                        "Packages.StoreOnlinePackages.formErrors.genderRequired"
                      )
                    : ""
                }
              >
                <Controller
                  name="gender"
                  control={control}
                  rules={{ required: true }}
                  render={({ field: { onChange, value, ref } }) => (
                    <Select
                      inputRef={ref}
                      isClearable={false}
                      isSearchable={false}
                      placeholder={t(
                        "Packages.StoreOnlinePackages.placeholders.select"
                      )}
                      name="gender"
                      className="react-select"
                      classNamePrefix="select"
                      options={genderOptions}
                      onChange={(selectedOption) => {
                        onChange(selectedOption ? selectedOption.value : null);
                      }}
                      value={
                        genderOptions.find(
                          (option) => option.value === value
                        ) || null
                      }
                    />
                  )}
                />
              </CommonLabel>
            </div>
            <div className="col-span-2 md:col-span-1 flex flex-col gap-2">
              <CommonLabel
                label={t("Packages.StoreOnlinePackages.limitedUsers")}
                htmlFor="limited_users"
                error={
                  errors.limited_users?.type === "required"
                    ? t(
                        "Packages.StoreOnlinePackages.formErrors.limitedUsersRequired"
                      )
                    : ""
                }
              >
                <Input
                  type="number"
                  step="1"
                  min="0"
                  id="limited_users"
                  placeholder={t(
                    "Packages.StoreOnlinePackages.placeholders.limitedUsers"
                  )}
                  {...register("limited_users", {
                    required: true,
                    min: 0,
                  })}
                />
              </CommonLabel>
            </div>
          </>
        )}
        <div className="col-span-4 md:col-span-2 flex flex-col justify-center gap-2">
          <CommonLabel label={t("Packages.StoreOnlinePackages.status")}>
            <Controller
              name="is_active"
              control={control}
              render={({ field: { value, onChange } }) => (
                <div className="flex items-center gap-3">
                  <Switch
                    checked={value}
                    onCheckedChange={onChange}
                    color="success"
                    size="md"
                  />
                  <span className="text-sm font-medium">
                    {value
                      ? t("Packages.StoreOnlinePackages.active")
                      : t("Packages.StoreOnlinePackages.inactive")}
                  </span>
                </div>
              )}
            />
          </CommonLabel>
        </div>

        {/* Submit */}
        <Can
          permission={
            isEdit
              ? permissions.onlinePackages.update
              : permissions.onlinePackages.create
          }
        >
          <div className="col-span-4">
            <Button type="submit" className="min-w-[115px]">
              {isPending ? (
                <CircularProgress
                  value="50"
                  color="dark"
                  loading
                  size="xs"
                  className="w-8 h-8"
                />
              ) : isEdit ? (
                t("card.eidt")
              ) : (
                t("Packages.StoreOnlinePackages.title")
              )}
            </Button>
          </div>
        </Can>
      </div>
      <ToastContainer />
    </form>
  );
}
