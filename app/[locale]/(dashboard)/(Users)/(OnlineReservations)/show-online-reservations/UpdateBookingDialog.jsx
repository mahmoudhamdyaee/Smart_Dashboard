"use client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CircularProgress } from "@/components/ui/progress";
import BackendSearchSelect from "@/components/ui/backend-search-select";
import { useTranslations } from "next-intl";
import { useState, useEffect } from "react";
import { useDebounce } from "@/hooks/useDebounce";

export default function UpdateBookingDialog({
  isOpen,
  onClose,
  booking,
  updateBooking,
  teachers,
  loadingTeachers,
  fetchTeachers,
  onSuccess,
}) {
  const t = useTranslations();
  const [newUrl, setNewUrl] = useState("");
  const [selectedTeacherId, setSelectedTeacherId] = useState(null);
  const [teacherSearch, setTeacherSearch] = useState("");
  const [updating, setUpdating] = useState(false);

  // Initialize form when booking changes
  useEffect(() => {
    if (booking) {
      setNewUrl(booking.meeting || "");
      setSelectedTeacherId(null);
      setTeacherSearch("");
    }
  }, [booking]);

  const debouncedTeacherSearch = useDebounce(teacherSearch, 500);
  useEffect(() => {
    if (isOpen) {
      fetchTeachers(debouncedTeacherSearch);
    }
  }, [debouncedTeacherSearch, isOpen]);

  const handleUpdate = async () => {
    if (!booking) return;

    setUpdating(true);
    try {
      const result = await updateBooking(
        booking.id,
        selectedTeacherId,
        newUrl || null,
      );

      if (result.success) {
        onClose();
        onSuccess();
      }
    } finally {
      setUpdating(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle className="text-end mr-4 mb-4">
            {t("Reservations.dialog.title")}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* URL Input */}
          <div className="space-y-2">
            <label className="text-sm block text-end font-medium">
              {t("Reservations.dialog.meetingUrl")}
            </label>
            <input
              type="text"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder={t("Reservations.dialog.meetingUrlPlaceholder")}
              className="w-full p-2 border rounded outline-none"
            />
          </div>

          {/* Teacher Select */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-end block">
              {t("Reservations.dialog.teacher")}
            </label>
            <BackendSearchSelect
              label="Teacher"
              placeholder={t("Reservations.dialog.selectTeacher")}
              searchPlaceholder={t("Reservations.dialog.searchTeacher")}
              options={teachers || []}
              loading={loadingTeachers}
              onSearchChange={(val) => {
                setTeacherSearch(val);
              }}
              onValueChange={(val) => setSelectedTeacherId(val)}
            />
          </div>
        </div>

        <DialogFooter dir="rtl">
          <Button onClick={handleUpdate} disabled={updating}>
            {updating ? (
              <>
                <CircularProgress
                  value="50"
                  color="primary"
                  loading
                  size="xs"
                  className="w-4 h-4 mr-2"
                />
                {t("Reservations.dialog.updating")}
              </>
            ) : (
              t("Reservations.dialog.update")
            )}
          </Button>
                <Button variant="outline" onClick={onClose} disabled={updating}>
                  {t("Reservations.dialog.cancel")}
                </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
