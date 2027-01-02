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

  async function fetchBookings(
    teacherId,
    isArchive = false,
    monthOverride = undefined,
  ) {
    if (!teacherId) return;
    setLoading(true);
    try {
      const effectiveMonth =
        monthOverride !== undefined ? monthOverride : month;
      const queryParams = [];
      if (effectiveMonth) {
        queryParams.push(`month=${encodeURIComponent(effectiveMonth)}`);
      }
      if (!isArchive && type) {
        queryParams.push(`type=${encodeURIComponent(type)}`);
      }
      const queryString = queryParams.length ? `?${queryParams.join("&")}` : "";

      const endpoint = isArchive
        ? `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/teachers/settlement-archive/${teacherId}/bookings${queryString}`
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
