import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

export const useSettlementBookingsHook = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const searchParams = useSearchParams();
  const month = searchParams.get("month");
  const type = searchParams.get("type");

  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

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
        setData(result.data);
      }
    } catch (err) {
      console.error("Fetch bookings failed:", err);
    } finally {
      setLoading(false);
    }
  }

  return {
    loading,
    data,
    fetchBookings,
  };
};
