"use client";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Card } from "@/components/ui/card";
import { CircularProgress } from "@/components/ui/progress";
import TableEmptyRow from "@/components/TableEmptyRow";
import { useTranslations, useLocale } from "next-intl";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useState, useEffect } from "react";
import Select from "react-select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useDebounce } from "@/hooks/useDebounce";
import { Icon } from "@iconify/react";
import { useRouter } from "next/navigation";
import DeleteConfirmationDialog from "@/components/delete-confirmation-dialog";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import SessionAttendanceButton from "@/components/live-class/SessionAttendanceButton";
import Can, { useCan } from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function AdminMeetingsTable({ adminMeetingsHook }) {
  const {
    data,
    loading,
    getMeetings,
    page,
    setPage,
    deletingId,
    deleteMeeting,
    joinMeetingAsAdmin,
    toggleMeetingRecordVideo,
    toggleMeetingRecord,
  } = adminMeetingsHook;

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDate, setSelectedDate] = useState(null);
  const [statusValue, setStatusValue] = useState(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deletedData, setDeletedData] = useState(null);
  const [joiningId, setJoiningId] = useState(null);
  const [togglingVideoMeetingId, setTogglingVideoMeetingId] = useState(null);
  const [togglingRecordMeetingId, setTogglingRecordMeetingId] = useState(null);

  const locale = useLocale();
  const router = useRouter();
  const t = useTranslations();
  const { can, canAny } = useCan();

  const columns = [
    { key: "title", label: t("AdminMeetings.table.title") },
    { key: "date", label: t("AdminMeetings.table.date") },
    { key: "start_time", label: t("AdminMeetings.table.startTime") },
    { key: "end_time", label: t("AdminMeetings.table.endTime") },
    { key: "status", label: t("AdminMeetings.table.status") },
    { key: "attendance", label: t("attendance.column") },
    can(permissions.meetings.recordVideo) && {
      key: "is_record",
      label: t("AdminMeetings.table.isRecord"),
    },
    can(permissions.meetings.recordVideo) && {
      key: "record_video",
      label: t("AdminMeetings.table.recordVideo"),
    },
    canAny([
      permissions.meetings.generateToken,
      permissions.recordings.view,
      permissions.meetings.update,
      permissions.meetings.delete,
    ]) && {
      key: "actions",
      label: t("AdminMeetings.table.actions"),
    },
  ].filter(Boolean);

  const debouncedSearch = useDebounce(searchQuery, 500);

  const formattedDate = selectedDate ? format(selectedDate, "yyyy-MM-dd") : "";

  // Reset page to 1 on filter changes
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, selectedDate, statusValue]);

  useEffect(() => {
    getMeetings(debouncedSearch, page, formattedDate, statusValue);
  }, [debouncedSearch, page, selectedDate, statusValue]);

  const handleDeleteConfirmed = async (id) => {
    await deleteMeeting(id, debouncedSearch, page, formattedDate, statusValue);
    setIsDeleteDialogOpen(false);
    setDeletedData(null);
  };

  const handleJoin = async (id) => {
    setJoiningId(id);
    await joinMeetingAsAdmin(id);
    setJoiningId(null);
  };

  const handleToggleRecordVideo = async (meetingId, checked) => {
    setTogglingVideoMeetingId(meetingId);
    await toggleMeetingRecordVideo(meetingId, checked);
    setTogglingVideoMeetingId(null);
  };

  const handleToggleRecord = async (meetingId, checked) => {
    setTogglingRecordMeetingId(meetingId);
    await toggleMeetingRecord(meetingId, checked);
    setTogglingRecordMeetingId(null);
  };

  const copyToClipboard = (text) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    toast.success(t("AdminMeetings.toast.copySuccess"));
  };

  const statusOptions = [
    { value: "scheduled", label: t("AdminMeetings.status.scheduled") },
    { value: "active", label: t("AdminMeetings.status.active") },
    { value: "completed", label: t("AdminMeetings.status.completed") },
    { value: "cancelled", label: t("AdminMeetings.status.cancelled") },
  ];

  const renderStatusBadge = (status) => {
    const found = statusOptions.find((opt) => opt.value === status);
    const label = found ? found.label : status || "---";
    return <Badge>{label}</Badge>;
  };

  return (
    <>
      <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Search */}
        <input
          dir={locale === "ar" ? "rtl" : "ltr"}
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t("AdminMeetings.searchPlaceholder")}
          className="w-full p-2 border rounded outline-none bg-background"
        />

        {/* Date Filter */}
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "justify-start text-left font-normal min-w-[200px]",
                !selectedDate && "text-muted-foreground",
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {selectedDate ? (
                format(selectedDate, "PPP")
              ) : (
                <span>{t("AdminMeetings.selectDate")}</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
            />
          </PopoverContent>
        </Popover>

        {/* Status Filter */}
        <Select
          isClearable
          isSearchable={false}
          className="react-select"
          placeholder={t("AdminMeetings.selectStatus")}
          classNamePrefix="select"
          options={statusOptions}
          onChange={(selected) =>
            setStatusValue(selected ? selected.value : null)
          }
          value={statusOptions.find((opt) => opt.value === statusValue) || null}
        />
      </div>

      <Card>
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
            ) : !data || data.length === 0 ? (
              <TableEmptyRow
                colSpan={columns.length}
                text={t("AdminMeetings.noData")}
                className="h-[200px] py-0"
              />
            ) : (
              data?.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.title}
                  </TableCell>
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.date}
                  </TableCell>
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.start_time || item.from_time}
                  </TableCell>
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.end_time || item.to_time}
                  </TableCell>
                  <TableCell>{renderStatusBadge(item.status)}</TableCell>
                  <TableCell>
                    <SessionAttendanceButton
                      attendance={item.attendance}
                      sessionTitle={[item.title, item.date]
                        .filter(Boolean)
                        .join(" • ")}
                      showDate
                    />
                  </TableCell>
                  {can(permissions.meetings.recordVideo) && (
                    <TableCell className="font-medium text-card-foreground/80">
                      <div className="flex items-center gap-2">
                        <Switch
                          size="sm"
                          disabled={togglingRecordMeetingId === item.id}
                          checked={Boolean(item.is_record)}
                          onCheckedChange={(checked) =>
                            handleToggleRecord(item.id, checked)
                          }
                          title={t("AdminMeetings.table.isRecordNote")}
                        />
                        <span className="text-xs text-muted-foreground whitespace-nowrap">
                          {item.is_record
                            ? t("AdminMeetings.table.recordingEnabled")
                            : t("AdminMeetings.table.recordingDisabled")}
                        </span>
                      </div>
                    </TableCell>
                  )}
                  {can(permissions.meetings.recordVideo) && (
                    <TableCell className="font-medium text-card-foreground/80">
                      <div className="flex items-center gap-2">
                        <Switch
                          size="sm"
                          disabled={
                            togglingVideoMeetingId === item.id ||
                            !item.is_record
                          }
                          checked={Boolean(item.record_video)}
                          onCheckedChange={(checked) =>
                            handleToggleRecordVideo(item.id, checked)
                          }
                          title={
                            !item.is_record
                              ? t("AdminMeetings.table.enableRecordingFirst")
                              : t("AdminMeetings.table.recordVideoNote")
                          }
                        />
                        <span className="text-xs text-muted-foreground whitespace-nowrap">
                          {!item.is_record
                            ? t("AdminMeetings.table.recordingDisabled")
                            : item.record_video
                            ? t("AdminMeetings.table.videoAndAudio")
                            : t("AdminMeetings.table.audioOnly")}
                        </span>
                      </div>
                    </TableCell>
                  )}
                  {canAny([
                    permissions.meetings.generateToken,
                    permissions.recordings.view,
                    permissions.meetings.update,
                    permissions.meetings.delete,
                  ]) && (
                    <TableCell className="ltr:pr-5 rtl:pl-5">
                      {deletingId === item.id || joiningId === item.id ? (
                        <div>
                          <CircularProgress
                            value="50"
                            color="primary"
                            loading
                            size="xs"
                            className="w-6 h-6"
                          />
                        </div>
                      ) : (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              size="icon"
                              color="secondary"
                              className="h-7 rounded-full bg-transparent dark:bg-secondary w-7 data-[state=open]:bg-primary data-[state=open]:text-primary-foreground"
                            >
                              <Icon
                                icon="heroicons:ellipsis-horizontal"
                                className="h-6 w-6"
                              />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" avoidCollisions>
                            <DropdownMenuLabel>
                              {t("AdminMeetings.table.ActionCenter.title")}
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <Can permission={permissions.meetings.generateToken}>
                              <DropdownMenuItem onClick={() => handleJoin(item.id)}>
                                <Icon
                                  icon="heroicons:video-camera"
                                  className="h-4 w-4 mx-2"
                                />
                                {t("AdminMeetings.table.ActionCenter.joinAsAdmin")}
                              </DropdownMenuItem>
                            </Can>
                            <Can permission={permissions.recordings.view}>
                              <DropdownMenuItem
                                onClick={() =>
                                  router.push(
                                    `/${locale}/show-admin-meetings/${item.id}/recordings?title=${encodeURIComponent(item.title || "")}`,
                                  )
                                }
                              >
                                <Icon
                                  icon="heroicons:video-camera-solid"
                                  className="h-4 w-4 mx-2"
                                />
                                {t("OnlinePackageBookings.view.recordingsTitle")}
                              </DropdownMenuItem>
                            </Can>
                            <DropdownMenuItem
                              onClick={() =>
                                copyToClipboard(
                                  item.teacher_join_url || item.teacher_url,
                                )
                              }
                            >
                              <Icon
                                icon="heroicons:clipboard-document"
                                className="h-4 w-4 mx-2"
                              />
                              {t(
                                "AdminMeetings.table.ActionCenter.copyTeacherLink",
                              )}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() =>
                                copyToClipboard(
                                  item.student_join_url || item.student_url,
                                )
                              }
                            >
                              <Icon
                                icon="heroicons:clipboard-document"
                                className="h-4 w-4 mx-2"
                              />
                              {t(
                                "AdminMeetings.table.ActionCenter.copyStudentLink",
                              )}
                            </DropdownMenuItem>
                            <Can permission={permissions.meetings.update}>
                              <DropdownMenuItem
                                onClick={() =>
                                  router.push(
                                    `/${locale}/edit-admin-meeting/${item.id}`,
                                  )
                                }
                              >
                                <Icon
                                  icon="heroicons:pencil"
                                  className="h-4 w-4 mx-2"
                                />
                                {t("AdminMeetings.table.ActionCenter.edit")}
                              </DropdownMenuItem>
                            </Can>
                            <Can permission={permissions.meetings.delete}>
                              <DropdownMenuItem
                                onClick={() => {
                                  setDeletedData(item);
                                  setIsDeleteDialogOpen(true);
                                }}
                              >
                                <Icon
                                  icon="heroicons:trash"
                                  className="h-4 w-4 mx-2"
                                />
                                {t("AdminMeetings.table.ActionCenter.delete")}
                              </DropdownMenuItem>
                            </Can>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        <ToastContainer />
      </Card>

      <DeleteConfirmationDialog
        open={isDeleteDialogOpen}
        onClose={() => {
          setIsDeleteDialogOpen(false);
          setDeletedData(null);
        }}
        onConfirm={() => handleDeleteConfirmed(deletedData?.id)}
        title={t("AdminMeetings.deleteDialog.title")}
        description={t("AdminMeetings.deleteDialog.description")}
        cancelText={t("AdminMeetings.deleteDialog.cancel")}
        actionText={t("AdminMeetings.deleteDialog.confirm")}
        loadingText={t("AdminMeetings.deleteDialog.loading")}
        defaultToast={false}
        dir={locale === "ar" ? "rtl" : "ltr"}
      />
    </>
  );
}
