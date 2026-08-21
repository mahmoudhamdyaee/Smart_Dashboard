"use client";
import { useTranslations } from "next-intl";
import { useState, useEffect, useCallback } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const useProfitArchiveHook = () => {
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;
  const t = useTranslations();
  const locale = t("locale");

  // Fetch profit archive data
  const getProfitArchive = useCallback(
    async (searchTerm = debouncedSearch, pageNumber = page, currentLocale = locale) => {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams();
        if (searchTerm && searchTerm.trim() !== "") {
          queryParams.append("search", searchTerm.trim());
        }
        if (pageNumber) {
          queryParams.append("page", pageNumber);
        }

        const queryString = queryParams.toString() ? `?${queryParams.toString()}` : "";
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/teachers/profit-archive${queryString}`,
          {
            headers: {
              authorization: `Bearer ${token}`,
              "Accept-Language": currentLocale || "ar",
              Accept: "application/json",
            },
            next: { revalidate: 0 },
          }
        );

        if (!res.ok) {
          throw new Error("Failed to fetch profit archive");
        }

        const response = await res.json();
        setData(response.data || []);
        setPagination(response.pagination || null);
      } catch (error) {
        console.error("Error fetching profit archive:", error);
        toast.error(t("ProfitArchive.fetchError") || "حدث خطأ أثناء جلب أرشيف الأرباح");
      } finally {
        setLoading(false);
      }
    },
    [token, locale, debouncedSearch, page, t]
  );

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Reset page to 1 when search changes
  useEffect(() => {
    if (debouncedSearch !== "") {
      setPage(1);
    }
  }, [debouncedSearch]);

  // Fetch data on dependency changes
  useEffect(() => {
    getProfitArchive(debouncedSearch, page, locale);
  }, [debouncedSearch, page, locale, getProfitArchive]);

  return {
    data,
    pagination,
    loading,
    page,
    setPage,
    searchQuery,
    setSearchQuery,
    debouncedSearch,
    getProfitArchive,
  };
};
