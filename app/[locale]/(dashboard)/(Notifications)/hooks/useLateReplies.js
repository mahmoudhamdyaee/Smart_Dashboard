import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNotificationsStore } from "@/store";
import { signOut } from "next-auth/react";

let isFetching = false;

export const useLateRepliesHook = () => {
  const { allComments, removeUnreadComment, setAllComments } =
    useNotificationsStore();
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const [selectedNotificationId, setSelectedNotificationId] = useState(null);
  const [openingLessonId, setOpeningLessonId] = useState(null);

  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;
  const t = useTranslations();
  const locale = t("locale");

  async function getNotifications() {
    if (isFetching) return;
    isFetching = true;
    setLoadingNotifications(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/unread-comments`,
        {
          next: { revalidate: 0 },
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        },
      );
      if (res.status === 401) {
        localStorage.removeItem("token");
        signOut({ callbackUrl: `/${locale}/auth/login` });
        return null;
      }
      if (!res.ok) {
        throw new Error("Failed to fetch notifications");
      }

      

      const response = await res.json();
      setAllComments(response.data || []);

      return response;
    } catch (error) {
      console.log(error);
      return null;
    } finally {
      setLoadingNotifications(false);
      isFetching = false;
    }
  }

  async function deleteNotification(id) {
    setSelectedNotificationId(id);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/delete-comment/${id}`,
        {
          method: "POST",
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await res.json();

      if (!res.ok) {
        toast.error(data?.message || "Failed to delete notification");
        return false;
      }

      removeUnreadComment(id);
      toast.success(data?.message || "Notification deleted successfully");
      return true;
    } catch (error) {
      console.log(error);
      toast.error("Failed to delete notification");
      return false;
    } finally {
      setSelectedNotificationId(null);
    }
  }

  async function readNotification() {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/read-all-comments`,
        {
          method: "POST",
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await res.json();

      if (!res.ok) {
        toast.error(data?.message || "Failed to read notification");
        return false;
      }
      return true;
    } catch (error) {
      console.log(error);
      toast.error("Failed to read notification");
      return false;
    }
  }

  async function openLesson(comment) {
    if (!comment?.id) return;
    setOpeningLessonId(comment.id);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/unread-comments/${comment.id}/token`,
        {
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        },
      );

      const response = await res.json();
      if (!res.ok) {
        toast.error(
          response?.message || "Failed to generate lesson access token",
        );
        return false;
      }

      const sanitizeId = (val) =>
        val !== null &&
        val !== undefined &&
        val !== "" &&
        String(val) !== "null" &&
        String(val) !== "undefined"
          ? String(val)
          : null;

      const tokenData = response?.data || {};
      const tempToken = tokenData.temp_token;
      const lessonId = sanitizeId(tokenData.lesson_id ?? comment.lesson_id);
      const teacherId = sanitizeId(tokenData.teacher_id ?? comment.teacher_id);
      const courseId = sanitizeId(tokenData.course_id ?? comment.course_id);

      if (!tempToken || !lessonId) {
        toast.error("Failed to retrieve temporary token");
        return false;
      }

      const baseUrl = (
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

      const targetUrl = `${baseUrl}${lessonPath}?${query.toString()}`;
      window.open(targetUrl, "_blank", "noopener,noreferrer");
      return true;
    } catch (error) {
      console.error("Error opening lesson:", error);
      toast.error(error?.message || "Failed to open lesson");
      return false;
    } finally {
      setOpeningLessonId(null);
    }
  }

  return {
    allComments,
    loadingNotifications,
    selectedNotificationId,
    openingLessonId,
    getNotifications,
    deleteNotification,
    readNotification,
    openLesson,
  };
};
