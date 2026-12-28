"use client";
import { useCallback, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { signOut } from "next-auth/react";
import { useNotificationsStore } from "@/store";

let isFetchingCount = false;

const sanitizeId = (val) =>
  val !== null &&
  val !== undefined &&
  val !== "" &&
  String(val) !== "null" &&
  String(val) !== "undefined"
    ? String(val)
    : null;

export const useAdminNotifications = () => {
  const {
    unreadCount,
    counts,
    setUnreadCounts,
    decrementUnreadCount,
  } = useNotificationsStore();

  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 20,
    total: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [markingAll, setMarkingAll] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [openingId, setOpeningId] = useState(null);
  const latestFetchIdRef = useRef(0);

  const t = useTranslations();
  const locale = t("locale");
  const baseUrl = process.env.NEXT_PUBLIC_BACKEND_BASE_URL;

  const getToken = () =>
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const getHeaders = useCallback(
    (includeJson = false) => {
      const token = getToken();
      const headers = {
        Accept: "application/json",
        "Accept-Language": locale,
      };
      if (includeJson) {
        headers["Content-Type"] = "application/json";
      }
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      return headers;
    },
    [locale],
  );

  const handleUnauthorized = useCallback(
    (status) => {
      if (status === 401) {
        if (typeof window !== "undefined") {
          localStorage.removeItem("token");
        }
        signOut({ callbackUrl: `/${locale}/auth/login` });
        return true;
      }
      return false;
    },
    [locale],
  );

  const fetchUnreadCount = useCallback(async () => {
    const token = getToken();
    if (!token || isFetchingCount) return null;
    isFetchingCount = true;
    try {
      const res = await fetch(
        `${baseUrl}/api/admin/inbox-notifications/unread-count`,
        {
          cache: "no-store",
          headers: getHeaders(),
        },
      );
      if (handleUnauthorized(res.status)) return null;
      if (!res.ok) return null;

      const json = await res.json();
      if (json?.data) {
        setUnreadCounts(json.data);
      }
      return json?.data || null;
    } catch (err) {
      return null;
    } finally {
      isFetchingCount = false;
    }
  }, [baseUrl, getHeaders, handleUnauthorized, setUnreadCounts]);

  const fetchNotifications = useCallback(
    async ({
      category = "all",
      booking_category = "",
      unread_only = false,
      page = 1,
      per_page = 20,
    } = {}) => {
      const requestId = ++latestFetchIdRef.current;
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        params.set("category", category || "all");
        if (booking_category) {
          params.set("booking_category", booking_category);
        }
        params.set("unread_only", unread_only ? "1" : "0");
        params.set("per_page", String(per_page));
        params.set("page", String(page));

        const res = await fetch(
          `${baseUrl}/api/admin/inbox-notifications?${params.toString()}`,
          {
            cache: "no-store",
            headers: getHeaders(),
          },
        );
        if (requestId !== latestFetchIdRef.current) return null;
        if (handleUnauthorized(res.status)) return null;

        const json = await res.json();
        if (requestId !== latestFetchIdRef.current) return null;
        if (!res.ok) {
          throw new Error(json?.message || t("Notifications.inbox.errorMessage"));
        }

        const data = json?.data || {};
        setItems(Array.isArray(data.items) ? data.items : []);
        setPagination(
          data.pagination || {
            current_page: page,
            last_page: 1,
            per_page,
            total: 0,
          },
        );
        setUnreadCounts({
          unread_count: data.unread_count,
          counts: data.counts,
        });
        return data;
      } catch (err) {
        if (requestId !== latestFetchIdRef.current) return null;
        const message = err?.message || t("Notifications.inbox.errorMessage");
        setError(message);
        toast.error(message);
        return null;
      } finally {
        if (requestId === latestFetchIdRef.current) {
          setLoading(false);
        }
      }
    },
    [baseUrl, getHeaders, handleUnauthorized, setUnreadCounts, t],
  );

  const markAsRead = useCallback(
    async (id) => {
      const target = items.find((item) => item.id === id);
      const wasUnread = target ? !target.is_read : false;
      try {
        const res = await fetch(
          `${baseUrl}/api/admin/inbox-notifications/${id}/read`,
          {
            method: "POST",
            headers: getHeaders(),
          },
        );
        if (handleUnauthorized(res.status)) return false;

        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          toast.error(json?.message || t("Notifications.inbox.toasts.markReadError"));
          return false;
        }

        const now = new Date().toISOString();
        setItems((prev) =>
          prev.map((item) =>
            item.id === id
              ? { ...item, is_read: true, read_at: item.read_at || now }
              : item,
          ),
        );
        if (json?.data?.counts || json?.data?.unread_count !== undefined) {
          setUnreadCounts(json.data);
        } else if (wasUnread) {
          decrementUnreadCount(target?.type);
        }
        return true;
      } catch (err) {
        toast.error(t("Notifications.inbox.toasts.markReadError"));
        return false;
      }
    },
    [
      baseUrl,
      decrementUnreadCount,
      getHeaders,
      handleUnauthorized,
      items,
      setUnreadCounts,
      t,
    ],
  );

  const markAllAsRead = useCallback(
    async (category) => {
      setMarkingAll(true);
      try {
        const body =
          category === "late_reply" || category === "booking"
            ? { category }
            : {};
        const res = await fetch(
          `${baseUrl}/api/admin/inbox-notifications/read-all`,
          {
            method: "POST",
            headers: getHeaders(true),
            body: JSON.stringify(body),
          },
        );
        if (handleUnauthorized(res.status)) return false;

        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          toast.error(json?.message || t("Notifications.inbox.toasts.markAllError"));
          return false;
        }

        const now = new Date().toISOString();
        setItems((prev) =>
          prev.map((item) => {
            const matches =
              !body.category ||
              (body.category === "late_reply" && item.type === "late_reply") ||
              (body.category === "booking" && item.type !== "late_reply");
            return matches
              ? { ...item, is_read: true, read_at: item.read_at || now }
              : item;
          }),
        );

        if (json?.data?.counts || json?.data?.unread_count !== undefined) {
          setUnreadCounts(json.data);
        } else {
          await fetchUnreadCount();
        }
        toast.success(json?.message || t("Notifications.inbox.toasts.markAllSuccess"));
        return true;
      } catch (err) {
        toast.error(t("Notifications.inbox.toasts.markAllError"));
        return false;
      } finally {
        setMarkingAll(false);
      }
    },
    [baseUrl, fetchUnreadCount, getHeaders, handleUnauthorized, setUnreadCounts, t],
  );

  const deleteNotification = useCallback(
    async (id) => {
      const target = items.find((item) => item.id === id);
      const wasUnread = target ? !target.is_read : false;
      setDeletingId(id);
      try {
        const res = await fetch(
          `${baseUrl}/api/admin/inbox-notifications/${id}`,
          {
            method: "DELETE",
            headers: getHeaders(),
          },
        );
        if (handleUnauthorized(res.status)) return false;

        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          toast.error(json?.message || t("Notifications.inbox.toasts.deleteError"));
          return false;
        }

        setItems((prev) => prev.filter((item) => item.id !== id));
        setPagination((prev) => ({
          ...prev,
          total: Math.max(0, (prev.total || 0) - 1),
        }));

        if (json?.data?.counts || json?.data?.unread_count !== undefined) {
          setUnreadCounts(json.data);
        } else if (wasUnread) {
          decrementUnreadCount(target?.type);
        }

        toast.success(json?.message || t("Notifications.inbox.toasts.deleteSuccess"));
        return true;
      } catch (err) {
        toast.error(t("Notifications.inbox.toasts.deleteError"));
        return false;
      } finally {
        setDeletingId(null);
      }
    },
    [
      baseUrl,
      decrementUnreadCount,
      getHeaders,
      handleUnauthorized,
      items,
      setUnreadCounts,
      t,
    ],
  );

  const openLateReplyLesson = useCallback(
    async (commentId, meta = {}) => {
      const cleanCommentId = sanitizeId(commentId);
      if (!cleanCommentId) return false;
      setOpeningId(cleanCommentId);
      try {
        const res = await fetch(
          `${baseUrl}/api/admin/unread-comments/${cleanCommentId}/token`,
          {
            headers: getHeaders(),
          },
        );
        if (handleUnauthorized(res.status)) return false;

        const response = await res.json().catch(() => ({}));
        if (!res.ok) {
          toast.error(
            response?.message || t("Notifications.inbox.toasts.tokenError"),
          );
          return false;
        }

        const tokenData = response?.data || {};
        const tempToken = tokenData.temp_token;
        const lessonId = sanitizeId(tokenData.lesson_id ?? meta?.lesson_id);
        const teacherId = sanitizeId(tokenData.teacher_id ?? meta?.teacher_id);
        const courseId = sanitizeId(tokenData.course_id ?? meta?.course_id);

        if (!tempToken || !lessonId) {
          toast.error(t("Notifications.inbox.toasts.tokenError"));
          return false;
        }

        const siteBaseUrl = (
          process.env.NEXT_PUBLIC_Main_SITE_URL || "https://smartstudent.live"
        )
          .trim()
          .replace(/\/+$/, "");

        const lessonPath = teacherId
          ? `/${locale || "ar"}/lessons/${lessonId}/${teacherId}`
          : `/${locale || "ar"}/lessons/${lessonId}`;

        const query = new URLSearchParams();
        if (courseId) query.set("course", courseId);
        query.set("temp_token", tempToken);

        const targetUrl = `${siteBaseUrl}${lessonPath}?${query.toString()}`;
        window.open(targetUrl, "_blank", "noopener,noreferrer");
        return true;
      } catch (err) {
        toast.error(err?.message || t("Notifications.inbox.toasts.tokenError"));
        return false;
      } finally {
        setOpeningId(null);
      }
    },
    [baseUrl, getHeaders, handleUnauthorized, locale, t],
  );

  return {
    items,
    pagination,
    unreadCount,
    counts,
    loading,
    error,
    markingAll,
    deletingId,
    openingId,
    fetchNotifications,
    fetchUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    openLateReplyLesson,
  };
};
