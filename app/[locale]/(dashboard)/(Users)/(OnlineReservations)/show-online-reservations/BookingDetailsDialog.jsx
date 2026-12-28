"use client";

import { useTranslations } from "next-intl";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  GraduationCap,
  HelpCircle,
  Phone,
  ShieldCheck,
  Trash2,
  User,
  UserCheck,
  Video,
} from "lucide-react";

function renderInvoiceBadge(isWithoutInvoice, t) {
  if (isWithoutInvoice === true) {
    return (
      <Badge
        color="warning"
        variant="soft"
        className="gap-1 whitespace-nowrap font-medium border-amber-500/30 bg-amber-50 text-amber-700 hover:text-amber-700 dark:bg-amber-500/10 dark:text-amber-300"
      >
        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
        {t("Reservations.table.invoiceWithoutInvoice")}
      </Badge>
    );
  }

  if (isWithoutInvoice === false) {
    return (
      <Badge
        color="success"
        variant="soft"
        className="gap-1 whitespace-nowrap font-medium border-emerald-500/30 bg-emerald-50 text-emerald-700 hover:text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
      >
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
        {t("Reservations.table.invoiceWithInvoice")}
      </Badge>
    );
  }

  return (
    <Badge
      color="secondary"
      variant="soft"
      className="gap-1 whitespace-nowrap font-medium border-slate-300/60 bg-slate-100 text-slate-600 hover:text-slate-600 dark:border-slate-600/40 dark:bg-slate-800 dark:text-slate-300"
    >
      <HelpCircle className="h-3.5 w-3.5 shrink-0" />
      {t("Reservations.table.invoiceUnspecified")}
    </Badge>
  );
}

function getBookingSourceLabel(booking, t) {
  if (booking?.booked_by_type === "admin") {
    const adminName = booking?.booked_by_admin_name;
    return adminName
      ? `${t("Reservations.detailsDialog.sourceAdmin")}: ${adminName}`
      : t("Reservations.detailsDialog.sourceAdmin");
  }
  if (booking?.booked_by_type === "student") {
    return t("Reservations.detailsDialog.sourceStudent");
  }
  return t("Reservations.detailsDialog.sourceUnspecified");
}

function InfoRow({ label, children }) {
  return (
    <div className="flex items-center justify-between gap-3 py-1.5 text-sm">
      <span className="text-muted-foreground shrink-0">{label}</span>
      <div className="font-medium text-foreground text-end break-words">
        {children}
      </div>
    </div>
  );
}

