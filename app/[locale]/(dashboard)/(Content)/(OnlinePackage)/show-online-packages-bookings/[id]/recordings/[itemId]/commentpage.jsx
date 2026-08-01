"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CircularProgress } from "@/components/ui/progress";
import { useOnlinePackageBookingsHook } from "../../../../hooks/useOnlinePackageBookings";
import { useSessionRecordings } from "../../../../hooks/useSessionRecordings";
import PlaybackModal from "./PlaybackModal";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Icon } from "@iconify/react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function SessionRecordingsPage({ params }) {
  const { id, itemId } = params;
  const t = useTranslations();
  const locale = t("locale");
  const router = useRouter();

  const [selectedRecordingForPlayback, setSelectedRecordingForPlayback] = useState(null);

  const {
    currentData,
    loading: loadingBooking,
    getCurrentData,
  } = useOnlinePackageBookingsHook();

  const {
    recordings,
    loading: loadingRecordings,
    error: recordingsError,
    fetchRecordings,
    startPolling,
    stopPolling,
  } = useSessionRecordings();

  // Fetch booking details on mount
  useEffect(() => {
    getCurrentData(id);
  }, [id]);

  // Find the selected session from booking items and load recordings
  const selectedSession = currentData?.items?.find(
    (item) => item.id.toString() === itemId.toString()
  );

  useEffect(() => {
    if (currentData) {
      const bookingType = currentData.type === "single" ? "individual" : "package_item";
      fetchRecordings(itemId, bookingType);
    }
  }, [currentData, itemId, fetchRecordings]);

  // Trigger polling automatically for any processing recording
  useEffect(() => {
    recordings.forEach((recording) => {
      if (recording.status === "processing") {
        startPolling(recording.id);
      } else {
        stopPolling(recording.id);
      }
    });
  }, [recordings, startPolling, stopPolling]);

  // Autoplay the first completed recording if available
  useEffect(() => {
    if (recordings && recordings.length > 0) {
      const completedRecording = recordings.find(r => r.status === "completed");
      if (completedRecording) {
        setSelectedRecordingForPlayback(completedRecording);
      }
    }
  }, [recordings]);

  const handleBack = () => {
    router.push(`/${locale}/show-online-packages-bookings/${id}/recordings`);
  };

  const formatDuration = (seconds) => {
    if (isNaN(seconds) || seconds === null) return "00:00";
    const secs = Math.floor(seconds);
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    
    const formattedM = m.toString().padStart(2, "0");
    const formattedS = s.toString().padStart(2, "0");
    
    if (h > 0) {
      return `${h.toString().padStart(2, "0")}:${formattedM}:${formattedS}`;
    }
    return `${formattedM}:${formattedS}`;
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return "---";
    try {
      const date = new Date(dateString);
      return new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-US", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date);
    } catch (error) {
      return dateString;
    }
  };

  const renderStatusBadge = (status) => {
    switch (status) {
      case "processing":
        return (
          <Badge color="warning" variant="soft" className="flex items-center gap-1">
            <CircularProgress
              value="50"
              color="warning"
              loading
              size="xs"
              className="w-3 h-3 animate-spin"
            />
            {t("OnlinePackageBookings.view.statusProcessing")}
          </Badge>
        );
      case "completed":
        return (
          <Badge color="success" variant="soft">
            {t("OnlinePackageBookings.view.statusCompleted")}
          </Badge>
        );
      case "failed":
        return (
          <Badge color="destructive" variant="soft">
            {t("OnlinePackageBookings.view.statusFailed")}
          </Badge>
        );
      default:
        return (
          <Badge color="secondary" variant="soft">
            {status}
          </Badge>
        );
    }
  };

  const isLoading = loadingBooking || loadingRecordings;

  return (
    <section className="py-6 space-y-6">
      {/* Back button and title */}
      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          size="icon"
          onClick={handleBack}
          className="rounded-full"
        >
          {locale === "ar" ? <ArrowRight className="w-5 h-5" /> : <ArrowLeft className="w-5 h-5" />}
        </Button>
        <h3 className="text-2xl font-medium text-default-800">
          {t("OnlinePackageBookings.view.recordingsTitle")}
        </h3>
      </div>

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
                <span className="font-semibold text-muted-foreground">{t("OnlinePackageBookings.view.dayDate")}:</span>{" "}
                <span className="text-default-700 font-medium">{selectedSession.day_date}</span>
              </div>
              <div>
                <span className="font-semibold text-muted-foreground">{t("OnlinePackageBookings.view.fromTime")} - {t("OnlinePackageBookings.view.toTime")}:</span>{" "}
                <span className="text-default-700 font-medium">{selectedSession.from_time} - {selectedSession.to_time}</span>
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

        {isLoading ? (
          <div className="flex justify-center items-center h-[200px]">
            <CircularProgress
              value="50"
              color="primary"
              loading
              size="xs"
              className="w-8 h-8"
            />
          </div>
        ) : recordingsError ? (
          <div className="p-4 bg-destructive/10 border border-destructive/20 text-destructive rounded-lg flex justify-between items-center">
            <span>{recordingsError}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const bookingType = currentData?.type === "single" ? "individual" : "package_item";
                fetchRecordings(itemId, bookingType);
              }}
            >
              {t("OnlinePackageBookings.view.retry")}
            </Button>
          </div>
        ) : recordings.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            {t("OnlinePackageBookings.view.noRecordings")}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {recordings.map((recording) => (
              <div
                key={recording.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-lg hover:border-primary/30 transition-all bg-card/40"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-sm">
                      {t("OnlinePackageBookings.view.recordingId")} #{recording.id}
                    </span>
                    {renderStatusBadge(recording.status)}
                  </div>
                  <div className="text-xs text-muted-foreground space-y-1">
                    <div>
                      <span className="font-medium">{t("OnlinePackageBookings.view.duration")}:</span>{" "}
                      {formatDuration(recording.duration)}
                    </div>
                    <div>
                      <span className="font-medium">{t("OnlinePackageBookings.view.startedAt")}:</span>{" "}
                      {formatDateTime(recording.started_at)}
                    </div>
                    {recording.ended_at && (
                      <div>
                        <span className="font-medium">{t("OnlinePackageBookings.view.endedAt")}:</span>{" "}
                        {formatDateTime(recording.ended_at)}
                      </div>
                    )}
                  </div>
                </div>
                <div className="mt-4 sm:mt-0 flex items-center gap-2">
                  <Button
                    variant={recording.status === "completed" ? "default" : "outline"}
                    size="sm"
                    disabled={recording.status !== "completed"}
                    onClick={() => setSelectedRecordingForPlayback(recording)}
                    className="flex items-center gap-2"
                  >
                    <Icon icon="heroicons:play-solid" className="w-4 h-4" />
                    {t("OnlinePackageBookings.view.play")}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Playback Modal */}
      {selectedRecordingForPlayback && (
        <PlaybackModal
          isOpen={!!selectedRecordingForPlayback}
          onClose={() => setSelectedRecordingForPlayback(null)}
          recordingId={selectedRecordingForPlayback.id}
        />
      )}

      <ToastContainer />
    </section>
  );
}
