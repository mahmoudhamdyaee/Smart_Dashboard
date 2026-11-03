import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { format } from "date-fns";

export const useSettlementBookingsHook = () => {
  const [loading, setLoading] = useState(false);
  const [teacher, setTeacher] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [summary, setSummary] = useState(null);
  const searchParams = useSearchParams();
  const month = searchParams.get("month");
  const type = searchParams.get("type");

  const token = localStorage.getItem("token");

  const t = useTranslations();
  const locale = t("locale");

  async function fetchBookings(teacherId, isArchive = false) {
    if (!teacherId) return;
    setLoading(true);
    try {
      let queryParams = [];
      if (month) queryParams.push(`month=${month}`);
      if (type) queryParams.push(`type=${type}`);
      const queryString = queryParams.length ? `?${queryParams.join("&")}` : "";

      const endpoint = isArchive
        ? `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/teachers/settlement-archive/${teacherId}/bookings`
        : `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/teachers/second-settlement-account/${teacherId}/bookings${queryString}`;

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
        setSummary({
          teaching_profit: result.data?.teaching_profit,
          supervisor_profit: result.data?.supervisor_profit,
          grand_total_profit: result.data?.grand_total_profit,
          total_price: result.data?.total_price,
          advance_paid: result.data?.advance_paid,
          net_due: result.data?.net_due,
          supervised_teachers: result.data?.supervised_teachers,
        });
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
    summary,
    fetchBookings,
  };
};
