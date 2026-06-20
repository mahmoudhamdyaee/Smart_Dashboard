import { useTranslations } from "next-intl";
import { useState } from "react";

export const useSettlementBookingsHook = () => {
  const [loading, setLoading] = useState(false);
  const [teacher, setTeacher] = useState(null);
  const [bookings, setBookings] = useState([]);

  const token = localStorage.getItem("token");

  const t = useTranslations();
  const locale = t("locale");

  async function fetchBookings(teacherId, isArchive = false) {
    if (!teacherId) return;
    setLoading(true);
    try {
      const endpoint = isArchive
        ? `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/teachers/settlement-archive/${teacherId}/bookings`
        : `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/teachers/second-settlement-account/${teacherId}/bookings`;

      const res = await fetch(endpoint, {
        headers: {
          authorization: `Bearer ${token}`,
          Accept: "application/json",
          "Accept-Language": locale,
        },
      });
      const result = await res.json();
      if (res.ok) {
        setTeacher(result.data?.teacher || null);
        setBookings(result.data?.bookings || []);
      }
    } catch (err) {
      console.error("Fetch bookings failed:", err);
    } finally {
      setLoading(false);
    }
  }

  return {
    loading,
    teacher,
    bookings,
    fetchBookings,
  };
};
