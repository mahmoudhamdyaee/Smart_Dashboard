"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import Select from "react-select";
import { format } from "date-fns";
import { CalendarIcon, X } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Icon } from "@iconify/react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import CommonPagination from "@/components/CommonPagination";
import DeleteConfirmationDialog from "@/components/delete-confirmation-dialog";
import RecordingsTable from "@/components/RecordingsTable";
import { useSessionRecordings } from "@/app/[locale]/(dashboard)/(Content)/(OnlinePackage)/hooks/useSessionRecordings";
import PlaybackModal from "@/app/[locale]/(dashboard)/(Content)/(OnlinePackage)/show-online-packages-bookings/[id]/recordings/[itemId]/PlaybackModal";
import { useDebounce } from "@/hooks/useDebounce";

export default function ShowAllRecordingsPage() {
  const t = useTranslations();
  const locale = t("locale");

  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeValue, setTypeValue] = useState(null);
  const [dateValue, setDateValue] = useState(null);
  const [selectedRecordingForPlayback, setSelectedRecordingForPlayback] =
    useState(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [recordingToDelete, setRecordingToDelete] = useState(null);

  const debouncedSearch = useDebounce(searchQuery, 500);

  const {
    recordings,
    loading,
    error,
    pagination,
    fetchAllRecordings,
    deleteRecording,
    downloadRecordingVideo,
    downloadRecordingAudio,
    downloadRecordingTranscript,
  } = useSessionRecordings();

  // Reset page to 1 when filters change
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, typeValue, dateValue]);

  useEffect(() => {
    const formattedDate = dateValue ? format(dateValue, "yyyy-MM-dd") : null;
    fetchAllRecordings(page, 15, debouncedSearch, typeValue, formattedDate);
  }, [page, debouncedSearch, typeValue, dateValue]);

  const typeOptions = [
    { value: null, label: t("AllRecordings.types.all") },
    { value: "package_item", label: t("AllRecordings.types.package_item") },
    { value: "individual", label: t("AllRecordings.types.individual") },
    { value: "admin_meeting", label: t("AllRecordings.types.admin_meeting") },
  ];

  return (
    <section className="py-6 space-y-6">
      {/* Title */}
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-medium text-default-800 flex items-center gap-3">
          <Icon
            icon="heroicons:video-camera-solid"
            className="w-8 h-8 text-primary"
          />
          {t("AllRecordings.title")}
        </h3>
      </div>

      {/* Filters Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Search */}
        <input
          dir={locale === "ar" ? "rtl" : "ltr"}
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t("AllRecordings.searchPlaceholder")}
          className="w-full p-2 border rounded outline-none bg-background text-sm"
        />

        {/* Session Type Filter */}
        <Select
          isClearable
          isSearchable={false}
          className="react-select text-sm"
          placeholder={t("AllRecordings.selectType")}
          classNamePrefix="select"
          options={typeOptions}
          onChange={(selected) =>
            setTypeValue(selected ? selected.value : null)
          }
          value={typeOptions.find((opt) => opt.value === typeValue) || null}
        />

        {/* Date Filter */}
        <div className="w-full flex items-center gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "justify-start text-left font-normal w-full",
                  !dateValue && "text-muted-foreground",
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4 rtl:ml-2 rtl:mr-0" />
                {dateValue ? (
                  format(dateValue, "PPP")
                ) : (
                  <span>{t("AllRecordings.selectDate")}</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={dateValue}
                onSelect={setDateValue}
                initialFocus
              />
            </PopoverContent>
          </Popover>
          {dateValue && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setDateValue(null)}
              className="h-9 w-9 p-0 flex-shrink-0"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      <Card>
        <RecordingsTable
          recordings={recordings}
          loading={loading}
          error={error}
          haveParticipants={true}
          showType={true}
          onPlay={(item) => setSelectedRecordingForPlayback(item)}
          onDelete={(item) => {
            setRecordingToDelete(item);
            setIsDeleteDialogOpen(true);
          }}
          downloadRecordingVideo={downloadRecordingVideo}
          downloadRecordingAudio={downloadRecordingAudio}
          downloadRecordingTranscript={downloadRecordingTranscript}
        />

        {/* Pagination */}
        <div className="pagination my-4">
          <CommonPagination
            pagination={pagination}
            page={page}
            setPage={setPage}
          />
        </div>
      </Card>

      {/* Playback Modal */}
      {selectedRecordingForPlayback && (
        <PlaybackModal
          isOpen={!!selectedRecordingForPlayback}
          onClose={() => setSelectedRecordingForPlayback(null)}
          recordingId={selectedRecordingForPlayback.id}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationDialog
        open={isDeleteDialogOpen}
        onClose={() => {
          setIsDeleteDialogOpen(false);
          setRecordingToDelete(null);
        }}
        onConfirm={async () => {
          if (recordingToDelete) {
            await deleteRecording(recordingToDelete.id);
            setIsDeleteDialogOpen(false);
            setRecordingToDelete(null);
          }
        }}
        title={t("AdminMeetings.deleteDialog.title")}
        description={t("AdminMeetings.deleteDialog.description")}
        cancelText={t("AdminMeetings.deleteDialog.cancel")}
        actionText={t("AdminMeetings.deleteDialog.confirm")}
        loadingText={t("AdminMeetings.deleteDialog.loading")}
        defaultToast={false}
        dir={locale === "ar" ? "rtl" : "ltr"}
      />

      <ToastContainer />
    </section>
  );
}
