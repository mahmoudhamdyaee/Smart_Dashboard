"use client";

import { useEffect, useState, useRef } from "react";
import { useTranslations } from "next-intl";
import {
  Dialog,
  DialogContent,
  DialogHeader,
} from "@/components/ui/dialog";
import { CircularProgress } from "@/components/ui/progress";
import { useSessionRecordings } from "../../../../hooks/useSessionRecordings";
import { AlertTriangle } from "lucide-react";

export default function PlaybackModal({ isOpen, onClose, recordingId }) {
  const t = useTranslations();
  const { fetchSingleRecording } = useSessionRecordings();
  const [videoUrl, setVideoUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const videoRef = useRef(null);

  // Helper to format full video URL if backend returns relative path
  const getFullVideoUrl = (rawUrl) => {
    if (!rawUrl) return "";
    if (rawUrl.startsWith("http://") || rawUrl.startsWith("https://")) {
      return rawUrl;
    }
    const baseUrl = process.env.NEXT_PUBLIC_BACKEND_BASE_URL || "";
    const cleanBase = baseUrl.replace(/\/$/, "");
    const cleanPath = rawUrl.replace(/^\//, "");
    return `${cleanBase}/${cleanPath}`;
  };

  // Fetch the playback URL when the modal opens
  useEffect(() => {
    if (!isOpen || !recordingId) return;

    let isMounted = true;
    setLoading(true);
    setHasError(false);
    setVideoUrl("");

    const loadVideo = async () => {
      try {
        const recordingData = await fetchSingleRecording(recordingId);
        if (!isMounted) return;

        if (recordingData?.playback_url) {
          const finalUrl = getFullVideoUrl(recordingData.playback_url);
          setVideoUrl(finalUrl);
        } else {
          setHasError(true);
        }
      } catch (err) {
        if (isMounted) {
          setHasError(true);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadVideo();

    return () => {
      isMounted = false;
    };
  }, [isOpen, recordingId]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        size="xl"
        className="p-0 overflow-hidden bg-black/95 border-none max-w-4xl"
      >
        <DialogHeader className="p-4 bg-default-900 border-b border-default-800 flex flex-row items-center justify-between">
        </DialogHeader>

        <div className="relative flex flex-col justify-center items-center w-full aspect-video min-h-[350px] bg-black p-4">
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
                {t("OnlinePackageBookings.form.updating")}
              </span>
            </div>
          ) : hasError || !videoUrl ? (
            <div className="flex flex-col items-center gap-4 text-center p-6 max-w-md">
              <AlertTriangle className="w-12 h-12 text-destructive" />
              <div className="space-y-1">
                <p className="text-white text-base font-medium">
                  {t("OnlinePackageBookings.view.playbackError")}
                </p>
              </div>
            </div>
          ) : (
            <div className="relative w-full h-full flex flex-col items-center justify-center">
              <video
                key={videoUrl}
                ref={videoRef}
                controls
                autoPlay
                playsInline
                preload="metadata"
                className="w-full h-full object-contain aspect-video rounded-lg"
                onError={() => {
                  console.error(
                    "Video player failed to load media source:",
                    videoUrl,
                  );
                  setHasError(true);
                }}
              >
                <source src={videoUrl} type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
