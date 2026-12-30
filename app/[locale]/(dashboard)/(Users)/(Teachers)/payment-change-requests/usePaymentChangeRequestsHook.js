"use client";

import { useState, useCallback, useRef } from "react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "react-toastify";

const BASE_PATH = "/api/admin/teachers/payment-change-requests";

function getAuthHeaders(locale, hasJsonBody = false) {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;
  const headers = {
    authorization: `Bearer ${token || ""}`,
    "Accept-Language": locale || "ar",
    Accept: "application/json",
  };
  if (hasJsonBody) {
    headers["Content-Type"] = "application/json";
  }
  return headers;
}

export function usePaymentChangeRequestsHook() {
  const locale = useLocale();
  const t = useTranslations("PaymentChangeRequests");
  const baseUrl = process.env.NEXT_PUBLIC_BACKEND_BASE_URL || "";

  const [requests, setRequests] = useState([]);
  const [meta, setMeta] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 20,
    total: 0,
    pending_count: 0,
  });
  const [pendingCount, setPendingCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const fetchRequestRef = useRef(0);

  const fetchRequests = useCallback(
    async ({ page = 1, status = "", search = "", perPage = 20 } = {}) => {
      const requestId = ++fetchRequestRef.current;
      setLoading(true);
      try {
        const params = new URLSearchParams();
        params.set("page", String(page));
        params.set("per_page", String(perPage));
        if (status && status !== "all") {
          params.set("status", status);
        }
        if (search && search.trim()) {
          params.set("search", search.trim());
        }

        const res = await fetch(`${baseUrl}${BASE_PATH}?${params.toString()}`, {
          headers: getAuthHeaders(locale),
          cache: "no-store",
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(json?.message || t("toast.error"));
        }

        if (requestId !== fetchRequestRef.current) {
          return;
        }

        const rows = Array.isArray(json?.data) ? json.data : [];
        const nextMeta = json?.meta || {
          current_page: page,
          last_page: 1,
          per_page: perPage,
          total: rows.length,
          pending_count: json?.pending_count ?? 0,
        };
        setRequests(rows);
        setMeta(nextMeta);
        setPendingCount(
          typeof json?.pending_count === "number"
            ? json.pending_count
            : (nextMeta.pending_count ?? 0),
        );
      } catch (err) {
        if (requestId === fetchRequestRef.current) {
          toast.error(err?.message || t("toast.error"));
        }
      } finally {
        if (requestId === fetchRequestRef.current) {
          setLoading(false);
        }
      }
    },
    [baseUrl, locale, t],
  );

  const approveRequest = useCallback(
    async (id) => {
      setActionLoadingId(id);
      try {
        const res = await fetch(`${baseUrl}${BASE_PATH}/${id}/approve`, {
          method: "POST",
          headers: getAuthHeaders(locale),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(json?.message || t("toast.error"));
        }
        toast.success(json?.message || t("toast.approved"));
        return true;
      } catch (err) {
        toast.error(err?.message || t("toast.error"));
        return false;
      } finally {
        setActionLoadingId(null);
      }
    },
    [baseUrl, locale, t],
  );

  const rejectRequest = useCallback(
    async (id, rejectionReason = "") => {
      setActionLoadingId(id);
      try {
        const body = rejectionReason.trim()
          ? JSON.stringify({ rejection_reason: rejectionReason.trim() })
          : JSON.stringify({});
        const res = await fetch(`${baseUrl}${BASE_PATH}/${id}/reject`, {
          method: "POST",
          headers: getAuthHeaders(locale, true),
          body,
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(json?.message || t("toast.error"));
        }
        toast.success(json?.message || t("toast.rejected"));
        return true;
      } catch (err) {
        toast.error(err?.message || t("toast.error"));
        return false;
      } finally {
        setActionLoadingId(null);
      }
    },
    [baseUrl, locale, t],
  );

  return {
    requests,
    meta,
    pendingCount,
    loading,
    actionLoadingId,
    fetchRequests,
    approveRequest,
    rejectRequest,
  };
}
