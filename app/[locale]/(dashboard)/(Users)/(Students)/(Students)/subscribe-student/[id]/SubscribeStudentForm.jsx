"use client";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Controller, useForm } from "react-hook-form";
import { CircularProgress } from "@/components/ui/progress";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useStudentsHook } from "../../hooks/useStudentsHook";
import { Icon } from "@iconify/react";
import Select from "react-select";
import { toast, ToastContainer } from "react-toastify";
import { useParams } from "next/navigation";
import { generateSlotOptions } from "./lib/subscribeStudentHelpers";
import BackendSearchSelect from "@/components/ui/backend-search-select";
import { useDebounce } from "@/hooks/useDebounce";
import PaymentModal from "./PaymentModal";

export default function SubscribeStudentForm() {
  const {
    register,
    formState: { errors },
    handleSubmit,
    control,
    reset,
  } = useForm();
  const t = useTranslations();
  const { id } = useParams();
  const {
    activateData,
    loading,
    loadingCourses,
    coursesData,
    currentData,
    getCurrentData,
    getCourses,
    getPackages,
    packagesData,
    loadingPackages,
    citiesData,
    loadingCites,
    onlineTeachersData,
    loadingOnlineTeachers,
    getOnlineTeachers,
    availabilitySlots,
    loadingAvailability,
    getTeacherAvailability,
    bookOnlineLesson,
  } = useStudentsHook();

  const locale = t("locale");
  const isRTL = locale === "ar";

  const [stage, setStage] = useState(null);
  const [coursesPaymentType, setCoursesPaymentType] = useState("free");
  const [packagesPaymentType, setPackagesPaymentType] = useState("free");
  const [subscriptionType, setSubscriptionType] = useState(null);
  const [selectedPackageType, setSelectedPackageType] = useState(null);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);

  // Online booking state
  const [selectedOnlineTeacher, setSelectedOnlineTeacher] = useState(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [teacherSearch, setTeacherSearch] = useState("");
  const debouncedTeacherSearch = useDebounce(teacherSearch, 500);

  // Payment Link Popup Modal state
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentInvoiceUrl, setPaymentInvoiceUrl] = useState("");
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    getCurrentData(id);
  }, [id, locale]);

  // Fetch online teachers when subscriptionType is 3 (Online) or search term changes
  useEffect(() => {
    if (subscriptionType === 3) {
      getOnlineTeachers(debouncedTeacherSearch, id);
    }
  }, [subscriptionType, debouncedTeacherSearch, id]);

  // Fetch courses only when currentData is available
  useEffect(() => {
    if (currentData?.grade_id !== undefined) {
      const specialityValue = currentData?.specialty ?? "";

      getCourses(currentData.grade_id, locale);
      getPackages(currentData.grade_id, specialityValue, locale);
    }
  }, [currentData?.grade_id, currentData?.specialty, locale]);

  const onSubmit = (values) => {
    values.user_id = id;

    if (subscriptionType === 3) {
      if (!selectedOnlineTeacher) {
        toast.error(t("Students.subscribe.selectTeacherError"));
        return;
      }
      if (!selectedDate) {
        toast.error(t("Students.subscribe.selectDateError"));
        return;
      }
      if (!selectedSlot) {
        toast.error(t("Students.subscribe.selectSlotError"));
        return;
      }

      const onlinePayload = {
        user_id: id,
        teacher_id: selectedOnlineTeacher.value,
        date: selectedDate,
        start_time: selectedSlot.start_time,
        hours: selectedSlot.hours,
      };

      bookOnlineLesson(onlinePayload, locale, (invoiceUrl) => {
        reset({
          subscription_options: null,
          course_id: null,
          package_id: null,
          subscription_type: null,
          custom_price: "",
          city: null,
          address: "",
        });
        setSubscriptionType(null);
        setSelectedOnlineTeacher(null);
        setSelectedDate("");
        setSelectedSlot(null);

        if (invoiceUrl) {
          setPaymentInvoiceUrl(invoiceUrl);
          setIsPaymentModalOpen(true);
        }
      });
      return;
    }

    const formData = {
      ...values,
      status: packagesPaymentType,
      status: coursesPaymentType,
    };

    activateData(formData, locale, () => {
      reset({
        subscription_options: null,
        course_id: null,
        package_id: null,
        subscription_type: null,
        custom_price: "",
        city: null,
        address: "",
      });
      setSubscriptionType(null);
      setCoursesPaymentType("free");
      setPackagesPaymentType("free");
    });
  };

  const options = [
    { value: "per_semester", label: t("Students.options.perSimister") },
    { value: "per_month", label: t("Students.options.perMonth") },
  ];
  const subscriptionOptions = [
    { value: 1, label: t("Students.options.course") },
    { value: 2, label: t("Students.options.package") },
    { value: 3, label: t("Students.options.online") },
  ];

  // console.log("This is speciality", currentData?.specialty);

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols- gap-6">
          {/* subscriptionOptions */}
          <div className="col-span-2 flex flex-col gap-2">
            <Label htmlFor="subscription_options">
              {t("Students.StoreStudents.subscribtionTypeSelectKey")}
            </Label>
            <Controller
              control={control}
              name="subscription_options"
              render={({ field: { onChange, value, ref } }) => (
                <Select
                  inputId="subscription_options"
                  inputRef={ref}
                  isClearable={false}
                  isSearchable={false}
                  name="subscription_options"
                  options={subscriptionOptions}
                  className="react-select"
                  classNamePrefix="select"
                  onChange={(selectedOption) => {
                    onChange(selectedOption ? selectedOption.value : "");
                    setSubscriptionType(
                      selectedOption ? selectedOption.value : "",
                    );
                    reset({
                      course_id: null,
                      package_id: null,
                      subscription_type: null,
                      custom_price: "",
                    });
                  }}
                  value={value}
                />
              )}
            />
          </div>

          {/* courses handling */}
          {subscriptionType === 1 && (
            <>
              {/* Course select */}
              <div className="col-span-2 flex flex-col gap-2">
                <Label htmlFor="course_id">
                  {t("Students.EditStudents.selectKey")}
                </Label>
                <Controller
                  control={control}
                  name="course_id"
                  rules={{
                    required: t("Students.StoreStudents.formErrors.required"),
                  }}
                  render={({ field: { onChange, value, ref } }) => (
                    <Select
                      inputRef={ref}
                      isClearable={false}
                      isSearchable={false}
                      name="course_id"
                      options={coursesData}
                      className="react-select"
                      classNamePrefix="select"
                      onChange={(val) => onChange(val)}
                      value={value}
                      isDisabled={loadingCourses}
                    />
                  )}
                />
                {errors["course_id"] && (
                  <Label htmlFor="course_id" className="text-red-600 mt-2">
                    {errors["course_id"].message}
                  </Label>
                )}
              </div>

              {/*courses subscription_type */}
              <div className="col-span-2 flex flex-col gap-2">
                <Label htmlFor="subscription_type">
                  {t("Students.StoreStudents.subscribtionTypeSelectKey")}
                </Label>
                <Controller
                  control={control}
                  name="subscription_type"
                  rules={{
                    required: t("Students.StoreStudents.formErrors.required"),
                  }}
                  render={({ field: { onChange, value, ref } }) => (
                    <Select
                      inputRef={ref}
                      isClearable={false}
                      isSearchable={false}
                      name="subscription_type"
                      options={options}
                      className="react-select"
                      classNamePrefix="select"
                      onChange={(selectedOption) => {
                        onChange(selectedOption ? selectedOption.value : null);
                        setStage(selectedOption ? selectedOption.value : null);
                      }}
                      value={
                        options.find((option) => option.value === value) || null
                      }
                    />
                  )}
                />
                {errors["subscription_type"] && (
                  <Label
                    htmlFor="subscription_type"
                    className="text-red-600 mt-2"
                  >
                    {errors["subscription_type"].message}
                  </Label>
                )}
              </div>

              {/*Courses Payment Type Selection */}
              <div className="col-span-2 flex flex-col gap-2">
                <Label>{t("Students.StoreStudents.paymentType")}</Label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      value="free"
                      checked={coursesPaymentType === "free"}
                      onChange={() => setCoursesPaymentType("free")}
                    />
                    {t("Students.StoreStudents.free")}
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      value="paid"
                      checked={coursesPaymentType === "paid"}
                      onChange={() => setCoursesPaymentType("paid")}
                    />
                    {t("Students.StoreStudents.paid")}
                  </label>
                </div>
              </div>

              {/* Price */}
              {coursesPaymentType === "paid" && (
                <div className="col-span-2 flex flex-col gap-2">
                  <Label htmlFor="custom_price">
                    {t("Students.StoreStudents.customPrice")}
                  </Label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder={t(
                      "Students.StoreStudents.placeholders.customPrice",
                    )}
                    id="custom_price"
                    {...register("custom_price", {
                      required: t("Students.StoreStudents.formErrors.required"), // Add required validation
                      min: 0,
                    })}
                  />
                  {/* Required field error message */}
                  {errors["custom_price"]?.type === "required" && (
                    <Label htmlFor="custom_price" className="text-red-600 mt-2">
                      {errors["custom_price"].message}
                    </Label>
                  )}

                  {/* Minimum value error message */}
                  {errors["custom_price"]?.type === "min" && (
                    <Label htmlFor="custom_price" className="text-red-600 mt-2">
                      {t("Students.StoreStudents.formErrors.priceMin")}
                    </Label>
                  )}
                </div>
              )}
            </>
          )}

          {/* packages handling */}
          {subscriptionType === 2 && (
            <>
              {/* Package select */}
              <div className="col-span-2 flex flex-col gap-2">
                <Label htmlFor="package_id">
                  {t("Students.EditStudents.packageSelectKey")}
                </Label>
                <Controller
                  control={control}
                  name="package_id"
                  render={({ field: { onChange, value, ref } }) => (
                    <Select
                      inputRef={ref}
                      isClearable={false}
                      isSearchable={false}
                      name="package_id"
                      options={packagesData}
                      className="react-select"
                      classNamePrefix="select"
                      onChange={(selectedOption) => {
                        // console.log("Selected Package:", selectedOption);
                        onChange(selectedOption);

                        // Check if package type is "Diamond" or "Book"
                        if (
                          selectedOption?.type === "Diamond" ||
                          selectedOption?.type === "Book"
                        ) {
                          setSelectedPackageType(selectedOption.type);
                          setIsAddressModalOpen(true);
                        } else {
                          setIsAddressModalOpen(false);
                        }
                      }}
                      value={value}
                      isDisabled={loadingPackages}
                    />
                  )}
                />
              </div>

              {/*Packages Payment Type Selection */}
              <div className="col-span-2 flex flex-col gap-2">
                <Label>{t("Students.StoreStudents.paymentType")}</Label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      value="free"
                      checked={packagesPaymentType === "free"}
                      onChange={() => setPackagesPaymentType("free")}
                    />
                    {t("Students.StoreStudents.free")}
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      value="paid"
                      checked={packagesPaymentType === "paid"}
                      onChange={() => setPackagesPaymentType("paid")}
                    />
                    {t("Students.StoreStudents.paid")}
                  </label>
                </div>
              </div>

              {/* Package Price */}
              {packagesPaymentType === "paid" && (
                <div className="col-span-2 flex flex-col gap-2">
                  <Label htmlFor="custom_price">
                    {t("Students.StoreStudents.customPrice")}
                  </Label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder={t(
                      "Students.StoreStudents.placeholders.customPrice",
                    )}
                    id="custom_price"
                    {...register("custom_price", {
                      required: t("Students.StoreStudents.formErrors.required"), // Add required validation
                      min: 0,
                    })}
                  />

                  {/* Required field error message */}
                  {errors["custom_price"]?.type === "required" && (
                    <Label htmlFor="custom_price" className="text-red-600 mt-2">
                      {errors["custom_price"].message}
                    </Label>
                  )}

                  {/* Minimum value error message */}
                  {errors["custom_price"]?.type === "min" && (
                    <Label htmlFor="custom_price" className="text-red-600 mt-2">
                      {t("Students.StoreStudents.formErrors.priceMin")}
                    </Label>
                  )}
                </div>
              )}
            </>
          )}

          {/* Online Teacher handling */}
          {subscriptionType === 3 && (
            <>
              {/* Online Teacher select with Backend Search */}
              <div className="col-span-2 flex flex-col gap-2">
                <Label htmlFor="online_teacher_id">
                  {t("Students.subscribe.selectOnlineTeacher")}
                </Label>
                <BackendSearchSelect
                  placeholder={t("Students.subscribe.placeholderOnlineTeacher")}
                  searchPlaceholder={t(
                    "Students.subscribe.placeholderOnlineTeacher",
                  )}
                  options={onlineTeachersData || []}
                  loading={loadingOnlineTeachers}
                  onSearchChange={(val) => setTeacherSearch(val)}
                  onValueChange={(val) => {
                    const foundTeacher = (onlineTeachersData || []).find(
                      (item) => String(item.id || item.value) === String(val),
                    );
                    const teacherObj = foundTeacher || { value: val, id: val };
                    setSelectedOnlineTeacher(teacherObj);
                    setSelectedSlot(null);
                    if (val && selectedDate) {
                      getTeacherAvailability(val, selectedDate);
                    }
                  }}
                />
              </div>

              {/* Date select */}
              <div className="col-span-2 flex flex-col gap-2">
                <Label htmlFor="booking_date">
                  {t("Students.subscribe.bookingDate")}
                </Label>
                <Input
                  type="date"
                  id="booking_date"
                  min={new Date().toISOString().split("T")[0]}
                  value={selectedDate}
                  onChange={(e) => {
                    const dateVal = e.target.value;
                    setSelectedDate(dateVal);
                    setSelectedSlot(null);
                    if (selectedOnlineTeacher && dateVal) {
                      getTeacherAvailability(
                        selectedOnlineTeacher.value,
                        dateVal,
                      );
                    }
                  }}
                />
              </div>

              {/* Available Slots */}
              {selectedOnlineTeacher && selectedDate && (
                <div className="col-span-2 flex flex-col gap-2">
                  <Label>{t("Students.subscribe.availableSlots")}</Label>
                  {loadingAvailability ? (
                    <div className="flex items-center gap-2 text-sm text-gray-500 py-2">
                      <CircularProgress
                        value="50"
                        color="dark"
                        loading
                        size="xs"
                        className="w-5 h-5"
                      />
                      {t("Students.subscribe.loadingSlots")}
                    </div>
                  ) : availabilitySlots.length === 0 ? (
                    <div className="text-sm py-3">
                      {t("Students.subscribe.noSlotsAvailable")}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {generateSlotOptions(availabilitySlots, t).map(
                        (slotOption) => {
                          const isSelected = selectedSlot?.id === slotOption.id;
                          return (
                            <button
                              key={slotOption.id}
                              type="button"
                              onClick={() => setSelectedSlot(slotOption)}
                              className={`p-3 text-start border rounded-lg transition-all flex flex-col gap-1 ${
                                isSelected
                                  ? "border-primary-600 bg-primary-50 text-primary-900 font-semibold ring-2 ring-primary-500"
                                  : "border-gray-200 hover:border-primary-400 bg-white"
                              }`}
                            >
                              <div className="flex justify-between items-center w-full">
                                <span className="text-sm font-medium">
                                  {slotOption.label}
                                </span>
                                {isSelected && (
                                  <Icon
                                    icon="lucide:check-circle-2"
                                    className="w-5 h-5 text-primary-600"
                                  />
                                )}
                              </div>
                            </button>
                          );
                        },
                      )}
                    </div>
                  )}
                </div>
              )}
            </>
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
                t("Students.StoreStudents.subscribe")
              )}
            </Button>
          </div>
        </div>
        <ToastContainer />
      </form>

      {isAddressModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-96 max-w-full">
            <h2 className="text-xl font-semibold mb-4">
              {t("Students.subscribe.address")}
            </h2>

            {/* City Select*/}
            <div className="mb-4">
              <Label>{t("Students.subscribe.city")}</Label>
              <Controller
                control={control}
                name="city"
                rules={{ required: t("City is required") }}
                render={({ field: { onChange, value, ref } }) => (
                  <Select
                    inputRef={ref}
                    isClearable
                    name="city"
                    options={citiesData}
                    className="react-select"
                    classNamePrefix="select"
                    onChange={(selectedOption) => {
                      // console.log("Selected City:", selectedOption);
                      onChange(selectedOption);
                    }}
                    value={value}
                    isDisabled={loadingCites}
                  />
                )}
              />
              {errors.city && (
                <Label className="text-red-600 mt-2">
                  {errors.city.message}
                </Label>
              )}
            </div>

            {/* Address*/}
            <div className="mb-4">
              <Label>{t("Students.subscribe.addressinput")}</Label>
              <Textarea
                placeholder={t("Students.subscribe.addressinput")}
                {...register("address", { required: t("Address is required") })}
              />
              {errors.address && (
                <Label className="text-red-600 mt-2">
                  {errors.address.message}
                </Label>
              )}
            </div>

            {/* Buttons */}
            <div className="flex justify-end gap-3 mt-4">
              <Button
                color="secondary"
                onClick={() => setIsAddressModalOpen(false)}
              >
                {t("Students.subscribe.cancel")}
              </Button>
              <Button
                color="primary"
                onClick={() => {
                  // console.log("City:", city);
                  setIsAddressModalOpen(false);
                }}
              >
                {t("Students.subscribe.save")}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Link Popup Modal */}
      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        paymentUrl={paymentInvoiceUrl}
      />
    </>
  );
}
