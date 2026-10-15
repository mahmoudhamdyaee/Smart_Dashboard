import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const useAdminMeetingsHook = () => {
  const [data, setData] = useState(null);
  const [meeting, setMeeting] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const token = localStorage.getItem("token");
  const t = useTranslations();
  const locale = t("locale");

  // Get Meetings List
  async function getMeetings(search = "", page = 1, date = "", status = "") {
    setLoading(true);
    try {
      const query = new URLSearchParams();
      if (search) query.append("search", search);
      if (page) query.append("page", page);
      if (date) query.append("date", date);
      if (status) query.append("status", status);

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/admin-meetings?${query.toString()}`,
        {
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!res.ok) {
        throw new Error("Failed to fetch meetings");
      }

      const response = await res.json();
      setData(response.data || response.data?.data || []);
      if (response.meta || response.data?.meta) {
        const meta = response.meta || response.data.meta;
        setPagination({
          last_page: meta.last_page,
          total: meta.total,
          current_page: meta.current_page,
          per_page: meta.per_page,
        });
      }
    } catch (error) {
      console.error("Error fetching meetings:", error);
    } finally {
      setLoading(false);
    }
  }

  // Get Single Meeting Details
  async function getMeeting(id) {
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/admin-meetings/${id}`,
        {
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!res.ok) {
        throw new Error("Failed to fetch meeting details");
      }

      const response = await res.json();
      const meetingData = response.data || response;
      setMeeting(meetingData);
      return meetingData;
    } catch (error) {
      console.error("Error fetching meeting:", error);
      toast.error(error?.message || "Error fetching meeting details");
      return null;
    } finally {
      setLoading(false);
    }
  }

  // Create Meeting
  async function createMeeting(payload) {
    setIsPending(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/admin-meetings`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Accept-Language": locale,
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        },
      );

      const response = await res.json();
      if (!res.ok) {
        toast.error(response?.message || "Failed to create meeting");
        return { success: false, message: response?.message };
      }

      toast.success(
        response?.message || t("AdminMeetings.toast.createSuccess"),
      );
      return { success: true, data: response.data || response };
    } catch (error) {
      console.error("Error creating meeting:", error);
      toast.error(error?.message || "Failed to create meeting");
      return { success: false, message: error?.message };
    } finally {
      setIsPending(false);
    }
  }

  // Update Meeting
  async function updateMeeting(id, payload) {
    setIsPending(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/admin-meetings/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "Accept-Language": locale,
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        },
      );

      const response = await res.json();
      if (!res.ok) {
        toast.error(response?.message || "Failed to update meeting");
        return { success: false, message: response?.message };
      }

      toast.success(
        response?.message || t("AdminMeetings.toast.updateSuccess"),
      );
      return { success: true, data: response.data || response };
    } catch (error) {
      console.error("Error updating meeting:", error);
      toast.error(error?.message || "Failed to update meeting");
      return { success: false, message: error?.message };
    } finally {
      setIsPending(false);
    }
  }

  // Delete Meeting
  async function deleteMeeting(
    id,
    searchQuery = "",
    page = 1,
    date = "",
    status = "",
  ) {
    setDeletingId(id);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/admin-meetings/${id}`,
        {
          method: "DELETE",
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const response = await res.json();
      if (!res.ok) {
        toast.error(response?.message || "Failed to delete meeting");
        return { success: false };
      }

      toast.success(
        response?.message || t("AdminMeetings.toast.deleteSuccess"),
      );
      getMeetings(searchQuery, page, date, status);
      return { success: true };
    } catch (error) {
      console.error("Error deleting meeting:", error);
      toast.error(error?.message || "Failed to delete meeting");
      return { success: false };
    } finally {
      setDeletingId(null);
    }
  }

  // Get Admin Meeting Token & Open Room
  async function joinMeetingAsAdmin(id) {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/admin-meetings/${id}/token`,
        {
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const response = await res.json();
      if (!res.ok) {
        throw new Error(response?.message || "Failed to get meeting token");
      }
      const joinUrl = response.data?.join_url;
      if (joinUrl) {
        window.open(joinUrl, "_blank", "noopener,noreferrer");
      } else if (response.data?.token) {
        const mainSiteUrl = process.env.NEXT_PUBLIC_Main_SITE_URL || "";
        const targetUrl = `${mainSiteUrl}/live-class?token=${response.data?.token}`;
        window.open(targetUrl, "_blank", "noopener,noreferrer");
      }
      return response;
    } catch (error) {
      console.error("Error getting meeting token:", error);
      toast.error(error?.message || "Failed to join meeting");
      return null;
    }
  }

  // Toggle Video Recording mode
  async function toggleMeetingRecordVideo(meetingId, recordVideo) {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/admin-meetings/${meetingId}/record-video`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            "Accept-Language": locale,
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ record_video: recordVideo }),
        },
      );

      const response = await res.json();
      if (!res.ok) {
        toast.error(response?.message || "Failed to update recording mode");
        return { success: false, message: response?.message };
      }

      toast.success(
        response?.message || t("AdminMeetings.toast.recordVideoSuccess"),
      );
      setData((prev) =>
        Array.isArray(prev)
          ? prev.map((m) =>
              m.id === meetingId ? { ...m, record_video: recordVideo } : m,
            )
          : prev,
      );
      if (meeting && meeting.id === meetingId) {
        setMeeting((prev) =>
          prev ? { ...prev, record_video: recordVideo } : prev,
        );
      }
      return { success: true, data: response.data || response };
    } catch (error) {
      console.error("Error updating recording mode:", error);
      toast.error(error?.message || "Failed to update recording mode");
      return { success: false, message: error?.message };
    }
  }

  async function toggleMeetingRecord(meetingId, isRecord) {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/admin-meetings/${meetingId}/record`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            "Accept-Language": locale,
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ is_record: isRecord, record: isRecord }),
        },
      );

      const response = await res.json();
      if (!res.ok) {
        toast.error(response?.message || "Failed to update recording status");
        return { success: false, message: response?.message };
      }

      toast.success(
        response?.message || t("AdminMeetings.toast.recordSuccess"),
      );
      const updatedData = response?.data;
      setData((prev) =>
        Array.isArray(prev)
          ? prev.map((m) =>
              m.id === meetingId
                ? {
                    ...m,
                    is_record:
                      updatedData?.is_record !== undefined
                        ? updatedData.is_record
                        : isRecord,
                    record_video:
                      updatedData?.record_video !== undefined
                        ? updatedData.record_video
                        : isRecord
                        ? m.record_video
                        : false,
                  }
                : m,
            )
          : prev,
      );
      if (meeting && meeting.id === meetingId) {
        setMeeting((prev) =>
          prev
            ? {
                ...prev,
                is_record:
                  updatedData?.is_record !== undefined
                    ? updatedData.is_record
                    : isRecord,
                record_video:
                  updatedData?.record_video !== undefined
                    ? updatedData.record_video
                    : isRecord
                    ? prev.record_video
                    : false,
              }
            : prev,
        );
      }
      return { success: true, data: response.data || response };
    } catch (error) {
      console.error("Error updating recording status:", error);
      toast.error(error?.message || "Failed to update recording status");
      return { success: false, message: error?.message };
    }
  }

  return {
    data,
    meeting,
    pagination,
    page,
    setPage,
    loading,
    isPending,
    deletingId,
    getMeetings,
    getMeeting,
    createMeeting,
    updateMeeting,
    deleteMeeting,
    joinMeetingAsAdmin,
    toggleMeetingRecordVideo,
    toggleMeetingRecord,
  };
};