export default function BookingDetailsDialog({
  isOpen,
  onClose,
  booking,
  onCancelRequest,
}) {
  const t = useTranslations();

  if (!booking) return null;

  const isSettled = Boolean(booking.is_settlement || booking.is_settlement_2);
  const bookedAt = booking.booked_at_formatted || booking.booked_at || "—";
  const paidAt =
    booking.paid_at_formatted ||
    booking.paid_at ||
    t("Reservations.detailsDialog.notRecorded");

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        size="2xl"
        dir={t("locale") === "ar" ? "rtl" : "ltr"}
        className="max-h-[90vh] overflow-y-auto text-start"
      >
        <DialogHeader className="text-start sm:text-start">
          <DialogTitle className="flex items-center gap-2 text-lg">
            <FileText className="h-5 w-5 text-primary shrink-0" />
            <span>{t("Reservations.detailsDialog.title")}</span>
            <Badge variant="outline" className="font-mono text-xs">
              #{booking.id}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-1">
          {/* Booking Info Section */}
          <section className="rounded-lg border bg-card p-4">
            <div className="mb-3 flex items-center gap-2 border-b pb-2">
              <CreditCard className="h-4 w-4 text-primary shrink-0" />
              <h4 className="text-sm font-semibold text-foreground">
                {t("Reservations.detailsDialog.bookingInfo")}
              </h4>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1">
              <InfoRow label={t("Reservations.detailsDialog.bookingId")}>
                <span className="font-mono">#{booking.id}</span>
              </InfoRow>
              <InfoRow label={t("Reservations.detailsDialog.invoiceStatus")}>
                {renderInvoiceBadge(booking.is_without_invoice, t)}
              </InfoRow>
              <InfoRow label={t("Reservations.detailsDialog.settlementStatus")}>
                <Badge
                  color={isSettled ? "success" : "secondary"}
                  variant="soft"
                  className="gap-1 whitespace-nowrap font-medium"
                >
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                  {isSettled
                    ? t("Reservations.detailsDialog.settled")
                    : t("Reservations.detailsDialog.notSettled")}
                </Badge>
              </InfoRow>
              <InfoRow label={t("Reservations.detailsDialog.bookingSource")}>
                <span className="inline-flex items-center gap-1.5">
                  <UserCheck className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  {getBookingSourceLabel(booking, t)}
                </span>
              </InfoRow>
              <InfoRow label={t("Reservations.detailsDialog.bookedAt")}>
                <span className="text-xs sm:text-sm">{bookedAt}</span>
              </InfoRow>
              <InfoRow label={t("Reservations.detailsDialog.paidAt")}>
                <span
                  className={
                    booking.paid_at_formatted || booking.paid_at
                      ? "text-xs sm:text-sm text-emerald-700 dark:text-emerald-300"
                      : "text-xs sm:text-sm text-muted-foreground"
                  }
                >
                  {paidAt}
                </span>
              </InfoRow>
            </div>
          </section>

          {/* Participants Section */}
          <section className="rounded-lg border bg-card p-4">
            <div className="mb-3 flex items-center gap-2 border-b pb-2">
              <User className="h-4 w-4 text-primary shrink-0" />
              <h4 className="text-sm font-semibold text-foreground">
                {t("Reservations.detailsDialog.participants")}
              </h4>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-md bg-muted/40 p-3 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <GraduationCap className="h-3.5 w-3.5 shrink-0" />
                  {t("Reservations.detailsDialog.student")}
                </div>
                <p className="text-sm font-semibold text-foreground">
                  {booking.user_name || "—"}
                </p>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Phone className="h-3.5 w-3.5 shrink-0" />
                  <span dir="ltr">{booking.user_phone || "—"}</span>
                </div>
                {booking.user_grade && (
                  <p className="text-xs text-muted-foreground">
                    {t("Reservations.detailsDialog.grade")}:{" "}
                    <span className="text-foreground font-medium">
                      {booking.user_grade}
                    </span>
                  </p>
                )}
              </div>

              <div className="rounded-md bg-muted/40 p-3 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <UserCheck className="h-3.5 w-3.5 shrink-0" />
                  {t("Reservations.detailsDialog.teacher")}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <p className="text-sm font-semibold text-foreground">
                    {booking.teacher_name || "—"}
                  </p>
                  {(booking.is_deleted || booking.teacher_is_deleted || booking.deleted_at) && (
                    <Badge
                      color="destructive"
                      variant="soft"
                      className="text-[11px] whitespace-nowrap"
                    >
                      {t("Teachers.deletedBadge")}
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Phone className="h-3.5 w-3.5 shrink-0" />
                  <span dir="ltr">{booking.teacher_phone || "—"}</span>
                </div>
                {booking.course && (
                  <p className="text-xs text-muted-foreground">
                    {t("Reservations.detailsDialog.course")}:{" "}
                    <span className="text-foreground font-medium">
                      {booking.course}
                    </span>
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Schedule & Recording Section */}
          <section className="rounded-lg border bg-card p-4">
            <div className="mb-3 flex items-center gap-2 border-b pb-2">
              <CalendarDays className="h-4 w-4 text-primary shrink-0" />
              <h4 className="text-sm font-semibold text-foreground">
                {t("Reservations.detailsDialog.scheduleAndRecording")}
              </h4>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1">
              <InfoRow label={t("Reservations.detailsDialog.date")}>
                {booking.date || "—"}
              </InfoRow>
              <InfoRow label={t("Reservations.detailsDialog.time")}>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  {booking.time || "—"}
                </span>
              </InfoRow>
              <InfoRow label={t("Reservations.detailsDialog.duration")}>
                <Badge variant="outline" className="font-medium">
                  {t("Reservations.detailsDialog.hoursLabel", {
                    count: booking.hours ?? 0,
                  })}
                </Badge>
              </InfoRow>
              <InfoRow label={t("Reservations.detailsDialog.recordingStatus")}>
                <Badge
                  color={booking.is_record ? "success" : "secondary"}
                  variant="soft"
                  className="font-medium"
                >
                  {booking.is_record
                    ? t("Reservations.table.recordingEnabled")
                    : t("Reservations.table.recordingDisabled")}
                </Badge>
              </InfoRow>
              <InfoRow label={t("Reservations.detailsDialog.recordingMode")}>
                <span className="inline-flex items-center gap-1.5">
                  <Video className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  {!booking.is_record
                    ? t("Reservations.table.recordingDisabled")
                    : booking.record_video
                      ? t("Reservations.table.videoAndAudio")
                      : t("Reservations.table.audioOnly")}
                </span>
              </InfoRow>
            </div>
          </section>
        </div>

        <DialogFooter className="flex flex-col-reverse sm:flex-row sm:justify-between gap-2 pt-2 border-t">
          <div>
            {booking.can_cancel && (
              <Can permission={permissions.bookings.bookLesson}>
                <Button
                  type="button"
                  variant="soft"
                  color="destructive"
                  size="sm"
                  className="gap-1.5"
                  onClick={() => onCancelRequest?.(booking)}
                >
                  <Trash2 className="h-4 w-4" />
                  {t("Reservations.detailsDialog.cancelBooking")}
                </Button>
              </Can>
            )}
          </div>
          <Button type="button" variant="outline" onClick={onClose}>
            {t("Reservations.detailsDialog.close")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
