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

      const payload = {
        title: values.title,
        body: values.body,
        send_to: values.send_to,
        custom_data: {
          custom_id: 1,
          notification_type: "general",
        },
      };

      switch (values.send_to) {
        case "specific_stage":
          payload.stage_id = values.stage_id;
          break;

        case "specific_grade":
          payload.grade_id = values.grade_id;
          break;

        case "specific_user":
          payload.user_id = values.user_id;
          break;

        case "specific_teacher":
          payload.teacher_id = values.teacher_id;
          break;

        default:
          break;
      }

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/notifications/send`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
            "Accept-Language": locale,
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        if (data?.message) {
          toast.error(data.message);
          throw new Error(data.message);
        }
        throw new Error("Failed to send notification");
      } else {
        toast.success(data?.message || "Notification sent successfully");
        return data;
      }
    } catch (error) {
      console.error("Send notification error:", error);
    } finally {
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
        }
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
        }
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
        }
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
  };
};
