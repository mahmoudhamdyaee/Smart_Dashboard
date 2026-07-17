"use client";

import { useEffect, useState, useRef } from "react";
import { useTranslations } from "next-intl";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CircularProgress } from "@/components/ui/progress";
import { useSessionRecordings } from "../../../../hooks/useSessionRecordings";
import { toast } from "react-toastify";

export default function PlaybackModal({ isOpen, onClose, recordingId }) {
  const t = useTranslations();
  const { fetchSingleRecording } = useSessionRecordings();
  const [videoUrl, setVideoUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const videoRef = useRef(null);
  const retryCount = useRef(0);

  // Fetch the playback URL when the modal opens
  useEffect(() => {
    if (!isOpen || !recordingId) return;

    setLoading(true);
    setVideoUrl("");
    retryCount.current = 0;

    const loadVideo = async () => {
      try {
        const recordingData = await fetchSingleRecording(recordingId);
        if (recordingData?.playback_url) {
          setVideoUrl(recordingData.playback_url);
        } else {
          toast.error(t("Reservations.toast.error") || "Recording unavailable");
          onClose();
        }
      } catch (err) {
        toast.error(t("Reservations.toast.error") || "Failed to load recording");
        onClose();
      } finally {
        setLoading(false);
      }
    };

    loadVideo();
  }, [isOpen, recordingId, fetchSingleRecording, onClose, t]);

  // Handle video error (e.g. S3 signed URL expired / 403) by re-fetching URL and retrying
  const handleVideoError = async (e) => {
    // Prevent infinite retry loop
    if (retryCount.current >= 2) {
      toast.error(t("Reservations.toast.error") || "Playback failed");
      return;
    }

    retryCount.current += 1;
    console.log(`Video playback failed, attempt ${retryCount.current}. Re-fetching playback URL...`);
    
    // Save current play state if possible
    const currentTime = videoRef.current ? videoRef.current.currentTime : 0;

    try {
      const recordingData = await fetchSingleRecording(recordingId);
      if (recordingData?.playback_url) {
        toast.info(t("OnlinePackageBookings.view.playbackError") || "Refreshing playback link...");
        setVideoUrl(recordingData.playback_url);

        // Allow source update to register in DOM
        setTimeout(() => {
          if (videoRef.current) {
            videoRef.current.load();
            videoRef.current.currentTime = currentTime;
            videoRef.current.play().catch((err) => {
              console.warn("Auto-play failed after source refresh:", err);
            });
          }
        }, 100);
      }
    } catch (err) {
      console.error("Failed to refresh playback URL on video error:", err);
      toast.error(t("Reservations.toast.error") || "Playback failed");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent size="xl" className="p-0 overflow-hidden bg-black/95 border-none max-w-4xl">
        <DialogHeader className="p-4 bg-default-900 border-b border-default-800 flex flex-row items-center justify-between">
          <DialogTitle className="text-white text-lg font-medium">
            {t("OnlinePackageBookings.view.recordingsTitle") || "Session Recording"}
          </DialogTitle>
        </DialogHeader>

        <div className="relative flex justify-center items-center w-full aspect-video min-h-[300px] bg-black">
          {loading ? (
            <div className="flex flex-col items-center gap-3">
              <CircularProgress
                value="50"
                color="primary"
                loading
                size="md"
                className="w-10 h-10"
              />
              <span className="text-sm text-default-400">
                {t("OnlinePackageBookings.form.updating") || "Loading video..."}
              </span>
            </div>
          ) : videoUrl ? (
            <video
              ref={videoRef}
              src={videoUrl}
              controls
              autoPlay
              className="w-full h-full object-contain aspect-video"
              onError={handleVideoError}
            />
          ) : (
            <span className="text-default-400 text-sm">
              {t("OnlinePackageBookings.view.noRecordings") || "Failed to load video"}
            </span>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
