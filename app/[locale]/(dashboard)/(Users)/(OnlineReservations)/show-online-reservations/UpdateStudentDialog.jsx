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
import { useState, useEffect, useMemo } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function UpdateStudentDialog({
  isOpen,
  onClose,
  booking,
  updateBookingStudent,
  students,
  loadingStudents,
  fetchStudents,
  onSuccess,
}) {
  const t = useTranslations();
  const [selectedStudentId, setSelectedStudentId] = useState(
    booking?.user_id ?? null,
  );
  const [studentSearch, setStudentSearch] = useState("");
  const [updating, setUpdating] = useState(false);

  const debouncedStudentSearch = useDebounce(studentSearch, 500);

  useEffect(() => {
    if (isOpen && booking) {
      setSelectedStudentId(booking.user_id ?? null);
      setStudentSearch("");
    }
  }, [booking, isOpen]);

  useEffect(() => {
    if (isOpen) {
      fetchStudents(debouncedStudentSearch);
    }
  }, [debouncedStudentSearch, isOpen]);

  const studentOptions = useMemo(() => {
    const list = students || [];
    if (
      !debouncedStudentSearch &&
      booking?.user_id &&
      booking?.user_name &&
      !list.some((s) => String(s.id) === String(booking.user_id))
    ) {
      return [{ id: booking.user_id, name: booking.user_name }, ...list];
    }
    return list;
  }, [students, booking, debouncedStudentSearch]);

  const handleUpdate = async () => {
    if (!booking || !selectedStudentId) return;

    setUpdating(true);
    try {
      const result = await updateBookingStudent(booking.id, selectedStudentId);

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
            {t("Reservations.studentDialog.title")}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Student Select */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-end block">
              {t("Reservations.studentDialog.student")}
            </label>
            <BackendSearchSelect
              label="Student"
              value={selectedStudentId}
              placeholder={
                booking?.user_name || t("Reservations.studentDialog.selectStudent")
              }
              searchPlaceholder={t("Reservations.studentDialog.searchStudent")}
              options={studentOptions}
              loading={loadingStudents}
              onSearchChange={(val) => {
                setStudentSearch(val);
              }}
              onValueChange={(val) => setSelectedStudentId(val)}
            />
          </div>
        </div>

        <DialogFooter dir="rtl" className="flex gap-2">
          <Can permission={permissions.bookings.updateUrls}>
            <Button
              onClick={handleUpdate}
              disabled={updating || !selectedStudentId}
            >
              {updating ? (
                <>
                  <CircularProgress
                    value="50"
                    color="primary"
                    loading
                    size="xs"
                    className="w-4 h-4 mr-2"
                  />
                  {t("Reservations.studentDialog.updating")}
                </>
              ) : (
                t("Reservations.studentDialog.update")
              )}
            </Button>
          </Can>
          <Button variant="outline" onClick={onClose} disabled={updating}>
            {t("Reservations.studentDialog.cancel")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
