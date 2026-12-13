import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const useNotificationHook = () => {
  const [isPending, setIsPending] = useState(false);
  const [grades, setGrades] = useState(null);
  const [loadingGrades, setLoadingGrades] = useState(false);
  const [teachers, setTeachers] = useState(null);
  const [loadingTeachers, setLoadingTeachers] = useState(false);
  const [students, setStudents] = useState(null);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;
  const t = useTranslations();
  const locale = t("locale");

  const sendNotification = async (values) => {
    try {
      setIsPending(true);

      const formData = new FormData();
      formData.append("title", values.title);
      formData.append("body", values.body);
      formData.append("send_to", values.send_to);
      formData.append("custom_data[custom_id]", "1");
      formData.append("custom_data[notification_type]", "general");

      switch (values.send_to) {
        case "specific_stage":
          if (values.stage_id) formData.append("stage_id", values.stage_id);
          break;

        case "specific_grade":
          if (values.grade_id) formData.append("grade_id", values.grade_id);
          break;

        case "specific_user":
          if (values.user_id) formData.append("user_id", values.user_id);
          break;

        case "specific_teacher":
          if (values.teacher_id) formData.append("teacher_id", values.teacher_id);
          break;

        default:
          break;
      }

      const trimmedLink = values.link?.trim();
      if (trimmedLink) {
        formData.append("link", trimmedLink);
      }

      if (values.image instanceof File) {
        formData.append("image", values.image);
      }

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/notifications/send`,
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
            "Accept-Language": locale,
          },
          body: formData,
        },
      );

      const data = await res.json();

      if (!res.ok) {
        if (data?.message) {
          toast.error(data.message);
          throw new Error(data.message);
        }
        throw new Error("Failed to send notification");
      } else {
        return data;
      }
    } catch (error) {
      console.error("Send notification error:", error);
    } finally {
      await getNotifications();
      setIsPending(false);
    }
  };

  async function getGrades() {
    setLoadingGrades(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/grades`,
        {
          next: { revalidate: 0 },
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        },
      );

      if (!res.ok) {
        throw new Error("Failed to fetch data");
      }

      const data = await res.json();
      const allGradeOptions = data.data.map((grade) => ({
        value: grade.id,
        label: grade.name,
      }));
      setGrades(allGradeOptions);
    } catch (error) {
      console.log(error);
    } finally {
      setLoadingGrades(false);
    }
  }
  async function getTeachers(searchQuery = "", page = 1) {
    setLoadingTeachers(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/online-teachers?search=${searchQuery}&page=${page}`,
        {
          next: { revalidate: 0 },
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        },
      );

      if (!res.ok) {
        throw new Error("Failed to fetch data");
      }

      const data = await res.json();
      const allTeacherOptions = data.data.map((teacher) => ({
        value: teacher.id,
        label: teacher.name,
      }));
      setTeachers(allTeacherOptions);
    } catch (error) {
      console.log(error);
    } finally {
      setLoadingTeachers(false);
    }
  }
  async function getStudents(searchQuery = "", page = 1) {
    setLoadingStudents(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/users-all?search=${searchQuery}&per_page=15`,
        {
          next: { revalidate: 0 },
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        },
      );

      if (!res.ok) {
        throw new Error("Failed to fetch data");
      }

      const data = await res.json();
      const allStudentOptions = data.data.map((student) => ({
        value: student.id,
        label: student.name,
      }));
      setStudents(allStudentOptions);
    } catch (error) {
      console.log(error);
    } finally {
      setLoadingStudents(false);
    }
  }
  /* Notifications List State */
  const [notifications, setNotifications] = useState([]);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const [deletingNotificationId, setDeletingNotificationId] = useState(null);

  async function getNotifications() {
    setLoadingNotifications(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/notifications`,
        {
          next: { revalidate: 0 },
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        },
      );

      if (!res.ok) {
        throw new Error("Failed to fetch notifications");
      }

      const response = await res.json();
      setNotifications(response.data);

      return response;
    } catch (error) {
      console.log(error);
      return null;
    } finally {
      setLoadingNotifications(false);
    }
  }

  async function deleteNotification(id) {
    setDeletingNotificationId(id);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/notifications/${id}`,
        {
          method: "DELETE",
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

      setNotifications((prev) => prev.filter((item) => item.id !== id));
      toast.success(data?.message || "Notification deleted successfully");
      return true;
    } catch (error) {
      console.log(error);
      toast.error("Failed to delete notification");
      return false;
    } finally {
      setDeletingNotificationId(null);
    }
  }

  return {
    sendNotification,
    isPending,
    grades,
    loadingGrades,
    teachers,
    loadingTeachers,
    students,
    loadingStudents,
    getGrades,
    getTeachers,
    getStudents,
    notifications,
    loadingNotifications,
    deletingNotificationId,
    getNotifications,
    deleteNotification,
  };
};
