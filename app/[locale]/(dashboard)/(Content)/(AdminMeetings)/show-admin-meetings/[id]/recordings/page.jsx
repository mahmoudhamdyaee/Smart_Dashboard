"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Card } from "@/components/ui/card";
import { useSessionRecordings } from "@/app/[locale]/(dashboard)/(Content)/(OnlinePackage)/hooks/useSessionRecordings";
import PlaybackModal from "@/app/[locale]/(dashboard)/(Content)/(OnlinePackage)/show-online-packages-bookings/[id]/recordings/[itemId]/PlaybackModal";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import DeleteConfirmationDialog from "@/components/delete-confirmation-dialog";
import CommonPagination from "@/components/CommonPagination";
import RecordingsTable from "@/components/RecordingsTable";

export default function AdminMeetingRecordingsPage({ params, searchParams }) {
  const { id } = params;
  const t = useTranslations();
  const locale = t("locale");

  const meetingTitle = searchParams?.title ;

  const [page, setPage] = useState(1);
  const [selectedRecordingForPlayback, setSelectedRecordingForPlayback] = useState(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [recordingToDelete, setRecordingToDelete] = useState(null);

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

  // Fetch recordings for admin_meeting
  useEffect(() => {
    fetchRecordings(id, "admin_meeting", page, 15);
  }, [id, page]);

  return (
    <section className="py-6 space-y-6">
      <h3 className="text-2xl font-medium text-default-800">
        {t("OnlinePackageBookings.view.recordingsTitle")}
        {meetingTitle ? ` - ${meetingTitle}` : ` - #${id}`}
      </h3>

      {/* Recordings Section */}
      <Card className="p-6">
        {/* <h4 className="text-lg font-medium text-default-700 mb-4 border-b pb-2">
          {t("OnlinePackageBookings.view.recordingsTitle")}
        </h4> */}

        <RecordingsTable
          recordings={recordings}
          loading={loadingRecordings}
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
