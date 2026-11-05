import { useTranslations } from "next-intl";
import { useState } from "react";

export const useSettlementArchiveHook = () => {
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState(null);
  const [settlements, setSettlements] = useState([]);
  const [settlementOptions, setSettlementOptions] = useState({
    percentage_55: 0,
    percentage_45: 0,
    total_price: 0,
  });

  const token = localStorage.getItem("token");

  const t = useTranslations();
  const locale = t("locale");

  async function fetchSettlementAccounts(
    page = 1,
    searchQuery = "",
    fromDateQuery = "",
    toDateQuery = "",
  ) {
    setLoading(true);
    try {
      // Build query parameters
      let queryParams = `page=${page}`;

      if (searchQuery) {
        queryParams += `&name=${encodeURIComponent(searchQuery)}`;
      }

      if (fromDateQuery) {
        queryParams += `&from_date=${fromDateQuery}`;
      }

      if (toDateQuery) {
        queryParams += `&to_date=${toDateQuery}`;
      }

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/teachers/settlement-archive?${queryParams}`,
        {
          headers: {
            authorization: `Bearer ${token}`,
            Accept: "application/json",
            "Accept-Language": locale,
          },
        },
      );
      const result = await res.json();
      if (res.ok) {
        setSettlements(result.data);
        setPagination(result.meta);
        setSettlementOptions({ ...(result.options || {}), elementary: result.elementary || result.options?.elementary, middle: result.middle || result.options?.middle, high: result.high || result.options?.high });
      }
    } catch (err) {
      console.error("Settlement archive fetch failed:", err);
    } finally {
      setLoading(false);
    }
  }

  return {
    fetchSettlementAccounts,
    settlementOptions,
    settlements,
    pagination,
    loading,
  };
};
