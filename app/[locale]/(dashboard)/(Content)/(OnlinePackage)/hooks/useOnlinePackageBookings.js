import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const useOnlinePackageBookingsHook = () => {
  const [data, setData] = useState(null);
  const [currentData, setCurrentData] = useState(null);
  const [bookingItem, setBookingItem] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const token = localStorage.getItem("token");

  const t = useTranslations();
  const locale = t("locale");
  const PER_PAGE = 15;

  //   Get Data
  async function getData(
    search = "",
    page = 1,
    type = null,
    grade = null,
    course = null,
    date = ""
  ) {
    setLoading(true);
    try {
      const res = await fetch(
        `${
          process.env.NEXT_PUBLIC_BACKEND_BASE_URL
        }/api/admin/bookings-online-packages?search=${search}&page=${page}&per_page=${PER_PAGE}${
          type ? `&type=${type}` : ""
        }${grade ? `&grade_id=${grade}` : ""}${
          course ? `&course_id=${course}` : ""
        }${date ? `&date=${encodeURIComponent(date)}` : ""}`,
        {
          next: { revalidate: 0 },
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        }
      );

      if (!res.ok) {
        throw new Error("Failed to fetch data");
      }

      const response = await res.json();

      setData(response.data.data);
      setPagination({
        last_page: response.data.meta.last_page,
        total: response.data.meta.total,
      });
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  async function getCurrentData(id) {
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/bookings-online-packages/${id}`,
        {
          next: { revalidate: 0 },
          headers: {
            "Accept-Language": locale,
            authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      if (!res.ok) {
        throw new Error("Failed to fetch data");
      }

      const data = await res.json();
      setCurrentData(data.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  async function updateBookingItem(itemId, values) {
    setIsPending(true);
    try {
      const { url, ...payload } = values;
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/updateBookingItem/${itemId}`,
        {
          method: "POST",
          body: JSON.stringify({
            ...payload,
            _method: "PUT",
          }),
          headers: {
            "accept-language": locale,
            Accept: "application/json",
            "content-type": "application/json",
            authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await res.json();
      if (!res.ok) {
        if (data?.message) {
          toast.error(data?.message);
          throw Error(data?.message);
        }
        throw new Error("Failed to update booking item");
      } else {
        toast.success(data?.message);
      }
      return data;
    } catch (error) {
      console.log(error);
      throw error;
    } finally {
      setIsPending(false);
    }
  }

  async function getBookingItem(itemId) {
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/booking-items/${itemId}`,
        {
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        }
      );

      if (!res.ok) {
        throw new Error("Failed to fetch booking item");
      }

      const data = await res.json();
      setBookingItem({
        ...data.data,
        from_time: convert12To24(data.data.from_time),
        to_time: convert12To24(data.data.to_time),
      });
      return data.data;
    } catch (error) {
      console.log(error);
      throw error;
    } finally {
      setLoading(false);
    }
  }

  async function updateBookingTeacher(bookingId, teacherId) {
    setIsPending(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/assignTeacher/${bookingId}`,
        {
          method: "POST",
          body: JSON.stringify({
            teacher_id: teacherId,
          }),
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            "Content-Type": "application/json",
            authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await res.json();
      if (!res.ok) {
        if (data?.message) {
          toast.error(data?.message);
          throw Error(data?.message);
        }
        throw new Error("Failed to update booking teacher");
      } else {
        toast.success(data?.message);
      }
      return data;
    } catch (error) {
      console.log(error);
      throw error;
    } finally {
      setIsPending(false);
    }
  }


  async function togglePackageItemRecordVideo(itemId, recordVideo) {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/bookings-online-package-items/${itemId}/record-video`,
        {
          method: "PATCH",
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            "Content-Type": "application/json",
            authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ record_video: recordVideo }),
        }
      );

      const data = await res.json();
      if (!res.ok) {
        if (data?.message) {
          toast.error(data?.message);
        }
        throw new Error(data?.message || "Failed to update recording mode");
      }

      toast.success(
        data?.message || t("OnlinePackageBookings.view.recordVideoSuccess")
      );
      setCurrentData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          items: prev.items?.map((item) =>
            item.id === itemId ? { ...item, record_video: recordVideo } : item
          ),
        };
      });
      return data;
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

  async function togglePackageItemRecord(itemId, isRecord) {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/bookings-online-package-items/${itemId}/record`,
        {
          method: "PATCH",
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            "Content-Type": "application/json",
            authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ is_record: isRecord, record: isRecord }),
        }
      );

      const response = await res.json();
      if (!res.ok) {
        if (response?.message) {
          toast.error(response?.message);
        }
        throw new Error(
          response?.message || "Failed to update recording status"
        );
      }

      toast.success(
        response?.message || t("OnlinePackageBookings.view.recordSuccess")
      );
      const updatedData = response?.data;
      setCurrentData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          items: prev.items?.map((item) =>
            item.id === itemId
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
              : item
          ),
        };
      });
      return response;
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

  async function togglePackageRecord(packageId, isRecord) {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/bookings-online-packages/${packageId}/record`,
        {
          method: "PATCH",
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            "Content-Type": "application/json",
            authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ is_record: isRecord, record: isRecord }),
        }
      );

      const response = await res.json();
      if (!res.ok) {
        if (response?.message) {
          toast.error(response?.message);
        }
        throw new Error(
          response?.message || "Failed to update package recording status"
        );
      }

      toast.success(
        response?.message || t("OnlinePackageBookings.view.recordSuccess")
      );
      const updatedData = response?.data;
      setCurrentData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          is_record:
            updatedData?.is_record !== undefined
              ? updatedData.is_record
              : isRecord,
          items: prev.items?.map((item) => ({
            ...item,
            is_record: isRecord,
            record_video: isRecord ? item.record_video : false,
          })),
        };
      });
      return response;
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

  async function cancelPackageBooking(bookingId) {
    setIsPending(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/bookings-online-packages/${bookingId}`,
        {
          method: "DELETE",
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        }
      );

      const response = await res.json().catch(() => ({}));
      if (!res.ok) {
        const message =
          response?.message || t("OnlinePackageBookings.toast.cancelError");
        toast.error(message);
        return { success: false, message };
      }

      toast.success(
        response?.message || t("OnlinePackageBookings.toast.cancel")
      );
      return { success: true, data: response?.data };
    } catch (error) {
      console.log(error);
      toast.error(t("OnlinePackageBookings.toast.cancelError"));
      return { success: false, error };
    } finally {
      setIsPending(false);
    }
  }

  return {
    data,
    loading,
    currentData,
    isPending,
    getCurrentData,
    pagination,
    getData,
    updateBookingItem,
    getBookingItem,
    updateBookingTeacher,
    togglePackageItemRecordVideo,
    togglePackageItemRecord,
    togglePackageRecord,
    cancelPackageBooking,
    bookingItem,
  };
};

function convert12To24(time12) {
  const [time, modifier] = time12.split(" ");
  let [hours, minutes] = time.split(":").map(Number);

  if (modifier === "PM" && hours !== 12) {
    hours += 12;
  }

  if (modifier === "AM" && hours === 12) {
    hours = 0;
  }

  return `${hours.toString().padStart(2, "0")}:${minutes
    .toString()
    .padStart(2, "0")}`;
}
