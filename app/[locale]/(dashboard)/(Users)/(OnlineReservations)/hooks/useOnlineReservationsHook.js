import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

export const useOnlineReservationsHook = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);

  const token = localStorage.getItem("token");
  const t = useTranslations();
  const locale = t("locale");

  async function getData(locale, searchQuery = "", page = 1, startDate = null, endDate = null) {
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

  return {
    pagination,
    data,
    loading,
    getData,
    page,
    setPage,
  };
};
