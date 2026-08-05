"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Card } from "@/components/ui/card";
import { useOnlinePackageBookingsHook } from "../../../../hooks/useOnlinePackageBookings";
import { useSessionRecordings } from "../../../../hooks/useSessionRecordings";
import PlaybackModal from "./PlaybackModal";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import DeleteConfirmationDialog from "@/components/delete-confirmation-dialog";
import CommonPagination from "@/components/CommonPagination";
import RecordingsTable from "@/components/RecordingsTable";

export default function SessionRecordingsPage({ params }) {
  const { id, itemId } = params;
  const t = useTranslations();
  const locale = t("locale");

  const [page, setPage] = useState(1);
  const [selectedRecordingForPlayback, setSelectedRecordingForPlayback] =
    useState(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [recordingToDelete, setRecordingToDelete] = useState(null);

  const {
    currentData,
    loading: loadingBooking,
    getCurrentData,
  } = useOnlinePackageBookingsHook();

  const {
    recordings,
    loading: loadingRecordings,
    error: recordingsError,
    pagination,
    fetchRecordings,
    deleteRecording,
    downloadRecordingVideo,
    downloadRecordingAudio,
    downloadRecordingTranscript,
  } = useSessionRecordings();

  // Fetch booking details on mount
  useEffect(() => {
    getCurrentData(id);
  }, [id]);

  // Find the selected session from booking items and load recordings
  const selectedSession = currentData?.items?.find(
    (item) => item.id.toString() === itemId.toString(),
  );

  useEffect(() => {
    if (currentData) {
      fetchRecordings(itemId, "package_item", page, 15);
    }
  }, [currentData, itemId, page]);

  const isLoading = loadingBooking || loadingRecordings;

  return (
    <section className="py-6 space-y-6">
      <h3 className="text-2xl font-medium text-default-800">
        {t("OnlinePackageBookings.view.recordingsTitle")}
      </h3>

      {/* Booking Context Card */}
      {!loadingBooking && currentData && (
        <Card className="p-6">
          <h4 className="text-lg font-medium text-default-700 mb-4 border-b pb-2">
            {t("OnlinePackageBookings.view.title")}
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="flex flex-col gap-1">
              <span className="text-sm font-semibold text-muted-foreground">
                {t("OnlinePackageBookings.view.PackageName")}
              </span>
              <span className="text-default-800 font-medium">
                {currentData?.package_name || "---"}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-sm font-semibold text-muted-foreground">
                {t("OnlinePackageBookings.view.courseName")}
              </span>
              <span className="text-default-800 font-medium">
                {currentData?.course_name || "---"}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-sm font-semibold text-muted-foreground">
                {t("OnlinePackageBookings.view.TeacherName")}
              </span>
              <span className="text-default-800 font-medium">
                {currentData?.teacher || "---"}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-sm font-semibold text-muted-foreground">
                {t("OnlinePackageBookings.view.StudentName")}
              </span>
              <span className="text-default-800 font-medium flex flex-wrap gap-1">
                {currentData?.users?.map((user, i) => (
                  <span key={user.id}>
                    {user.name} {i < currentData?.users?.length - 1 ? "-" : ""}
                  </span>
                ))}
              </span>
            </div>
          </div>

          {selectedSession && (
            <div className="mt-4 pt-4 border-t grid grid-cols-1 md:grid-cols-2 gap-4 text-sm bg-default-50/50 p-3 rounded-lg">
              <div>
                <span className="font-semibold text-muted-foreground">
                  {t("OnlinePackageBookings.view.dayDate")}:
                </span>{" "}
                <span className="text-default-700 font-medium">
                  {selectedSession.day_date}
                </span>
              </div>
              <div>
                <span className="font-semibold text-muted-foreground">
                  {t("OnlinePackageBookings.view.fromTime")} -{" "}
                  {t("OnlinePackageBookings.view.toTime")}:
                </span>{" "}
                <span className="text-default-700 font-medium">
                  {selectedSession.from_time} - {selectedSession.to_time}
                </span>
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Recordings Section */}
      <Card className="p-6">
        <h4 className="text-lg font-medium text-default-700 mb-4 border-b pb-2">
          {t("OnlinePackageBookings.view.recordingsTitle")}
        </h4>

        <RecordingsTable
          recordings={recordings}
          loading={isLoading}
          error={recordingsError}
          haveParticipants={false}
          showType={false}
          onPlay={(item) => setSelectedRecordingForPlayback(item)}
          onDelete={(item) => {
            setRecordingToDelete(item);
            setIsDeleteDialogOpen(true);
          }}
          downloadRecordingVideo={downloadRecordingVideo}
          downloadRecordingAudio={downloadRecordingAudio}
          downloadRecordingTranscript={downloadRecordingTranscript}
        />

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

      {/* Delete Dialog */}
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
