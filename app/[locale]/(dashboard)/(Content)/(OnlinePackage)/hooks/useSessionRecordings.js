"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useTranslations } from "next-intl";
import { toast } from "react-toastify";

export const useSessionRecordings = () => {
  const [recordings, setRecordings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pollingIds, setPollingIds] = useState({}); // Map of recordingId -> intervalId

  const t = useTranslations();
  const locale = t("locale");
  const pollingIntervals = useRef({});

  // Helper to get authorization headers
  const getHeaders = useCallback(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    return {
      Accept: "application/json",
      authorization: token ? `Bearer ${token}` : "",
      "Accept-Language": locale,
    };
  }, [locale]);

  // Fetch all recordings for a session
  const fetchRecordings = useCallback(async (sessionId, bookingType = "individual") => {
    if (!sessionId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/sessions/${sessionId}/recordings?type=${bookingType}`,
        {
          next: { revalidate: 0 },
          headers: getHeaders(),
        }
      );

      if (res.status === 401 || res.status === 403) {
        throw new Error("unauthorized");
      }

      if (!res.ok) {
        throw new Error("failed_fetch");
      }

      const response = await res.json();
      // Handle potential pagination structure gracefully (if response.data.data exists)
      const data = response.data?.data || response.data || [];
      setRecordings(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching recordings:", err);
      if (err.message === "unauthorized") {
        setError(t("Reservations.toast.unauthorized") || "You are not authorized to view this recording");
      } else {
        setError(t("Reservations.toast.error") || "An error occurred while fetching recordings");
      }
    } finally {
      setLoading(false);
    }
  }, [getHeaders, t]);

  // Fetch a single recording with temporary playback URL
  const fetchSingleRecording = useCallback(async (recordingId) => {
    if (!recordingId) return null;
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/recordings/${recordingId}`,
        {
          next: { revalidate: 0 },
          headers: getHeaders(),
        }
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
        toast.error(t("Reservations.toast.unauthorized") || "You are not authorized to view this recording");
      }
      throw err;
    }
  }, [getHeaders, t]);

  // Stop polling for a specific recording
  const stopPolling = useCallback((recordingId) => {
    if (pollingIntervals.current[recordingId]) {
      clearInterval(pollingIntervals.current[recordingId]);
      delete pollingIntervals.current[recordingId];
      setPollingIds((prev) => {
        const next = { ...prev };
        delete next[recordingId];
        return next;
      });
    }
  }, []);

  // Update a single recording item in the list state
  const updateRecordingInList = useCallback((updatedRecording) => {
    if (!updatedRecording) return;
    setRecordings((prev) =>
      prev.map((rec) => (rec.id === updatedRecording.id ? updatedRecording : rec))
    );
  }, []);

  // Start polling status of a single processing recording
  const startPolling = useCallback((recordingId) => {
    // Avoid duplicate polling for the same recording
    if (pollingIntervals.current[recordingId]) return;

    const poll = async () => {
      try {
        const recordingData = await fetchSingleRecording(recordingId);
        if (recordingData) {
          updateRecordingInList(recordingData);
          if (recordingData.status === "completed" || recordingData.status === "failed") {
            stopPolling(recordingId);
          }
        }
      } catch (err) {
        console.error(`Polling failed for recording ${recordingId}:`, err);
      }
    };

    // Run immediately first, then start interval
    poll();
    const intervalId = setInterval(poll, 30000); // Poll every 30 seconds

    pollingIntervals.current[recordingId] = intervalId;
    setPollingIds((prev) => ({
      ...prev,
      [recordingId]: intervalId,
    }));
  }, [fetchSingleRecording, updateRecordingInList, stopPolling]);

  // Cleanup all intervals on unmount
  useEffect(() => {
    return () => {
      Object.keys(pollingIntervals.current).forEach((id) => {
        clearInterval(pollingIntervals.current[id]);
      });
    };
  }, []);

  return {
    recordings,
    loading,
    error,
    pollingIds,
    fetchRecordings,
    fetchSingleRecording,
    startPolling,
    stopPolling,
  };
};
