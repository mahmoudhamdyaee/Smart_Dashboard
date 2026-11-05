import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const useSettlementTeacherHook = () => {
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState(null);
  const [settlements, setSettlements] = useState([]);
  const [settlementOptions, setSettlementOptions] = useState({
    percentage_55: 0,
    percentage_45: 0,
  });

  const token = localStorage.getItem("token");

  const t = useTranslations();
  const locale = t("locale");

  async function fetchSettlementAccounts(
    page = 1,
    searchQuery = "",
    // fromDateQuery = "",
    // toDateQuery = "",
    monthQuery = "",
    typeQuery = "",
  ) {
    setLoading(true);
    try {
      // Build query parameters
      let queryParams = `page=${page}`;

      if (searchQuery) {
        queryParams += `&name=${encodeURIComponent(searchQuery)}`;
      }

      // if (fromDateQuery) {
      //   queryParams += `&from_date=${fromDateQuery}`;
      // }

      // if (toDateQuery) {
      //   queryParams += `&to_date=${toDateQuery}`;
      // }

      if (monthQuery) {
        queryParams += `&month=${monthQuery}`;
      }
      if (typeQuery) {
        queryParams += `&type=${typeQuery}`;
      }

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/teachers/second-settlement-account?${queryParams}`,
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
      console.error("Settlement fetch failed:", err);
    } finally {
      setLoading(false);
    }
  }

  // POST /api/admin/teachers/settlement (settle all)
  async function settleAllAccounts(
    page = 1,
    searchQuery = "",
    // fromDateQuery = "",
    // toDateQuery = "",
    monthQuery = "",
  ) {
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/teachers/second-settlement${monthQuery ? `?month=${monthQuery}` : ""}`,
        {
          method: "POST",
          headers: {
            authorization: `Bearer ${token}`,
            Accept: "application/json",
            "Content-Type": "application/json",
          },
        },
      );
      const result = await res.json();
      if (res.ok) {
        toast.success(t("settlements.toast.success"));
        fetchSettlementAccounts(
          page,
          searchQuery,
          // fromDateQuery,
          // toDateQuery,
          monthQuery,
        );
      } else {
        toast.error(result.message || t("settlements.toast.failed"));
      }
    } catch (err) {
      toast.error(t("settlements.toast.failed"));
    } finally {
      setLoading(false);
    }
  }
  async function settleOneAccount(
    id,
    page = 1,
    searchQuery = "",
    // fromDateQuery = "",
    // toDateQuery = "",
    monthQuery = "",
  ) {
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/teachers/second-single-settlement/${id}${monthQuery ? `?month=${monthQuery}` : ""}`,
        {
          method: "POST",
          headers: {
            authorization: `Bearer ${token}`,
            Accept: "application/json",
            "Content-Type": "application/json",
          },
        },
      );
      const result = await res.json();
      if (res.ok) {
        toast.success(result.message || t("settlements.toast.success"));
        fetchSettlementAccounts(
          page,
          searchQuery,
          // fromDateQuery,
          // toDateQuery,
          monthQuery,
        );
      } else {
        toast.error(result.message || t("settlements.toast.failed"));
      }
    } catch (err) {
      toast.error(t("settlements.toast.failed"));
    } finally {
      setLoading(false);
    }
  }

  return {
    fetchSettlementAccounts,
    settlementOptions,
    settlements,
    settleAllAccounts,
    pagination,
    loading,
    settleOneAccount,
  };
};
