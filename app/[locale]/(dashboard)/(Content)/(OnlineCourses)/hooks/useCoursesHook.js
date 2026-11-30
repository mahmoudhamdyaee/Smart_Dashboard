"use client";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const useCoursesHook = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const t = useTranslations();
  const locale = t("locale");

  // Get Online Courses for a specific online grade
  async function getData(gradeId, currentLocale = locale, type = null) {
    if (!gradeId) return;
    if ((gradeId === "11" || gradeId === "12") && !type) return;
    setLoading(true);
    try {
      let url = "";
      if ((gradeId == "11" || gradeId == "12") && type) {
        url = `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/online-grades/${gradeId}/${type}`;
      } else {
        url = `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/online-grades/${gradeId}/courses`;
      }

      const res = await fetch(url, {
        next: { revalidate: 0 },
        headers: {
          "Accept-Language": currentLocale || locale,
          Accept: "application/json",
          authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        throw new Error("Failed to fetch online courses");
      }

      const response = await res.json();
      setData(response.data || []);
    } catch (error) {
      console.error("Error fetching online courses:", error);
    } finally {
      setLoading(false);
    }
  }

  // Handle toggle status (active / inactive)
  async function handleToggle(courseId) {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/online-courses/${courseId}/toggle`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Accept-Language": locale,
            authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      const response = await res.json();

      if (!res.ok) {
        const errorMsg = response?.message || "Failed to toggle course status";
        toast.error(errorMsg);
        throw new Error(errorMsg);
      }

      const nextActive =
        response?.data?.is_active !== undefined
          ? response.data.is_active
          : undefined;

      setData(
        (prevData) =>
          prevData?.map((item) =>
            item.id === courseId
              ? {
                  ...item,
                  is_active:
                    nextActive !== undefined ? nextActive : !item.is_active,
                }
              : item
          ) || []
      );

      toast.success(t("Courses.toast.toggle"));
    } catch (error) {
      console.error("Error toggling online course:", error);
    }
  }

  // Delete Online Course
  async function deleteData(courseId) {
    setDeletingId(courseId);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/online-courses/${courseId}`,
        {
          method: "DELETE",
          headers: {
            "Accept-Language": locale,
            authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      const response = await res.json();

      if (!res.ok) {
        const errorMsg = response?.message || "Failed to delete online course";
        toast.error(errorMsg);
        throw new Error(errorMsg);
      }

      setData(
        (prevData) => prevData?.filter((item) => item.id !== courseId) || []
      );

      toast.success(t("Courses.toast.delete"));
      return true;
    } catch (error) {
      console.error("Error deleting online course:", error);
      return false;
    } finally {
      setDeletingId(null);
    }
  }

  return {
    getData,
    data,
    loading,
    deletingId,
    handleToggle,
    deleteData,
  };
};
