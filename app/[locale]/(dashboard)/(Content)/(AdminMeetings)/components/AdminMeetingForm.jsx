"use client";
import React, { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { useTranslations, useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import Select from "react-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import CommonLabel from "@/components/CommonLabel";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useAdminMeetingsHook } from "../hooks/useAdminMeetingsHook";
import { Card } from "@/components/ui/card";
import { CircularProgress } from "@/components/ui/progress";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function AdminMeetingForm({ meetingId }) {
  const isEdit = Boolean(meetingId);
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();

  const {
    meeting,
    loading,
    isPending,
    getMeeting,
    createMeeting,
    updateMeeting,
  } = useAdminMeetingsHook();

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: "",
      date: "",
      start_time: "",
      end_time: "",
      status: "scheduled",
    },
  });

  // Fetch meeting details in Edit mode
  useEffect(() => {
    if (isEdit && meetingId) {
      getMeeting(meetingId);
    }
  }, [isEdit, meetingId]);

  // Reset form with fetched data in Edit mode
  useEffect(() => {
    if (isEdit && meeting) {
      reset({
        title: meeting.title || "",
        date: meeting.date || "",
        start_time: meeting.start_time || meeting.from_time || "",
        end_time: meeting.end_time || meeting.to_time || "",
        status: meeting.status || "scheduled",
      });
    }
  }, [isEdit, meeting, reset]);

  const onSubmit = async (values) => {
    const payload = {
      title: values.title,
      date: values.date,
      start_time: values.start_time,
      end_time: values.end_time,
    };

    if (isEdit) {
      payload.status = values.status
        ? typeof values.status === "object"
          ? values.status.value
          : values.status
        : "scheduled";
    }

    const res = isEdit
      ? await updateMeeting(meetingId, payload)
      : await createMeeting(payload);

    if (res?.success) {
      router.push(`/${locale}/show-admin-meetings`);
    }
  };

  const statusOptions = [
    { value: "scheduled", label: t("AdminMeetings.status.scheduled") },
    { value: "active", label: t("AdminMeetings.status.active") },
    { value: "completed", label: t("AdminMeetings.status.completed") },
    { value: "cancelled", label: t("AdminMeetings.status.cancelled") },
  ];

  if (isEdit && loading) {
    return (
      <div className="flex justify-center items-center h-[300px]">
        <CircularProgress value="50" color="primary" loading size="lg" />
      </div>
    );
  }

  const today = new Date().toISOString().split("T")[0];

  return (
    <>
      <Card className="p-8 w-[90%] mx-auto border-none shadow-sm bg-card/60 backdrop-blur-sm">
        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Title */}
          <div className="col-span-2 flex flex-col gap-2">
            <CommonLabel
              label={t("AdminMeetings.form.title")}
              htmlFor="title"
              error={errors.title ? t("AdminMeetings.form.errors.titleRequired") : ""}
            >
              <Input
                type="text"
                id="title"
                placeholder={t("AdminMeetings.form.placeholders.title")}
                {...register("title", { required: true })}
                className="bg-background"
              />
            </CommonLabel>
          </div>

          {/* Date */}
          <div className={isEdit ? "col-span-2 md:col-span-1 flex flex-col gap-2" : "col-span-2 md:col-span-1 flex flex-col gap-2"}>
            <CommonLabel
              label={t("AdminMeetings.form.date")}
              htmlFor="date"
              error={errors.date ? t("AdminMeetings.form.errors.dateRequired") : ""}
            >
              <Input
                type="date"
                id="date"
                min={today}
                {...register("date", { required: true })}
                className="bg-background"
              />
            </CommonLabel>
          </div>

          {/* Status (Only in Edit mode) */}
          {isEdit && (
            <div className="col-span-2 md:col-span-1 flex flex-col gap-2">
              <CommonLabel label={t("AdminMeetings.form.status")}>
                <Controller
                  name="status"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      className="react-select"
                      classNamePrefix="select"
                      placeholder={t("AdminMeetings.form.placeholders.status")}
                      options={statusOptions}
                      value={
                        statusOptions.find(
                          (opt) =>
                            opt.value ===
                            (typeof field.value === "object"
                              ? field.value?.value
                              : field.value)
                        ) || null
                      }
                      onChange={(selected) =>
                        field.onChange(selected ? selected.value : "")
                      }
                    />
                  )}
                />
              </CommonLabel>
            </div>
          )}

          {/* Start Time */}
          <div className="col-span-1 flex flex-col gap-2">
            <CommonLabel
              label={t("AdminMeetings.form.startTime")}
              htmlFor="start_time"
              error={errors.start_time ? t("AdminMeetings.form.errors.startTimeRequired") : ""}
            >
              <Input
                type="time"
                id="start_time"
                {...register("start_time", { required: true })}
                className="bg-background"
              />
            </CommonLabel>
          </div>

          {/* End Time */}
          <div className="col-span-1 flex flex-col gap-2">
            <CommonLabel
              label={t("AdminMeetings.form.endTime")}
              htmlFor="end_time"
              error={errors.end_time ? t("AdminMeetings.form.errors.endTimeRequired") : ""}
            >
              <Input
                type="time"
                id="end_time"
                {...register("end_time", { required: true })}
                className="bg-background"
              />
            </CommonLabel>
          </div>

          {/* Submit */}
          <div className="col-span-2 pt-4">
            <Can permission={isEdit ? permissions.meetings.update : permissions.meetings.create}>
              <Button type="submit" disabled={isPending} className="min-w-[120px]">
                {isPending ? (
                  <span className="flex items-center gap-2">
                    <CircularProgress value="50" color="primary" loading size="xs" className="w-4 h-4" />
                    {isEdit ? t("AdminMeetings.form.updating") : t("AdminMeetings.form.creating")}
                  </span>
                ) : (
                  t("AdminMeetings.form.submit")
                )}
              </Button>
            </Can>
          </div>
        </form>
      </Card>
      <ToastContainer />
    </>
  );
}
