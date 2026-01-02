import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const useOnlinePackageBookingsHook = () => {
  const [data, setData] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [currentData, setCurrentData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const token = localStorage.getItem("token");

  const t = useTranslations();
  const locale = t("locale");
  const router = useRouter();
  const PER_PAGE = 15;

  //   Get Data
  async function getData(search = "", page = 1) {
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/bookings-online-packages?search=${search}&page=${page}&per_page=${PER_PAGE}`,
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

  // const EditData = async (id, values) => {
  //   const formData = new FormData();
  //   formData.append("type", values["type"] ?? "single");
  //   formData.append("name", values["name"] ?? "");
  //   formData.append("price", values["price"] ?? "");
  //   formData.append(
  //     "price_after_discount",
  //     values["price_after_discount"] ?? ""
  //   );
  //   formData.append("description", values["description"] ?? "");
  //   formData.append("grade_id", values["grade_id"] ?? "");
  //   formData.append("stage_id", values["stage_id"] ?? "");
  //   formData.append("term_id", values["term_id"] ?? "");
  //   formData.append("course_id", values["course_id"] ?? "");
  //   formData.append("from_time", values["from_time"] ?? "");
  //   formData.append("to_time", values["to_time"] ?? "");
  //   formData.append("week_day", values["week_day"] ?? "");
  //   formData.append("number_of_sessions", values["number_of_sessions"] ?? "");
  //   formData.append("specialty", values["specialty"] ?? "Literary");
  //   formData.append("_method", "PUT");

  //   try {
  //     setIsPending(true);
  //     const res = await fetch(
  //       `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/online-packages/${id}`,
  //       {
  //         body: formData,
  //         method: "POST",
  //         headers: {
  //           Accept: "application/json",
  //           authorization: `Bearer ${token}`,
  //         },
  //       }
  //     );
  //     const data = await res.json();
  //     if (!res.ok) {
  //       if (data?.message) {
  //         toast.error(data?.message);
  //         throw Error(data?.message);
  //       }
  //       throw new Error("Failed to update online packages");
  //     } else {
  //       toast.success(data?.message);
  //       router.push(`/${locale}/show-online-packages`);
  //     }
  //     return data;
  //   } catch (error) {
  //     console.log(error);
  //   } finally {
  //     getData(locale);
  //     setIsPending(false);
  //   }
  // };

  async function updateBookingItem(itemId, values) {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/updateBookingItem/${itemId}`,
        {
          method: "POST",
          body: JSON.stringify({
            ...values,
            _method: "PUT",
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
        throw new Error("Failed to update booking item");
      } else {
        toast.success(data?.message);
      }
      return data;
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

  async function getBookingItem(itemId) {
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
      return data.data;
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

  async function updateBookingTeacher(bookingId, teacherId) {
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
  };
};
