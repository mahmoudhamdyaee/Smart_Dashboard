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
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { CircularProgress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

function calculateEndTime(startStr, hoursNum) {
  if (!startStr) return "";
  const [hStr, mStr] = startStr.split(":");
  let h = parseInt(hStr, 10);
  const m = mStr || "00";
  if (isNaN(h)) return "";
  h = (h + Number(hoursNum)) % 24;
  return `${h.toString().padStart(2, "0")}:${m}`;
}

export default function AddTeacherAvailabilityModal({
  isOpen,
  onClose,
  selectedTeacher,
  selectedDate,
  addTeacherAvailability,
  loading = false,
  onSlotAdded,
}) {
  const t = useTranslations();
  const locale = t("locale");

  const [teacherId, setTeacherId] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [hours, setHours] = useState(1);
  const [weeklyRecurrence, setWeeklyRecurrence] = useState(false);
  const [formError, setFormError] = useState("");

  const todayStr = new Date().toISOString().split("T")[0];

  useEffect(() => {
    if (isOpen) {
      setTeacherId(selectedTeacher?.value || selectedTeacher?.id || "");
      setDate(selectedDate || todayStr);
      setStartTime("");
      setHours(1);
      setWeeklyRecurrence(false);
      setFormError("");
    }
  }, [isOpen, selectedTeacher, selectedDate, todayStr]);

  const computedEndTime = calculateEndTime(startTime, hours);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!teacherId) {
      setFormError(t("Students.subscribe.selectTeacherError"));
      return;
    }
    if (!date) {
      setFormError(t("Students.subscribe.selectDateError"));
      return;
    }
    if (!startTime) {
      setFormError(t("Students.subscribe.startTimeRequired"));
      return;
    }
    if (!computedEndTime) {
      setFormError(t("Students.subscribe.endTimeRequired"));
      return;
    }

    setFormError("");

    const result = await addTeacherAvailability({
      teacher_id: teacherId,
      date,
      start_time: startTime,
      end_time: computedEndTime,
      weekly_recurrence: weeklyRecurrence,
    });

    if (result?.success) {
      onClose();
      if (onSlotAdded) {
        onSlotAdded({
          teacher_id: teacherId,
          date,
          start_time: startTime,
          end_time: computedEndTime,
        });
      }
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
          <DialogTitle className="ms-2 mb-2 text-lg font-semibold">
            {t("Students.subscribe.addSlotTitle")}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          {formError && (
            <div className="p-3 text-xs bg-destructive/10 text-destructive border border-destructive/20 rounded-md">
              {formError}
            </div>
          )}

          {/* Start Time and Calculated End Time */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label htmlFor="start-time">
                {t("Students.subscribe.startTime")}
              </Label>
              <Input
                id="start-time"
                type="time"
                value={startTime}
                onChange={(e) => {
                  setStartTime(e.target.value);
                  setFormError("");
                }}
                required
                className="bg-background"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="end-time">
                {t("Students.subscribe.endTime")}
              </Label>
              <Input
                id="end-time"
                type="time"
                value={computedEndTime}
                readOnly
                disabled
                className="bg-default-100 cursor-not-allowed opacity-80"
              />
            </div>
          </div>

          {/* Duration Radio Group */}
          <div className="space-y-2">
            <Label>
              {t("Students.subscribe.duration")}
            </Label>
            <RadioGroup
              value={String(hours)}
              onValueChange={(val) => setHours(Number(val))}
              className="flex items-center gap-6"
            >
              <RadioGroupItem value="1" id="duration-1">
                {t("Students.subscribe.oneHour")}
              </RadioGroupItem>
              <RadioGroupItem value="2" id="duration-2">
                {t("Students.subscribe.twoHours")}
              </RadioGroupItem>
            </RadioGroup>
          </div>

          {/* Weekly Recurrence Checkbox */}
          <div className="flex items-center gap-2 pt-1">
            <Checkbox
              id="weekly-recurrence"
              checked={weeklyRecurrence}
              onCheckedChange={(val) => setWeeklyRecurrence(Boolean(val))}
            />
            <Label
              htmlFor="weekly-recurrence"
              className="text-sm font-medium cursor-pointer"
            >
              {t("Students.subscribe.weeklyRecurrence")}
            </Label>
          </div>

          {/* Footer Actions */}
          <DialogFooter
            dir={locale === "ar" ? "rtl" : "ltr"}
            className="pt-4 flex gap-2"
          >
            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <CircularProgress
                    value="50"
                    color="primary"
                    loading
                    size="xs"
                    className="w-4 h-4 mr-2 rtl:ml-2 rtl:mr-0"
                  />
                  {locale === "ar" ? "جاري الإضافة..." : "Adding..."}
                </>
              ) : (
                t("Students.subscribe.saveSlot")
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
            >
              {t("Students.subscribe.cancel")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
