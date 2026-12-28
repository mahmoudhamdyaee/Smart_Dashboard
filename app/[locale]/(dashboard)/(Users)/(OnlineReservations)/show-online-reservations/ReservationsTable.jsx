"use client";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CircularProgress } from "@/components/ui/progress";
import { Calendar, CalendarTodayFooter } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTranslations, useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { CalendarIcon, ExternalLink, AlertCircle, CheckCircle2, HelpCircle } from "lucide-react";
import { Icon } from "@iconify/react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useDebounce } from "@/hooks/useDebounce";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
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
import UpdateBookingDialog from "./UpdateBookingDialog";
import UpdateStudentDialog from "./UpdateStudentDialog";
import ChangeScheduleDialog from "./ChangeScheduleDialog";
import BookingDetailsDialog from "./BookingDetailsDialog";
import { useLiveClassToken } from "@/app/[locale]/(dashboard)/(Content)/(OnlinePackage)/hooks/useLiveClassToken";
import LiveClassActions from "@/components/live-class/LiveClassActions";
import SessionAttendanceButton from "@/components/live-class/SessionAttendanceButton";
import { Switch } from "@/components/ui/switch";
import Can, { useCan } from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function ReservationsTable({ reservationsHook }) {
  const { can, canAny } = useCan();
  const {
    data,
    loading,
    getData,
    page,
    setPage,
    updateBooking,
    cancelBooking,
    changeSchedule,
    toggleRecordVideo,
    toggleRecord,
    teachers,
    loadingTeachers,
    fetchTeachers,
    students,
    loadingStudents,
    fetchStudents,
    updateBookingStudent,
  } = reservationsHook;
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [search, setSearch] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [isStudentDialogOpen, setIsStudentDialogOpen] = useState(false);
  const [selectedStudentBooking, setSelectedStudentBooking] = useState(null);
  const [togglingRecordVideoId, setTogglingRecordVideoId] = useState(null);
  const [togglingRecordId, setTogglingRecordId] = useState(null);

  const [isScheduleDialogOpen, setIsScheduleDialogOpen] = useState(false);
  const [selectedScheduleBooking, setSelectedScheduleBooking] = useState(null);

  const [detailsBooking, setDetailsBooking] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const [loadingItemId, setLoadingItemId] = useState(null);

  const { getLiveClassToken } = useLiveClassToken();

  const handleMeetingClick = async (bookingId, bookingType = "booking") => {
    setLoadingItemId(bookingId);
    await getLiveClassToken({ bookingId, bookingType });
    setLoadingItemId(null);
  };

  const handleToggleRecordVideo = async (bookingId, checked) => {
    setTogglingRecordVideoId(bookingId);
    await toggleRecordVideo(bookingId, checked);
    setTogglingRecordVideoId(null);
  };

  const handleToggleRecord = async (bookingId, checked) => {
    setTogglingRecordId(bookingId);
    await toggleRecord(bookingId, checked);
    setTogglingRecordId(null);
  };

  const t = useTranslations();
  const locale = t("locale");
  const isAr = locale === "ar";
  const router = useRouter();

  const debouncedSearch = useDebounce(search, 500);

  const columns = [
    {
      key: "user_name",
      label: t("Reservations.table.userName"),
    },
    {
      key: "user_phone",
      label: t("Reservations.table.userPhone"),
    },
    {
      key: "user_grade",
      label: t("Reservations.table.userGrade"),
    },
    {
      key: "teacher_name",
      label: t("Reservations.table.teacherName"),
    },

    {
      key: "teacher_phone",
      label: t("Reservations.table.teacherPhone"),
    },

    {
      key: "course",
      label: t("Reservations.table.course"),
    },
    {
      key: "date_time",
      label: t("Reservations.table.dateTime"),
    },
    {
      key: "attendance",
      label: t("attendance.column"),
    },
    // {
    //   key: "platform_profit",
    //   label: t("Reservations.table.platformProfit"),
    // },
    can(permissions.meetings.generateToken) && {
      key: "url",
      label: t("OnlinePackageBookings.view.url"),
    },

    can(permissions.bookings.recordVideo) && {
      key: "is_record",
      label: t("Reservations.table.isRecord"),
    },

    can(permissions.bookings.recordVideo) && {
      key: "record_video",
      label: t("Reservations.table.recordVideo"),
    },
    {
      key: "actions",
      label: t("Reservations.table.actions"),
    },
  ].filter(Boolean);

  // Reset page to 1 on search
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, startDate, endDate]);

  useEffect(() => {
    const formattedStartDate = startDate ? format(startDate, "yyyy-MM-dd") : "";
    const formattedEndDate = endDate ? format(endDate, "yyyy-MM-dd") : "";
    getData(
      locale,
      debouncedSearch,
      page,
      formattedStartDate,
      formattedEndDate,
    );
  }, [locale, debouncedSearch, page, startDate, endDate]);

  const handleOpenDialog = (booking) => {
    setSelectedBooking(booking);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setSelectedBooking(null);
  };

  const handleOpenStudentDialog = (booking) => {
    setSelectedStudentBooking(booking);
    setIsStudentDialogOpen(true);
  };

  const handleCloseStudentDialog = () => {
    setIsStudentDialogOpen(false);
    setSelectedStudentBooking(null);
  };

  const handleOpenScheduleDialog = (booking) => {
    setSelectedScheduleBooking(booking);
    setIsScheduleDialogOpen(true);
  };

  const handleCloseScheduleDialog = () => {
    setIsScheduleDialogOpen(false);
    setSelectedScheduleBooking(null);
  };

  const handleConfirmCancel = async (e) => {
    e.preventDefault();
    if (!cancelTarget || cancellingId === cancelTarget.id) return;
    setCancellingId(cancelTarget.id);
    const result = await cancelBooking(cancelTarget.id);
    setCancellingId(null);
    if (result?.success) {
      setCancelTarget(null);
      getData(
        locale,
        debouncedSearch,
        page,
        startDate ? format(startDate, "yyyy-MM-dd") : null,
        endDate ? format(endDate, "yyyy-MM-dd") : null,
      );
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
  };

  const handleSuccess = () => {
    const formattedStartDate = startDate ? format(startDate, "yyyy-MM-dd") : "";
    const formattedEndDate = endDate ? format(endDate, "yyyy-MM-dd") : "";
    getData(
      locale,
      debouncedSearch,
      page,
      formattedStartDate,
      formattedEndDate,
    );
  };

  return (
    <Card>
      {/* Date Picker */}
      <div className="p-4 flex flex-col md:flex-row justify-between md:gap-x-40 gap-y-4 md:items-center">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("Reservations.table.searchPlaceholder")}
          className="flex-1 p-2 border rounded outline-none"
        />
        <div className="flex gap-2 flex-wrap items-center">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "justify-start gap-1.5 text-left font-normal min-w-[200px]",
                  !startDate && "text-muted-foreground",
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {startDate ? (
                  format(startDate, "PPP")
                ) : (
                  <span>{t("Reservations.table.startDate")}</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={startDate}
                onSelect={setStartDate}
                initialFocus
                footer={
                  <CalendarTodayFooter
                    onSelect={setStartDate}
                    onClear={() => setStartDate(null)}
                  />
                }
              />
            </PopoverContent>
          </Popover>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "justify-start gap-1.5 text-left font-normal min-w-[200px]",
                  !endDate && "text-muted-foreground",
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {endDate ? (
                  format(endDate, "PPP")
                ) : (
                  <span>{t("Reservations.table.endDate")}</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={endDate}
                onSelect={setEndDate}
                initialFocus
                footer={
                  <CalendarTodayFooter
                    onSelect={setEndDate}
                    onClear={() => setEndDate(null)}
                  />
                }
              />
            </PopoverContent>
          </Popover>
        </div>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((column, index) => (
              <TableHead key={column.key}>
                {index === columns.length - 1 ? (
                  <div style={{ textAlign: "start", width: "100%" }}>
                    {column.label}
                  </div>
                ) : (
                  column.label
                )}
              </TableHead>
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
            data?.map((item) => (
              <TableRow
                key={item.id}
                onClick={() => setDetailsBooking(item)}
                className="cursor-pointer hover:bg-muted/50 transition-colors"
              >
                <TableCell className="font-medium text-card-foreground/80">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDetailsBooking(item);
                    }}
                    className="cursor-pointer text-start font-medium hover:underline hover:text-primary transition-colors"
                  >
                    {item.user_name}
                  </button>
                </TableCell>
                <TableCell className="font-medium text-card-foreground/80">
                  {item.user_phone}
                </TableCell>
                <TableCell className="font-medium text-card-foreground/80">
                  {item.user_grade}
                </TableCell>
                <TableCell className="font-medium text-card-foreground/80">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span>{item.teacher_name}</span>
                    {(item.is_deleted || item.teacher_is_deleted || item.deleted_at) && (
                      <Badge
                        color="destructive"
                        variant="soft"
                        className="text-[11px] whitespace-nowrap"
                      >
                        {t("Teachers.deletedBadge")}
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell className="font-medium text-card-foreground/80">
                  {item.teacher_phone}
                </TableCell>
                <TableCell className="font-medium text-card-foreground/80">
                  {item.course}
                </TableCell>
                <TableCell className="font-medium text-card-foreground/80">
                  <div className="flex flex-col gap-1 whitespace-nowrap">
                    <span className="text-sm font-medium text-foreground">
                      {item.date}
                    </span>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <span>{item.time}</span>
                      {item.hours != null && (
                        <Badge
                          variant="outline"
                          className="px-1.5 py-0 text-[10px] font-medium leading-4"
                        >
                          {t("Reservations.table.hoursShort", {
                            count: item.hours,
                          })}
                        </Badge>
                      )}
                    </div>
                  </div>
                </TableCell>
                <TableCell
                  className="font-medium text-card-foreground/80"
                  onClick={(e) => e.stopPropagation()}
                >
                  <SessionAttendanceButton
                    attendance={item.attendance}
                    sessionTitle={[item.course, item.date, item.time]
                      .filter(Boolean)
                      .join(" • ")}
                  />
                </TableCell>
                {/* <TableCell className="font-medium text-card-foreground/80">
                  {item.platform_profit ?? 0}
                </TableCell> */}
                <Can permission={permissions.meetings.generateToken}>
                  <TableCell
                    className="font-medium text-card-foreground/80"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleMeetingClick(item.id, "individual")}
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

                <Can permission={permissions.bookings.recordVideo}>
                  <TableCell
                    className="font-medium text-card-foreground/80"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center gap-2">
                      <Switch
                        size="sm"
                        disabled={togglingRecordId === item.id}
                        checked={Boolean(item.is_record)}
                        onCheckedChange={(checked) =>
                          handleToggleRecord(item.id, checked)
                        }
                        title={t("Reservations.table.isRecordNote")}
                      />
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {item.is_record
                          ? t("Reservations.table.recordingEnabled")
                          : t("Reservations.table.recordingDisabled")}
                      </span>
                    </div>
                  </TableCell>
                </Can>

                <Can permission={permissions.bookings.recordVideo}>
                  <TableCell
                    className="font-medium text-card-foreground/80"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center gap-2">
                      <Switch
                        size="sm"
                        disabled={
                          togglingRecordVideoId === item.id || !item.is_record
                        }
                        checked={Boolean(item.record_video)}
                        onCheckedChange={(checked) =>
                          handleToggleRecordVideo(item.id, checked)
                        }
                        title={
                          !item.is_record
                            ? t("Reservations.table.enableRecordingFirst")
                            : t("Reservations.table.recordVideoNote")
                        }
                      />
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {!item.is_record
                          ? t("Reservations.table.recordingDisabled")
                          : item.record_video
                            ? t("Reservations.table.videoAndAudio")
                            : t("Reservations.table.audioOnly")}
                      </span>
                    </div>
                  </TableCell>
                </Can>

                <TableCell
                  className="text-card-foreground/80"
                  onClick={(e) => e.stopPropagation()}
                >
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
                          {t("Reservations.table.ActionCenter.title")}
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="cursor-pointer"
                          onClick={() => setDetailsBooking(item)}
                        >
                          <Icon
                            icon="heroicons:eye"
                            className="h-4 w-4 mx-2"
                          />
                          {t("Reservations.table.ActionCenter.show")}
                        </DropdownMenuItem>
                        <Can permission={permissions.recordings.view}>
                          <DropdownMenuItem
                            className="cursor-pointer"
                            onClick={() =>
                              router.push(
                                `/${locale}/show-online-reservations/${item.id}/recordings`,
                              )
                            }
                          >
                            <Icon
                              icon="heroicons:video-camera"
                              className="h-4 w-4 mx-2"
                            />
                            {t("OnlinePackageBookings.view.recordingsTitle")}
                          </DropdownMenuItem>
                        </Can>
                        <Can permission={permissions.bookings.updateTime}>
                          <DropdownMenuItem
                            className="cursor-pointer"
                            onClick={() => handleOpenScheduleDialog(item)}
                          >
                            <Icon
                              icon="heroicons:clock"
                              className="h-4 w-4 mx-2"
                            />
                            {t(
                              "Reservations.table.ActionCenter.changeSchedule",
                            )}
                          </DropdownMenuItem>
                        </Can>
                        <Can permission={permissions.bookings.updateUrls}>
                          <DropdownMenuItem
                            className="cursor-pointer"
                            onClick={() => handleOpenDialog(item)}
                          >
                            <Icon
                              icon="heroicons:pencil"
                              className="h-4 w-4 mx-2"
                            />
                            {t(
                              "Reservations.table.ActionCenter.updateUrlTeacher",
                            )}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="cursor-pointer"
                            onClick={() => handleOpenStudentDialog(item)}
                          >
                            <Icon
                              icon="heroicons:user"
                              className="h-4 w-4 mx-2"
                            />
                            {t(
                              "Reservations.table.ActionCenter.updateStudent",
                            )}
                          </DropdownMenuItem>
                        </Can>
                        <Can permission={permissions.meetings.generateToken}>
                          <LiveClassActions
                            bookingId={item.id}
                            bookingType="individual"
                            teacherName={item.teacher_name}
                            isGroupPackage={false}
                          />
                        </Can>
                        {item.can_cancel && (
                          <Can permission={permissions.bookings.bookLesson}>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="cursor-pointer text-destructive focus:text-destructive focus:bg-destructive/10"
                              onClick={() => setCancelTarget(item)}
                            >
                              <Icon
                                icon="heroicons:trash"
                                className="h-4 w-4 mx-2"
                              />
                              {t("Reservations.table.ActionCenter.cancel")}
                            </DropdownMenuItem>
                          </Can>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      {/* Update Dialog */}
      <UpdateBookingDialog
        isOpen={isDialogOpen}
        onClose={handleCloseDialog}
        booking={selectedBooking}
        updateBooking={updateBooking}
        teachers={teachers}
        loadingTeachers={loadingTeachers}
        fetchTeachers={fetchTeachers}
        onSuccess={handleSuccess}
      />

      {/* Update Student Dialog */}
      <UpdateStudentDialog
        isOpen={isStudentDialogOpen}
        onClose={handleCloseStudentDialog}
        booking={selectedStudentBooking}
        updateBookingStudent={updateBookingStudent}
        students={students}
        loadingStudents={loadingStudents}
        fetchStudents={fetchStudents}
        onSuccess={handleSuccess}
      />

      {/* Change Schedule Dialog */}
      <ChangeScheduleDialog
        isOpen={isScheduleDialogOpen}
        onClose={handleCloseScheduleDialog}
        booking={selectedScheduleBooking}
        changeSchedule={changeSchedule}
        onSuccess={handleSuccess}
      />

      {/* Booking Details Dialog */}
      <BookingDetailsDialog
        isOpen={Boolean(detailsBooking)}
        onClose={() => setDetailsBooking(null)}
        booking={detailsBooking}
        onCancelRequest={(booking) => {
          setDetailsBooking(null);
          setCancelTarget(booking);
        }}
      />

      {/* Cancel Booking Confirmation Dialog */}
      <AlertDialog
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => {
          if (!open && !cancellingId) {
            setCancelTarget(null);
          }
        }}
      >
        <AlertDialogContent dir={isAr ? "rtl" : "ltr"} className="text-start">
          <AlertDialogHeader className="text-start sm:text-start">
            <AlertDialogTitle>
              {t("Reservations.cancelDialog.title")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("Reservations.cancelDialog.description")}
            </AlertDialogDescription>
          </AlertDialogHeader>

          {cancelTarget && (
            <div className="space-y-2 rounded-lg border bg-muted/40 p-3 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">
                  {t("Reservations.cancelDialog.student")}:
                </span>
                <span className="font-medium text-foreground">
                  {cancelTarget.user_name}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">
                  {t("Reservations.cancelDialog.date")}:
                </span>
                <span className="font-medium text-foreground">
                  {cancelTarget.date}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">
                  {t("Reservations.cancelDialog.time")}:
                </span>
                <span dir="ltr" className="font-medium text-foreground">
                  {cancelTarget.time}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 pt-1 border-t">
                <span className="text-muted-foreground">
                  {t("Reservations.table.invoiceStatus")}:
                </span>
                <span
                  className={cn(
                    "font-medium",
                    cancelTarget.is_without_invoice === true
                      ? "text-amber-700 dark:text-amber-300"
                      : "text-slate-600 dark:text-slate-300",
                  )}
                >
                  {cancelTarget.is_without_invoice === true
                    ? t("Reservations.cancelDialog.typeWithoutInvoice")
                    : t("Reservations.cancelDialog.typeLegacyUnspecified")}
                </span>
              </div>
            </div>
          )}

          <AlertDialogFooter>
            <AlertDialogCancel
              variant="outline"
              color="secondary"
              disabled={Boolean(cancellingId)}
            >
              {t("Reservations.cancelDialog.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              color="destructive"
              onClick={handleConfirmCancel}
              disabled={Boolean(cancellingId)}
            >
              {cancellingId
                ? t("Reservations.cancelDialog.cancelling")
                : t("Reservations.cancelDialog.confirm")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <ToastContainer />
    </Card>
  );
}
