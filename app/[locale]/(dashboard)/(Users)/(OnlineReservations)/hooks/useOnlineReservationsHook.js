import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "react-toastify";

export const useOnlineReservationsHook = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [teachers, setTeachers] = useState([]);
  const [loadingTeachers, setLoadingTeachers] = useState(false);
  const [students, setStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(false);

  const token = localStorage.getItem("token");
  const t = useTranslations();
  const locale = t("locale");

  async function getData(
    locale,
    searchQuery = "",
    page = 1,
    startDate = null,
    endDate = null,
  ) {
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/bookings?page=${page}&search=${searchQuery}${startDate ? `&from=${startDate}` : ""}${endDate ? `&to=${endDate}` : ""}`,
        {
          next: { revalidate: 0 },
          headers: {
            Accept: "application/json",
            authorization: `Bearer ${token}`,
            "Accept-Language": locale,
          },
        },
      );

      if (!res.ok) {
        throw new Error("Failed to fetch data");
      }

      const response = await res.json();
      setData(response.data);
      setPagination({
        last_page: response.meta.last_page,
        total: response.meta.total,
        current_page: response.meta.current_page,
        per_page: response.meta.per_page,
      });
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  async function updateBooking(bookingId, teacherId = null) {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/update-urls/bookings`,
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            authorization: `Bearer ${token}`,
            "Accept-Language": locale,
          },
          body: JSON.stringify({
            booking_id: bookingId,
            teacher_id: teacherId,
          }),
        },
      );

      if (!res.ok) {
        throw new Error("Failed to update booking");
      }

      const response = await res.json();
      toast.success(response.message || t("Reservations.toast.updateSuccess"));
      return { success: true, data: response };
    } catch (error) {
      console.log(error);
      toast.error(error.message || t("Reservations.toast.updateError"));
      return { success: false, error };
    }
  }

  async function updateBookingStudent(bookingId, userId) {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/update-urls/bookings`,
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            authorization: `Bearer ${token}`,
            "Accept-Language": locale,
          },
          body: JSON.stringify({
            booking_id: bookingId,
            user_id: userId,
          }),
        },
      );

      const response = await res.json();
      if (!res.ok) {
        throw new Error(response.message || "Failed to update booking");
      }

      toast.success(response.message || t("Reservations.toast.updateSuccess"));
      return { success: true, data: response };
    } catch (error) {
      console.log(error);
      toast.error(error.message || t("Reservations.toast.updateError"));
      return { success: false, error };
    }
  }

  async function fetchStudents(searchQuery = "") {
    setLoadingStudents(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/users-all?search=${searchQuery}&per_page=15`,
        {
          headers: {
            Accept: "application/json",
            authorization: `Bearer ${token}`,
            "Accept-Language": locale,
          },
        },
      );

      if (res.ok) {
        const response = await res.json();
        setStudents(response.data || []);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoadingStudents(false);
    }
  }

  async function changeSchedule(payload) {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/update-booking-time`,
        {
          method: "PUT",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            authorization: `Bearer ${token}`,
            "Accept-Language": locale,
          },
          body: JSON.stringify(payload),
        },
      );

      const response = await res.json();
      if (!res.ok) {
        toast.error(response.message || t("Reservations.toast.updateError"));
        return { success: false, error: response.message };
      }

      toast.success(response.message || t("Reservations.toast.updateSuccess"));
      return { success: true, data: response };
    } catch (error) {
      console.log(error);
      toast.error(error.message || t("Reservations.toast.updateError"));
      return { success: false, error };
    }
  }

  async function fetchTeachers(searchQuery = "") {
    setLoadingTeachers(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/online-teachers?search=${searchQuery}`,
        {
          headers: {
            Accept: "application/json",
            authorization: `Bearer ${token}`,
            "Accept-Language": locale,
          },
        },
      );

      if (res.ok) {
        const response = await res.json();
        setTeachers(response.data || []);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoadingTeachers(false);
    }
  }

  async function rescheduleAdminBooking(bookingId, payload) {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/bookings/${bookingId}/reschedule`,
        {
          method: "PATCH",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            authorization: `Bearer ${token}`,
            "Accept-Language": locale,
          },
          body: JSON.stringify(payload),
        },
      );

      const response = await res.json();
      if (!res.ok) {
        toast.error(response.message || t("Reservations.toast.updateError"));
        return { success: false, error: response.message };
      }

      toast.success(response.message || t("Reservations.toast.updateSuccess"));
      return { success: true, data: response };
    } catch (error) {
      console.log(error);
      toast.error(error.message || t("Reservations.toast.updateError"));
      return { success: false, error };
    }
  }

  async function toggleRecordVideo(bookingId, recordVideo) {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/bookings/${bookingId}/record-video`,
        {
          method: "PATCH",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            authorization: `Bearer ${token}`,
            "Accept-Language": locale,
          },
          body: JSON.stringify({ record_video: recordVideo }),
        },
      );

      const response = await res.json();
      if (!res.ok) {
        toast.error(response.message || t("Reservations.toast.updateError"));
        return { success: false, error: response.message };
      }

      toast.success(
        response.message || t("Reservations.toast.recordVideoSuccess"),
      );
      setData((prev) =>
        prev?.map((item) =>
          item.id === bookingId ? { ...item, record_video: recordVideo } : item,
        ),
      );
      return { success: true, data: response };
    } catch (error) {
      console.log(error);
      toast.error(error.message || t("Reservations.toast.updateError"));
      return { success: false, error };
    }
  }

  async function toggleRecord(bookingId, isRecord) {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/bookings/${bookingId}/record`,
        {
          method: "PATCH",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            authorization: `Bearer ${token}`,
            "Accept-Language": locale,
          },
          body: JSON.stringify({ is_record: isRecord, record: isRecord }),
        },
      );

      const response = await res.json();
      if (!res.ok) {
        toast.error(response.message || t("Reservations.toast.updateError"));
        return { success: false, error: response.message };
      }

      toast.success(
        response.message || t("Reservations.toast.recordSuccess"),
      );
      const updatedData = response?.data;
      setData((prev) =>
        prev?.map((item) =>
          item.id === bookingId
            ? {
                ...item,
                is_record:
                  updatedData?.is_record !== undefined
                    ? updatedData.is_record
                    : isRecord,
                record_video:
                  updatedData?.record_video !== undefined
                    ? updatedData.record_video
                    : isRecord
                    ? item.record_video
                    : false,
              }
            : item,
        ),
      );
      return { success: true, data: response };
    } catch (error) {
      console.log(error);
      toast.error(error.message || t("Reservations.toast.updateError"));
      return { success: false, error };
    }
  }

  async function cancelBooking(bookingId) {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/bookings/${bookingId}`,
        {
          method: "DELETE",
          headers: {
            Accept: "application/json",
            authorization: `Bearer ${token}`,
            "Accept-Language": locale,
          },
        },
      );

      let response = {};
      try {
        response = await res.json();
      } catch {
        response = {};
      }

      if (!res.ok) {
        const message =
          response.message || t("Reservations.toast.cancelError");
        toast.error(message);
        return { success: false, error: message };
      }

      toast.success(response.message || t("Reservations.toast.cancel"));
      return { success: true, data: response };
    } catch (error) {
      console.log(error);
      toast.error(error.message || t("Reservations.toast.cancelError"));
      return { success: false, error };
    }
  }

  return {
    pagination,
    data,
    loading,
    getData,
    page,
    setPage,
    updateBooking,
    cancelBooking,
    changeSchedule,
    rescheduleAdminBooking,
    toggleRecordVideo,
    toggleRecord,
    teachers,
    loadingTeachers,
    fetchTeachers,
    students,
    loadingStudents,
    fetchStudents,
    updateBookingStudent,
  };
};
