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

  return {
    allComments,
    loadingNotifications,
    selectedNotificationId,
    getNotifications,
    deleteNotification,
    readNotification,
  };
};
