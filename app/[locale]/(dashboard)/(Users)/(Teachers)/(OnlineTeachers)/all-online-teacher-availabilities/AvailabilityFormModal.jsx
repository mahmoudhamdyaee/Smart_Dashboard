"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { format, parseISO, startOfDay } from "date-fns";
import { CalendarIcon } from "lucide-react";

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
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import DebouncedSelect from "@/components/ui/debounced-select";
import { cn } from "@/lib/utils";

const EASTERN_DIGITS = "٠١٢٣٤٥٦٧٨٩";

export function parseTimeTo24h(timeStr) {
  if (!timeStr) return "";
  const normalized = String(timeStr)
    .replace(/[٠-٩]/g, (d) => EASTERN_DIGITS.indexOf(d))
    .trim();

  const match = normalized.match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(.*)$/);
  if (!match) return "";

  let hours = parseInt(match[1], 10);
  const minutes = match[2];
  const suffix = match[3].trim().toUpperCase();

  if (Number.isNaN(hours) || hours > 23) return "";

  if (suffix) {
    const isPM = suffix === "PM" || suffix.startsWith("م");
    const isAM = suffix === "AM" || suffix.startsWith("ص");
    if (isPM && hours < 12) hours += 12;
    if (isAM && hours === 12) hours = 0;
  }

  return `${String(hours).padStart(2, "0")}:${minutes}`;
}

export function calculateEndTime(startStr, hoursNum) {
  if (!startStr) return "";
  const [hStr, mStr] = startStr.split(":");
  const h = parseInt(hStr, 10);
  if (Number.isNaN(h)) return "";
  return `${String((h + Number(hoursNum)) % 24).padStart(2, "0")}:${mStr || "00"}`;
}

export function computeDurationHours(start24, end24) {
  if (!start24 || !end24) return 1;
  const [sh, sm] = start24.split(":").map(Number);
  const [eh, em] = end24.split(":").map(Number);
  if ([sh, sm, eh, em].some(Number.isNaN)) return 1;
  let diff = eh * 60 + em - (sh * 60 + sm);
  if (diff <= 0) diff += 24 * 60;
  return diff === 120 ? 2 : 1;
}

