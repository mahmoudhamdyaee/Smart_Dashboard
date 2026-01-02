"use client";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useOnlinePackageBookingsHook } from "../../../../hooks/useOnlinePackageBookings";
import { Card } from "@/components/ui/card";
import { Icon } from "@iconify/react";
import CommonLabel from "@/components/CommonLabel";
import { Input } from "@/components/ui/input";
import { CircularProgress } from "@/components/ui/progress";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function EditBookingSchedule({ params }) {
  const { id, itemId } = params;
  const t = useTranslations();
  const router = useRouter();

  const { updateBookingItem, getBookingItem } = useOnlinePackageBookingsHook();
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    getBookingItem(itemId)
      .then((data) => {
        if (data) {
          reset({
            day_date: data.day_date || "",
            url: data.url || "",
            from_time: convert12To24(data.from_time) || "",
            to_time: convert12To24(data.to_time) || "",
          });
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [itemId, reset]);

  const onSubmit = async (data) => {
    setUpdating(true);
    try {
      await updateBookingItem(itemId, data);
      router.push(`/${t("locale")}/show-online-packages-bookings/${id}`);
    } catch (error) {
      setUpdating(false);
    }
  };

  if (loading) {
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

          <div className="col-span-2 flex flex-col gap-2">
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
          </div>

          <div className="col-span-2 flex flex-col gap-2">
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

          <div className="col-span-2 flex flex-col gap-2">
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

          <div className="md:col-span-2 pt-6">
            <Button
              type="submit"
             className="min-w-[115px]"
              disabled={updating}
            >
              {updating ? (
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
          </div>
        </form>
      </Card>
      <ToastContainer />
    </section>
  );
}


function convert12To24(time12) {
  const [time, modifier] = time12.split(" ");
  let [hours, minutes] = time.split(":").map(Number);

  if (modifier === "PM" && hours !== 12) {
    hours += 12;
  }

  if (modifier === "AM" && hours === 12) {
    hours = 0;
  }

  return `${hours.toString().padStart(2, "0")}:${minutes
    .toString()
    .padStart(2, "0")}`;
}
