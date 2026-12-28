"use client";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useOnlinePackageBookingsHook } from "../../hooks/useOnlinePackageBookings";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  HelpCircle,
  ShieldCheck,
  Trash2,
  UserCheck,
  Wallet,
} from "lucide-react";
import { Icon } from "@iconify/react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import CommonPagination from "@/components/CommonPagination";
import { CircularProgress } from "@/components/ui/progress";
import UpdatingTeacher from "./UpdatingTeacher";
import { useLiveClassToken } from "../../hooks/useLiveClassToken";
import LiveClassActions from "@/components/live-class/LiveClassActions";
import SessionAttendanceButton from "@/components/live-class/SessionAttendanceButton";
import { Switch } from "@/components/ui/switch";
import Can, { useCan } from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function ShowOnlinePackageBooking({ params }) {
  const { id } = params;
  const t = useTranslations();
  const router = useRouter();
  const { can, canAny } = useCan();
  const [page, setPage] = useState(1);
  const [isEditTeacher, setIsEditTeacher] = useState(false);
  const [loadingItemId, setLoadingItemId] = useState(null);
  const [togglingVideoItemId, setTogglingVideoItemId] = useState(null);
  const [togglingRecordItemId, setTogglingRecordItemId] = useState(null);
  const [togglingPackageRecord, setTogglingPackageRecord] = useState(false);
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  const { getLiveClassToken } = useLiveClassToken();

  const handleMeetingClick = async (
    bookingId,
    bookingType = "package_item",
  ) => {
    setLoadingItemId(bookingId);
    await getLiveClassToken({ bookingId, bookingType });
    setLoadingItemId(null);
  };

  const {
    currentData,
    loading,
    isPending,
    pagination,
    getCurrentData,
    updateBookingTeacher,
    togglePackageItemRecordVideo,
    togglePackageItemRecord,
    togglePackageRecord,
    cancelPackageBooking,
  } = useOnlinePackageBookingsHook();

  const handleToggleItemRecordVideo = async (itemId, checked) => {
    setTogglingVideoItemId(itemId);
    try {
      await togglePackageItemRecordVideo(itemId, checked);
    } finally {
      setTogglingVideoItemId(null);
    }
  };

  const handleToggleItemRecord = async (itemId, checked) => {
    setTogglingRecordItemId(itemId);
    try {
      await togglePackageItemRecord(itemId, checked);
    } finally {
      setTogglingRecordItemId(null);
    }
  };

  const handleTogglePackageRecord = async (checked) => {
    setTogglingPackageRecord(true);
    try {
      await togglePackageRecord(id, checked);
    } finally {
      setTogglingPackageRecord(false);
    }
  };

  useEffect(() => {
    getCurrentData(id);
  }, [id]);

  const handleSaveTeacher = async (selectedTeacherId) => {
    const res = await updateBookingTeacher(id, selectedTeacherId);
    if (res?.success) {
      getCurrentData(id);
      setIsEditTeacher(false);
    }
  };

  const handleConfirmCancel = async (e) => {
    e.preventDefault();
    if (isCancelling) return;
    setIsCancelling(true);
    const result = await cancelPackageBooking(id);
    setIsCancelling(false);
    if (result?.success) {
      setIsCancelDialogOpen(false);
      router.push(`/${t("locale")}/show-online-packages-bookings`);
    }
  };

  const renderInvoiceStatusBadge = (isWithoutInvoice) => {
    if (isWithoutInvoice === true) {
      return (
        <Badge
          color="warning"
          variant="soft"
          className="gap-1 whitespace-nowrap font-medium border-amber-500/30 bg-amber-50 text-amber-700 hover:text-amber-700 dark:bg-amber-500/10 dark:text-amber-300"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          {t("OnlinePackageBookings.invoiceStatus.withoutInvoice")}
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
          {t("OnlinePackageBookings.invoiceStatus.withInvoice")}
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
        {t("OnlinePackageBookings.invoiceStatus.unspecified")}
      </Badge>
    );
  };

  const getBookingSourceLabel = (booking) => {
    if (booking?.booked_by_type === "admin") {
      return booking.booked_by_admin_name
        ? `${t("OnlinePackageBookings.metadata.sourceAdmin")}: ${booking.booked_by_admin_name}`
        : t("OnlinePackageBookings.metadata.sourceAdmin");
    }
    if (booking?.booked_by_type === "student") {
      return t("OnlinePackageBookings.metadata.sourceStudent");
    }
    return t("OnlinePackageBookings.metadata.sourceUnspecified");
  };

  const columns = [
    {
      key: "day_date",
      label: t("OnlinePackageBookings.view.dayDate"),
    },
    { key: "teacher", label: t("OnlinePackageBookings.view.TeacherName") },
    { key: "from_time", label: t("OnlinePackageBookings.view.fromTime") },
    { key: "to_time", label: t("OnlinePackageBookings.view.toTime") },
    { key: "attendance", label: t("attendance.column") },
    can(permissions.meetings.generateToken) && {
      key: "url",
      label: t("OnlinePackageBookings.view.url"),
    },

    can(permissions.onlinePackageBookings.recordVideo) && {
      key: "is_record",
      label: t("OnlinePackageBookings.view.isRecord"),
    },

    can(permissions.onlinePackageBookings.recordVideo) && {
      key: "record_video",
      label: t("OnlinePackageBookings.view.recordVideo"),
    },
    canAny([
      permissions.recordings.view,
      permissions.onlinePackageBookings.updateItem,
      permissions.meetings.generateToken,
    ]) && {
      key: "action",
      label: t("OnlinePackageBookings.view.action"),
    },
  ].filter(Boolean);

  return (
    <section className="py-6">
      {!loading && currentData && (
        <Card className="mb-6">
          <div className="px-6 py-8">
            <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
              <h3 className="text-2xl font-medium text-default-800">
                {t("OnlinePackageBookings.view.title")}
              </h3>
            </div>
            <hr className="mb-4" />
            <div className="grid grid-cols-1 gap-4">
              <div className="flex items-center gap-4">
                <span className="font-semibold">
                  {t("OnlinePackageBookings.view.PackageName")}:
                </span>
                <span>{currentData?.package_name || "---"}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-semibold">
                  {t("OnlinePackageBookings.view.courseName")}:
                </span>
                <span>{currentData?.course_name || "---"}</span>
              </div>
              <UpdatingTeacher
                teacherName={currentData?.teacher || "---"}
                isEditTeacher={isEditTeacher}
                setIsEditTeacher={setIsEditTeacher}
                handleSaveTeacher={handleSaveTeacher}
                isPending={isPending}
              />
              <div className="flex items-center gap-4">
                <span className="font-semibold">
                  {t("OnlinePackageBookings.view.platformProfit")}:
                </span>
                <span>{currentData?.platform_profit ?? 0}</span>
              </div>
              <div className="flex items-center gap-4 flex-wrap">
                <span className="font-semibold">
                  {t("OnlinePackageBookings.view.StudentName")}:
                </span>
                {currentData?.users?.map((user, i) => (
                  <span key={user.id}>
                    {i > 0 && " - "}
                    {user.name} ( {user.phone} )
                  </span>
                ))}
              </div>
              {can(permissions.onlinePackageBookings.recordVideo) && (
                <div className="flex items-center gap-4">
                  <span className="font-semibold">
                    {t("OnlinePackageBookings.view.packageRecording")}:
                  </span>
                  <div className="flex items-center gap-2">
                    <Switch
                      size="sm"
                      disabled={togglingPackageRecord}
                      checked={Boolean(currentData?.is_record)}
                      onCheckedChange={handleTogglePackageRecord}
                      title={t(
                        "OnlinePackageBookings.view.packageRecordingNote",
                      )}
                    />
                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                      {currentData?.is_record
                        ? t("OnlinePackageBookings.view.recordingEnabled")
                        : t("OnlinePackageBookings.view.recordingDisabled")}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </Card>
      )}

      {!loading && currentData && (
        <Card className="mb-6">
          <div className="px-6 py-6">
            <div className="flex justify-between items-center mb-4 flex-wrap gap-3">
              <div className="flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-primary shrink-0" />
                <h3 className="text-lg font-semibold text-default-800">
                  {t("OnlinePackageBookings.metadata.title")}
                </h3>
              </div>
              {currentData.can_cancel && (
                <Can permission={permissions.onlinePackageBookings.updateItem}>
                  <Button
                    type="button"
                    variant="soft"
                    color="destructive"
                    size="sm"
                    className="gap-1.5"
                    onClick={() => setIsCancelDialogOpen(true)}
                  >
                    <Trash2 className="h-4 w-4" />
                    {t("OnlinePackageBookings.metadata.cancelBooking")}
                  </Button>
                </Can>
              )}
            </div>
            <hr className="mb-4" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="rounded-lg border bg-muted/30 p-3 space-y-1.5">
                <span className="text-xs font-medium text-muted-foreground">
                  {t("OnlinePackageBookings.metadata.invoiceStatus")}
                </span>
                <div>
                  {renderInvoiceStatusBadge(currentData.is_without_invoice)}
                </div>
              </div>

              <div className="rounded-lg border bg-muted/30 p-3 space-y-1.5">
                <span className="text-xs font-medium text-muted-foreground">
                  {t("OnlinePackageBookings.metadata.settlementStatus")}
                </span>
                <div>
                  <Badge
                    color={
                      currentData.is_settlement || currentData.is_settlement_2
                        ? "success"
                        : "secondary"
                    }
                    variant="soft"
                    className="gap-1 whitespace-nowrap font-medium"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                    {currentData.is_settlement || currentData.is_settlement_2
                      ? t("OnlinePackageBookings.metadata.settled")
                      : t("OnlinePackageBookings.metadata.notSettled")}
                  </Badge>
                </div>
              </div>

              <div className="rounded-lg border bg-muted/30 p-3 space-y-1.5">
                <span className="text-xs font-medium text-muted-foreground">
                  {t("OnlinePackageBookings.metadata.bookingSource")}
                </span>
                <div className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                  <UserCheck className="h-4 w-4 text-muted-foreground shrink-0" />
                  <span>{getBookingSourceLabel(currentData)}</span>
                </div>
              </div>

              <div className="rounded-lg border bg-muted/30 p-3 space-y-1.5">
                <span className="text-xs font-medium text-muted-foreground">
                  {t("OnlinePackageBookings.metadata.bookedAt")}
                </span>
                <div className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                  <CalendarClock className="h-4 w-4 text-muted-foreground shrink-0" />
                  <span>
                    {currentData.booked_at_formatted ||
                      currentData.booked_at ||
                      currentData.created_at ||
                      "—"}
                  </span>
                </div>
              </div>

              <div className="rounded-lg border bg-muted/30 p-3 space-y-1.5">
                <span className="text-xs font-medium text-muted-foreground">
                  {t("OnlinePackageBookings.metadata.paidAt")}
                </span>
                <div className="flex items-center gap-1.5 text-sm font-medium">
                  <Wallet className="h-4 w-4 text-muted-foreground shrink-0" />
                  <span
                    className={
                      currentData.paid_at_formatted || currentData.paid_at
                        ? "text-emerald-700 dark:text-emerald-300"
                        : "text-muted-foreground"
                    }
                  >
                    {currentData.paid_at_formatted ||
                      currentData.paid_at ||
                      t("OnlinePackageBookings.metadata.notRecorded")}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}
      <Card>
        <div className="flex justify-between items-center text-2xl font-medium text-default-800 p-4">
          <h3>{t("OnlinePackageBookings.title")}</h3>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((column) => (
                <TableHead key={column.key}>{column.label}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="text-center">
                  <div className="flex justify-center items-center h-[277px]">
                    <CircularProgress
                      value="50"
                      color="primary"
                      loading
                      size="xs"
                      className="w-8 h-8"
                    />
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              currentData?.items?.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.day_date}
                  </TableCell>
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.teacher || "---"}
                    <br />
                    <span className="text-xs text-muted-foreground">
                      {item?.teacher_phone}
                    </span>
                  </TableCell>
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.from_time}
                  </TableCell>
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.to_time}
                  </TableCell>
                  <TableCell className="font-medium text-card-foreground/80">
                    <SessionAttendanceButton
                      attendance={item.attendance}
                      sessionTitle={[
                        currentData?.package_name || currentData?.course_name,
                        item.day_date,
                        item.from_time && item.to_time
                          ? `${item.from_time} - ${item.to_time}`
                          : null,
                      ]
                        .filter(Boolean)
                        .join(" • ")}
                    />
                  </TableCell>
                  <Can permission={permissions.meetings.generateToken}>
                    <TableCell className="font-medium text-card-foreground/80">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          handleMeetingClick(item.id, "package_item")
                        }
                        disabled={loadingItemId === item.id}
                        className="flex items-center gap-2"
                      >
                        {loadingItemId === item.id ? (
                          <CircularProgress
                            value="50"
                            color="primary"
                            loading
                            size="xs"
                            className="w-4 h-4"
                          />
                        ) : (
                          <ExternalLink className="w-4 h-4" />
                        )}
                        {t("OnlinePackageBookings.view.url")}
                      </Button>
                    </TableCell>
                  </Can>
                  {can(permissions.onlinePackageBookings.recordVideo) && (
                    <TableCell className="font-medium text-card-foreground/80">
                      <div className="flex items-center gap-2">
                        <Switch
                          size="sm"
                          disabled={togglingRecordItemId === item.id}
                          checked={Boolean(item.is_record)}
                          onCheckedChange={(checked) =>
                            handleToggleItemRecord(item.id, checked)
                          }
                          title={t("OnlinePackageBookings.view.isRecordNote")}
                        />
                        <span className="text-xs text-muted-foreground whitespace-nowrap">
                          {item.is_record
                            ? t("OnlinePackageBookings.view.recordingEnabled")
                            : t("OnlinePackageBookings.view.recordingDisabled")}
                        </span>
                      </div>
                    </TableCell>
                  )}
                  {can(permissions.onlinePackageBookings.recordVideo) && (
                    <TableCell className="font-medium text-card-foreground/80">
                      <div className="flex items-center gap-2">
                        <Switch
                          size="sm"
                          disabled={
                            togglingVideoItemId === item.id || !item.is_record
                          }
                          checked={Boolean(item.record_video)}
                          onCheckedChange={(checked) =>
                            handleToggleItemRecordVideo(item.id, checked)
                          }
                          title={
                            !item.is_record
                              ? t(
                                  "OnlinePackageBookings.view.enableRecordingFirst",
                                )
                              : t("OnlinePackageBookings.view.recordVideoNote")
                          }
                        />
                        <span className="text-xs text-muted-foreground whitespace-nowrap">
                          {!item.is_record
                            ? t("OnlinePackageBookings.view.recordingDisabled")
                            : item.record_video
                              ? t("OnlinePackageBookings.view.videoAndAudio")
                              : t("OnlinePackageBookings.view.audioOnly")}
                        </span>
                      </div>
                    </TableCell>
                  )}
                  {canAny([
                    permissions.recordings.view,
                    permissions.onlinePackageBookings.updateItem,
                    permissions.meetings.generateToken,
                  ]) && (
                    <TableCell className="ltr:pr-5 rtl:pl-5">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            size="icon"
                            color="secondary"
                            className="h-7 rounded-full bg-transparent w-7 data-[state=open]:bg-primary data-[state=open]:text-primary-foreground"
                          >
                            <Icon
                              icon="heroicons:ellipsis-horizontal"
                              className="h-6 w-6"
                            />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" avoidCollisions>
                          <DropdownMenuLabel>
                            {t("OnlinePackage.table.ActionCenter.title")}
                          </DropdownMenuLabel>
                          <DropdownMenuSeparator />

                          <Can permission={permissions.recordings.view}>
                            <DropdownMenuItem
                              onClick={() =>
                                router.push(
                                  `/${t(
                                    "locale",
                                  )}/show-online-packages-bookings/${id}/recordings/${item.id}`,
                                )
                              }
                            >
                              <Icon
                                icon="heroicons:video-camera"
                                className="h-4 w-4 mx-2"
                              />
                              {t(
                                "OnlinePackageBookings.view.recordingsTitle",
                              ) || "Recordings"}
                            </DropdownMenuItem>
                          </Can>

                          <Can
                            permission={
                              permissions.onlinePackageBookings.updateItem
                            }
                          >
                            <DropdownMenuItem
                              onClick={() =>
                                router.push(
                                  `/${t(
                                    "locale",
                                  )}/show-online-packages-bookings/${id}/edit-schedule/${
                                    item.id
                                  }`,
                                )
                              }
                            >
                              <Icon
                                icon="heroicons:calendar"
                                className="h-4 w-4 mx-2"
                              />
                              {t("OnlinePackageBookings.view.editSchedule")}
                            </DropdownMenuItem>
                          </Can>
                          <Can permission={permissions.meetings.generateToken}>
                            <LiveClassActions
                              bookingId={item.id}
                              bookingType="package_item"
                              isGroupPackage={
                                currentData?.type === "multiple" ||
                                (Array.isArray(currentData?.users) &&
                                  currentData.users.length > 1)
                              }
                              teacherName={item.teacher}
                            />
                          </Can>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        <div className="pagination my-4">
          <CommonPagination
            pagination={pagination}
            page={page}
            setPage={setPage}
          />
        </div>

        <AlertDialog
          open={isCancelDialogOpen}
          onOpenChange={(open) => {
            if (!open && !isCancelling) {
              setIsCancelDialogOpen(false);
            }
          }}
        >
          <AlertDialogContent
            dir={t("locale") === "ar" ? "rtl" : "ltr"}
            className="text-start"
          >
            <AlertDialogHeader className="text-start sm:text-start">
              <AlertDialogTitle>
                {t("OnlinePackageBookings.cancelDialog.title")}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {t("OnlinePackageBookings.cancelDialog.description")}
              </AlertDialogDescription>
            </AlertDialogHeader>

            {currentData && (
              <div className="space-y-2 rounded-lg border bg-muted/40 p-3 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted-foreground">
                    {t("OnlinePackageBookings.cancelDialog.package")}:
                  </span>
                  <span className="font-medium text-foreground">
                    {currentData.package_name || "---"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1 border-t">
                  <span className="text-muted-foreground">
                    {t("OnlinePackageBookings.table.invoiceStatus")}:
                  </span>
                  <span
                    className={cn(
                      "font-medium",
                      currentData.is_without_invoice === true
                        ? "text-amber-700 dark:text-amber-300"
                        : "text-slate-600 dark:text-slate-300",
                    )}
                  >
                    {currentData.is_without_invoice === true
                      ? t("OnlinePackageBookings.cancelDialog.typeWithoutInvoice")
                      : t(
                          "OnlinePackageBookings.cancelDialog.typeLegacyUnspecified",
                        )}
                  </span>
                </div>
              </div>
            )}

            <AlertDialogFooter>
              <AlertDialogCancel
                variant="outline"
                color="secondary"
                disabled={isCancelling}
              >
                {t("OnlinePackageBookings.cancelDialog.cancel")}
              </AlertDialogCancel>
              <AlertDialogAction
                color="destructive"
                onClick={handleConfirmCancel}
                disabled={isCancelling}
              >
                {isCancelling
                  ? t("OnlinePackageBookings.cancelDialog.cancelling")
                  : t("OnlinePackageBookings.cancelDialog.confirm")}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <ToastContainer />
      </Card>
    </section>
  );
}