export default function AvailabilityFormModal({
  isOpen,
  onClose,
  editingItem = null,
  defaultTeacherId = null,
  teachersOptions = [],
  loadingTeachers = false,
  onSearchTeachers,
  onSubmit,
  submitting = false,
}) {
  const t = useTranslations();
  const locale = t("locale");
  const isEdit = Boolean(editingItem);

  const [teacherId, setTeacherId] = useState(null);
  const [date, setDate] = useState(null);
  const [startTime, setStartTime] = useState("");
  const [hours, setHours] = useState(1);
  const [weeklyRecurrence, setWeeklyRecurrence] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setFormError("");
    if (editingItem) {
      const parsedStart = parseTimeTo24h(editingItem.start_time);
      const parsedEnd = parseTimeTo24h(editingItem.end_time);
      setTeacherId(editingItem.teacher_id || null);
      setDate(editingItem.date ? parseISO(editingItem.date) : null);
      setStartTime(parsedStart);
      setHours(computeDurationHours(parsedStart, parsedEnd));
      setWeeklyRecurrence(false);
    } else {
      setTeacherId(defaultTeacherId || null);
      setDate(new Date());
      setStartTime("");
      setHours(1);
      setWeeklyRecurrence(false);
    }
  }, [isOpen, editingItem, defaultTeacherId]);

  const computedEndTime = calculateEndTime(startTime, hours);
  const isNextDay = Boolean(startTime && computedEndTime && computedEndTime <= startTime);
  const today = startOfDay(new Date());

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isEdit && !teacherId) {
      setFormError(t("TeacherAvailabilities.form.teacherRequired"));
      return;
    }
    if (!date) {
      setFormError(t("TeacherAvailabilities.form.dateRequired"));
      return;
    }
    if (startOfDay(date) < today) {
      setFormError(t("TeacherAvailabilities.form.datePastError"));
      return;
    }
    if (!startTime || !computedEndTime) {
      setFormError(t("TeacherAvailabilities.form.timeRequired"));
      return;
    }

    setFormError("");
    const formattedDate = format(date, "yyyy-MM-dd");
    const payload = isEdit
      ? {
          date: formattedDate,
          start_time: startTime,
          end_time: computedEndTime,
        }
      : {
          teacher_id: Number(teacherId),
          date: formattedDate,
          start_time: startTime,
          end_time: computedEndTime,
          weekly_recurrence: Boolean(weeklyRecurrence),
        };

    const result = await onSubmit(payload);
    if (result?.success) {
      onClose();
    } else if (result?.message) {
      setFormError(result.message);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        size="lg"
        className="sm:max-w-[500px]"
        dir={locale === "ar" ? "rtl" : "ltr"}
      >
        <DialogHeader>
          <DialogTitle className="ms-2 mb-2 text-lg font-semibold">
            {isEdit
              ? t("TeacherAvailabilities.form.editTitle")
              : t("TeacherAvailabilities.form.createTitle")}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          {formError && (
            <div className="p-3 text-xs bg-destructive/10 text-destructive border border-destructive/20 rounded-md">
              {formError}
            </div>
          )}

          {/* Teacher */}
          <div className="space-y-1">
            <Label>{t("TeacherAvailabilities.form.teacher")}</Label>
            {isEdit ? (
              <Input
                value={editingItem?.teacher_name || "-"}
                readOnly
                disabled
                className="bg-default-100 cursor-not-allowed opacity-80"
              />
            ) : (
              <DebouncedSelect
                isClearable
                isSearchable
                name="teacher_id"
                placeholder={t("TeacherAvailabilities.filterTeacher")}
                options={teachersOptions}
                loading={loadingTeachers}
                onSearch={onSearchTeachers}
                value={teacherId}
                onValueChange={(val) => {
                  setTeacherId(val);
                  setFormError("");
                }}
              />
            )}
          </div>

          {/* Date */}
          <div className="space-y-1">
            <Label>{t("TeacherAvailabilities.form.date")}</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  className={cn(
                    "justify-start text-start font-normal w-full h-[38px] border-default-300",
                    !date && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="me-2 h-4 w-4 shrink-0" />
                  <span className="truncate">
                    {date
                      ? format(date, "yyyy-MM-dd")
                      : t("TeacherAvailabilities.filterDate")}
                  </span>
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={(selected) => {
                    setDate(selected || null);
                    setFormError("");
                  }}
                  disabled={(d) => startOfDay(d) < today}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* Start Time & Computed End Time */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label htmlFor="availability-start-time">
                {t("TeacherAvailabilities.form.startTime")}
              </Label>
              <Input
                id="availability-start-time"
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
              <Label htmlFor="availability-end-time">
                {t("TeacherAvailabilities.form.endTime")}
                {isNextDay && (
                  <span className="ms-1 text-xs font-normal text-muted-foreground">
                    {t("TeacherAvailabilities.form.nextDay")}
                  </span>
                )}
              </Label>
              <Input
                id="availability-end-time"
                type="time"
                value={computedEndTime}
                readOnly
                disabled
                className="bg-default-100 cursor-not-allowed opacity-80"
              />
            </div>
          </div>

          {/* Duration (backend requires exactly 60 or 120 minutes) */}
          <div className="space-y-2">
            <Label>{t("TeacherAvailabilities.form.duration")}</Label>
            <RadioGroup
              value={String(hours)}
              onValueChange={(val) => setHours(Number(val))}
              className="flex items-center gap-6"
            >
              <RadioGroupItem value="1" id="availability-duration-1">
                {t("TeacherAvailabilities.form.oneHour")}
              </RadioGroupItem>
              <RadioGroupItem value="2" id="availability-duration-2">
                {t("TeacherAvailabilities.form.twoHours")}
              </RadioGroupItem>
            </RadioGroup>
          </div>

          {/* Weekly Recurrence (Create only) */}
          {!isEdit && (
            <div className="flex items-center gap-2 pt-1">
              <Checkbox
                id="availability-weekly-recurrence"
                checked={weeklyRecurrence}
                onCheckedChange={(val) => setWeeklyRecurrence(Boolean(val))}
              />
              <Label
                htmlFor="availability-weekly-recurrence"
                className="text-sm font-medium cursor-pointer"
              >
                {t("TeacherAvailabilities.form.weeklyRecurrence")}
              </Label>
            </div>
          )}

          <DialogFooter
            dir={locale === "ar" ? "rtl" : "ltr"}
            className="pt-4 flex gap-2"
          >
            <Button type="submit" disabled={submitting}>
              {submitting ? (
                <>
                  <CircularProgress
                    value="50"
                    color="primary"
                    loading
                    size="xs"
                    className="w-4 h-4 me-2"
                  />
                  {t("TeacherAvailabilities.form.saving")}
                </>
              ) : (
                t("TeacherAvailabilities.form.save")
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={submitting}
            >
              {t("TeacherAvailabilities.form.cancel")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
