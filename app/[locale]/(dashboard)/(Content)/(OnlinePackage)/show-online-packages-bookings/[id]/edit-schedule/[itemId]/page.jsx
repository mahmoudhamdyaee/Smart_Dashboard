"use client";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useOnlinePackageBookingsHook } from "../../../../hooks/useOnlinePackageBookings";
import { useOnlineTeachersHook } from "@/app/[locale]/(dashboard)/(Users)/(Teachers)/(OnlineTeachers)/hooks/useOnlineTeachersHook";
import { useDebounce } from "@/hooks/useDebounce";
import BackendSearchSelect from "@/components/ui/backend-search-select";
import { Card } from "@/components/ui/card";
import CommonLabel from "@/components/CommonLabel";
import { Input } from "@/components/ui/input";
import { CircularProgress } from "@/components/ui/progress";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { toast } from "react-toastify";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function EditBookingSchedule({ params }) {
  const { id, itemId } = params;
  const t = useTranslations();
  const locale = t("locale");
  const router = useRouter();

  const {
    updateBookingItem,
    getBookingItem,
    isPending,
    isLoading,
    bookingItem,
  } = useOnlinePackageBookingsHook();

  const [selectedTeacherId, setSelectedTeacherId] = useState(null);
  const [teacherSearch, setTeacherSearch] = useState("");
  const {
    data: teachers,
    loading: loadingTeachers,
    getData: getTeachers,
  } = useOnlineTeachersHook();

  const debouncedTeacherSearch = useDebounce(teacherSearch, 500);

  useEffect(() => {
    getTeachers(locale, debouncedTeacherSearch, 1);
  }, [debouncedTeacherSearch, locale]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    if (!itemId) return;
    getBookingItem(itemId);
  }, [itemId]);

  useEffect(() => {
    if (!bookingItem) return;
    reset({
      day_date: bookingItem.day_date,
      // url: bookingItem.url,
      from_time: bookingItem.from_time,
      to_time: bookingItem.to_time,
    });
    setSelectedTeacherId(bookingItem.teacher_id ?? null);
  }, [bookingItem, reset]);

  const onSubmit = async (data) => {
    const payload = {
      ...data,
      teacher_id: selectedTeacherId,
    };
    const response = await updateBookingItem(itemId, payload);
    if (response?.success) {
      router.push(`/${locale}/show-online-packages-bookings/${id}`);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-[400px]">
        <CircularProgress value="50" color="primary" loading size="lg" />
      </div>
    );
  }

  return (
    <section className="py-6">
      <div className="flex items-center gap-4 mb-8">
        <h3 className="text-2xl font-medium text-default-800">
          {t("OnlinePackageBookings.form.editSchedule")}
        </h3>
      </div>

      <Card className="p-8 w-[90%] mx-auto border-none shadow-sm bg-card/60 backdrop-blur-sm">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="grid grid-cols-2 md:grid-cols-4 gap-6"
        >
          <div className="col-span-2 flex flex-col gap-2">
            <CommonLabel
              label={t("OnlinePackageBookings.view.dayDate")}
              htmlFor="day_date"
              error={
                errors.day_date
                  ? t("OnlinePackageBookings.formErrors.dayDateRequired")
                  : ""
              }
            >
              <Input
                type="date"
                id="day_date"
                {...register("day_date", { required: true })}
                className="bg-background"
              />
            </CommonLabel>
          </div>

          {/* <div className="col-span-2 flex flex-col gap-2">
            <CommonLabel
              label={t("OnlinePackageBookings.view.url")}
              htmlFor="url"
              error={
                errors.url
                  ? t("OnlinePackageBookings.formErrors.urlRequired")
                  : ""
              }
            >
              <Input
                type="url"
                id="url"
                placeholder="https://meeting.example.com/..."
                {...register("url", { required: true })}
                className="bg-background"
              />
            </CommonLabel>
          </div> */}

          <div className="col-span-1 flex flex-col gap-2">
            <CommonLabel
              label={t("OnlinePackageBookings.view.fromTime")}
              htmlFor="from_time"
              error={
                errors.from_time
                  ? t("OnlinePackageBookings.formErrors.fromTimeRequired")
                  : ""
              }
            >
              <Input
                type="time"
                id="from_time"
                {...register("from_time", { required: true })}
                className="bg-background"
              />
            </CommonLabel>
          </div>

          <div className="col-span-1 flex flex-col gap-2">
            <CommonLabel
              label={t("OnlinePackageBookings.view.toTime")}
              htmlFor="to_time"
              error={
                errors.to_time
                  ? t("OnlinePackageBookings.formErrors.toTimeRequired")
                  : ""
              }
            >
              <Input
                type="time"
                id="to_time"
                {...register("to_time", { required: true })}
                className="bg-background"
              />
            </CommonLabel>
          </div>
          <div className="col-span-4 max-w-[400px] flex flex-col gap-2">
            <CommonLabel
              label={t("OnlinePackageBookings.view.TeacherName")}
              htmlFor="teacher_id"
            >
              <div className="flex items-center gap-2">
                <BackendSearchSelect
                  label="Teacher"
                  placeholder={t("Reservations.dialog.selectTeacher")}
                  searchPlaceholder={t("Reservations.dialog.searchTeacher")}
                  options={teachers || []}
                  loading={loadingTeachers}
                  value={selectedTeacherId}
                  onSearchChange={(val) => {
                    setTeacherSearch(val);
                  }}
                  onValueChange={(val) => setSelectedTeacherId(val)}
                />
                {selectedTeacherId && (
                  <Can permission={permissions.onlinePackageBookings.assignTeacher}>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedTeacherId(null)}
                    >
                      {t("OnlinePackageBookings.view.removeTeacher")}
                    </Button>
                  </Can>
                )}
              </div>
            </CommonLabel>
          </div>

          <div className="md:col-span-2 pt-6">
            <Can permission={permissions.onlinePackageBookings.updateItem}>
              <Button
                type="submit"
                className="min-w-[115px]"
                disabled={isPending}
              >
                {isPending ? (
                  <span className="flex items-center gap-2">
                    <CircularProgress
                      value="50"
                      color="primary"
                      loading
                      size="xs"
                      className="w-4 h-4"
                    />
                    {t("OnlinePackageBookings.form.updating")}
                  </span>
                ) : (
                  t("OnlinePackageBookings.form.save")
                )}
              </Button>
            </Can>
          </div>
        </form>
      </Card>
      <ToastContainer />
    </section>
  );
}
