"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "react-toastify";

export const useSessionRecordings = () => {
  const [recordings, setRecordings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({});

  const t = useTranslations();
  const locale = t("locale");

  // Helper to get authorization headers
  const getHeaders = () => {
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    return {
      Accept: "application/json",
      authorization: token ? `Bearer ${token}` : "",
      "Accept-Language": locale,
    };
  };

  // Fetch all recordings for a session
  const fetchRecordings = async (
    sessionId,
    bookingType = "package_item",
    page = 1,
    perPage = 15,
  ) => {
    if (!sessionId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/sessions/${sessionId}/recordings?type=${bookingType}&page=${page}&per_page=${perPage}`,
        {
          next: { revalidate: 0 },
          headers: getHeaders(),
        },
      );

      if (res.status === 401 || res.status === 403) {
        throw new Error("unauthorized");
      }

      if (!res.ok) {
        throw new Error("failed_fetch");
      }

      const response = await res.json();
      const data = response.data?.data || response.data || [];
      setRecordings(Array.isArray(data) ? data : []);
      setPagination(response.meta);
    } catch (err) {
      console.error("Error fetching recordings:", err);
      setError(t("Reservations.toast.error"));
    } finally {
      setLoading(false);
    }
  };

  // Fetch a single recording with temporary playback URL
  const fetchSingleRecording = async (recordingId) => {
    if (!recordingId) return null;
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/recordings/${recordingId}`,
        {
          next: { revalidate: 0 },
          headers: getHeaders(),
        },
      );

      if (res.status === 401 || res.status === 403) {
        throw new Error("unauthorized");
      }

      if (!res.ok) {
        throw new Error("failed_fetch");
      }

      const response = await res.json();
      return response.data || null;
    } catch (err) {
      console.error(`Error fetching recording ${recordingId}:`, err);
      if (err.message === "unauthorized") {
        toast.error(t("Reservations.toast.unauthorized"));
      }
      throw err;
    }
  };

  // Fetch all recordings globally across all sessions with optional filters
  const fetchAllRecordings = async (
    page = 1,
    perPage = 15,
    search = "",
    type = null,
    date = null,
  ) => {
    setLoading(true);
    setError(null);
    try {
      let url = `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/recordings?page=${page}&per_page=${perPage}`;
      if (search) url += `&search=${encodeURIComponent(search)}`;
      if (type) url += `&type=${encodeURIComponent(type)}`;
      if (date) url += `&date=${encodeURIComponent(date)}`;

      const res = await fetch(url, {
        next: { revalidate: 0 },
        headers: getHeaders(),
      });

      if (res.status === 401 || res.status === 403) {
        throw new Error("unauthorized");
      }

      if (!res.ok) {
        throw new Error("failed_fetch");
      }

      const response = await res.json();
      setRecordings(Array.isArray(response.data) ? response.data : []);
      setPagination(response.meta);
    } catch (err) {
      console.error("Error fetching all recordings:", err);
      if (err.message === "unauthorized") {
        setError(t("Reservations.toast.unauthorized"));
      } else {
        setError(t("Reservations.toast.error"));
      }
    } finally {
      setLoading(false);
    }
  };

  // Delete a recording by ID
  const deleteRecording = async (recordingId) => {
    if (!recordingId) return false;
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/recordings/${recordingId}`,
        {
          method: "DELETE",
          headers: getHeaders(),
        },
      );

      if (res.status === 401 || res.status === 403) {
        throw new Error("unauthorized");
      }

      if (!res.ok) {
        throw new Error("failed_delete");
      }

      const response = await res.json();
      toast.success(response.message);

      // Remove deleted recording from list state
      setRecordings((prev) => prev.filter((r) => r.id !== recordingId));
      return true;
    } catch (err) {
      console.error(`Error deleting recording ${recordingId}:`, err);
      if (err.message === "unauthorized") {
        toast.error(t("Reservations.toast.unauthorized"));
      } else {
        toast.error(t("Reservations.toast.error"));
      }
      return false;
    }
  };

  // Download recording video URL
  const downloadRecordingVideo = async (recordingId) => {
    if (!recordingId) return;
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/recordings/${recordingId}/download`,
        {
          next: { revalidate: 0 },
          headers: getHeaders(),
        },
      );
      if (!res.ok) throw new Error("failed_download");
      const response = await res.json();
      const url = response.data?.download_url;
      if (url) {
        window.open(url, "_blank");
      } else {
        toast.error(t("Reservations.toast.error"));
      }
    } catch (err) {
      console.error(`Error downloading recording video ${recordingId}:`, err);
      toast.error(t("Reservations.toast.error"));
    }
  };

  // Download recording audio URL
  const downloadRecordingAudio = async (recordingId) => {
    if (!recordingId) return;
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/recordings/${recordingId}/download-audio`,
        {
          next: { revalidate: 0 },
          headers: getHeaders(),
        },
      );
      if (!res.ok) throw new Error("failed_download");
      const response = await res.json();
      const url =
        response.data?.download_url ||
        response.data?.url ||
        response.download_url;
      if (url) {
        window.open(url, "_blank");
      } else {
        toast.error(t("Reservations.toast.error"));
      }
    } catch (err) {
      console.error(`Error downloading recording audio ${recordingId}:`, err);
      toast.error(t("Reservations.toast.error"));
    }
  };

  // Download recording transcript URL
  const downloadRecordingTranscript = async (recordingId) => {
    if (!recordingId) return;
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/recordings/${recordingId}/transcript`,
        {
          next: { revalidate: 0 },
          headers: getHeaders(),
        },
      );
      if (!res.ok) throw new Error("failed_download");
      const response = await res.json();
      const url = response.data?.download_url;
      if (url) {
        window.open(url, "_blank");
      } else {
        toast.error(t("Reservations.toast.error"));
      }
    } catch (err) {
      console.error(
        `Error downloading recording transcript ${recordingId}:`,
        err,
      );
      toast.error(t("Reservations.toast.error"));
    }
  };

  return {
    recordings,
    loading,
    error,
    pagination,
    fetchRecordings,
    fetchAllRecordings,
    fetchSingleRecording,
    deleteRecording,
    downloadRecordingVideo,
    downloadRecordingAudio,
    downloadRecordingTranscript,
  };
};
