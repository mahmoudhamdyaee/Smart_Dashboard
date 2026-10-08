"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CircularProgress } from "@/components/ui/progress";
import CommonLabel from "@/components/CommonLabel";
import { convertTo24Hour } from "@/app/[locale]/(dashboard)/(Users)/(Students)/(Students)/subscribe-student/[id]/lib/subscribeStudentHelpers";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

// Calculate end_time by adding hours to start_time (HH:mm)
function calculateEndTime(startStr, hoursNum) {
  if (!startStr) return "";
  const [hStr, mStr] = startStr.split(":");
  let h = parseInt(hStr, 10);
  const m = mStr || "00";
  if (isNaN(h)) return "";
  h = (h + Number(hoursNum)) % 24;
  return `${h.toString().padStart(2, "0")}:${m}`;
}

export default function ChangeScheduleDialog({
  isOpen,
  onClose,
  booking,
  changeSchedule,
  onSuccess,
}) {
  const t = useTranslations();
  const locale = t("locale");

  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [hours, setHours] = useState(1);
  const [updating, setUpdating] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    setDate(booking?.date_value);
    const time = convertTo24Hour(booking?.time);
    setStartTime(time);
    setHours(Number(booking?.hours) || 1);
  }, [booking]);

  const computedEndTime = calculateEndTime(startTime, hours);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!booking) return;

    if (!date) {
      setErrorMsg(t("Reservations.scheduleDialog.dateRequired"));
      return;
    }
    if (!startTime) {
      setErrorMsg(t("Reservations.scheduleDialog.startTimeRequired"));
      return;
    }

    setErrorMsg("");
    setUpdating(true);

    try {
      const payload = {
        booking_id: Number(booking.id),
        type: "normal",
        date,
        start_time: startTime,
        end_time: computedEndTime,
      };

      const result = await changeSchedule(payload);
      if (result?.success) {
        onClose();
        if (onSuccess) onSuccess();
      }
    } finally {
      setUpdating(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        size="lg"
        className="sm:max-w-[500px]"
        dir={locale === "ar" ? "rtl" : "ltr"}
      >
        <DialogHeader>
          <DialogTitle className="ms-2 mb-4">
            {t("Reservations.scheduleDialog.title")}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          {errorMsg && (
            <div className="p-3 text-xs bg-destructive/10 text-destructive border border-destructive/20 rounded-md text-end">
              {errorMsg}
            </div>
          )}

          {/* Date */}
          <div className="space-y-1">
            <CommonLabel label={t("Reservations.scheduleDialog.date")}>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="bg-background"
                required
              />
            </CommonLabel>
          </div>

          {/* Start Time and Duration (Hours) */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <CommonLabel label={t("Reservations.scheduleDialog.startTime")}>
                <Input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="bg-background"
                  required
                />
              </CommonLabel>
            </div>

            <div className="space-y-1">
              <CommonLabel label={t("Reservations.scheduleDialog.hours")}>
                <select
                  value={String(hours)}
                  onChange={(e) => setHours(Number(e.target.value))}
                  className="w-full bg-background border border-input rounded-md px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 h-10"
                >
                  <option value="1">
                    {t("Reservations.scheduleDialog.oneHour")}
                  </option>
                  <option value="2">
                    {t("Reservations.scheduleDialog.twoHours")}
                  </option>
                </select>
              </CommonLabel>
            </div>
          </div>

          <DialogFooter dir={locale === "ar" ? "rtl" : "ltr"} className="pt-4">
            <Can permission={permissions.bookings.updateTime}>
              <Button type="submit" disabled={updating}>
                {updating ? (
                  <>
                    <CircularProgress
                      value="50"
                      color="primary"
                      loading
                      size="xs"
                      className="w-4 h-4 mr-2 rtl:ml-2 rtl:mr-0"
                    />
                    {t("Reservations.scheduleDialog.updating")}
                  </>
                ) : (
                  t("Reservations.scheduleDialog.save")
                )}
              </Button>
            </Can>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={updating}
            >
              {t("Reservations.scheduleDialog.cancel")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
