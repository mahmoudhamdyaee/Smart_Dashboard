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
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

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
  const [selectedTeacherId, setSelectedTeacherId] = useState(
    booking?.teacher_id ?? null,
  );
  const [teacherSearch, setTeacherSearch] = useState("");
  const [updating, setUpdating] = useState(false);

  const debouncedTeacherSearch = useDebounce(teacherSearch, 500);

  useEffect(() => {
    if (isOpen && booking) {
      setSelectedTeacherId(booking.teacher_id ?? null);
      setTeacherSearch("");
    }
  }, [booking, isOpen]);

  useEffect(() => {
    if (isOpen) {
      fetchTeachers(debouncedTeacherSearch);
    }
  }, [debouncedTeacherSearch, isOpen]);

  const handleUpdate = async () => {
    if (!booking) return;

    setUpdating(true);
    try {
      const result = await updateBooking(booking.id, selectedTeacherId);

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
          {/* Teacher Select */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-end block">
              {t("Reservations.dialog.teacher")}
            </label>
            <div className="flex items-center gap-2">
              {selectedTeacherId && (
                <Can permission={permissions.bookings.updateUrls}>
                  <Button
                    variant="destructive"
                    onClick={() => {
                      setSelectedTeacherId(null);
                    }}
                    disabled={updating}
                  >
                    {t("Reservations.dialog.removeTeacher")}
                  </Button>
                </Can>
              )}
              <BackendSearchSelect
                label="Teacher"
                value={selectedTeacherId}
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
        </div>

        <DialogFooter dir="rtl" className="flex gap-2">
          <Can permission={permissions.bookings.updateUrls}>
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
          </Can>
          <Button variant="outline" onClick={onClose} disabled={updating}>
            {t("Reservations.dialog.cancel")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
