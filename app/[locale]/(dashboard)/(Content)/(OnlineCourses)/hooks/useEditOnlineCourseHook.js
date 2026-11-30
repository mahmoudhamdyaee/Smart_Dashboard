"use client";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const useEditOnlineCourseHook = () => {
  const [loading, setLoading] = useState(false);
  const [currentData, setCurrentData] = useState(null);
  const [gradesOptions, setGradesOptions] = useState([]);
  const [loadingGrades, setLoadingGrades] = useState(false);

  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const t = useTranslations();
  const locale = t("locale");
  const router = useRouter();

  // Fetch Online Grades
  const fetchGrades = async (currentLocale = locale) => {
    try {
      setLoadingGrades(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/online-grades`,
        {
          headers: {
            "Accept-Language": currentLocale || locale,
            authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        },
      );

      if (!res.ok) {
        throw new Error("Failed to fetch online grades");
      }

      const response = await res.json();
      const resData = response.data
        ? Array.isArray(response.data)
          ? response.data
          : response.data.data || []
        : Array.isArray(response)
          ? response
          : [];

      setGradesOptions(
        resData.map((grade) => ({
          value: grade.id,
          label: grade.name || grade.grade || `الصف ${grade.id}`,
          stage_id: grade.stage_id,
        })),
      );
    } catch (error) {
      console.error("Error fetching online grades:", error);
    } finally {
      setLoadingGrades(false);
    }
  };

  useEffect(() => {
    fetchGrades(locale);
  }, []);

  // Get Current Online Course Data For Edit
  async function getCurrentData(courseId, currentLocale = locale) {
    if (!courseId) return;
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/online-courses/${courseId}`,
        {
          next: { revalidate: 0 },
          headers: {
            "Accept-Language": currentLocale || locale,
            authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        },
      );

      if (!res.ok) {
        throw new Error("Failed to fetch online course details");
      }

      const response = await res.json();
      setCurrentData(response.data);
    } catch (error) {
      console.error("Error getting online course:", error);
    } finally {
      setLoading(false);
    }
  }

  // Edit Online Course Data
  const EditData = async (courseId, values, currentLocale = locale, title) => {
    const activeLocale = currentLocale || locale;
    const formData = new FormData();
    formData.append("_method", "PUT");

    if (values["name_ar"]) formData.append("name_ar", values["name_ar"]);
    if (values["name_en"]) formData.append("name_en", values["name_ar"]);

    const stageId = values["stage_id"]?.value ?? values["stage_id"];
    const onlineGradeId =
      values["online_grade_id"]?.value ?? values["online_grade_id"];

    if (stageId) formData.append("stage_id", stageId);
    if (onlineGradeId) formData.append("online_grade_id", onlineGradeId);

    const typeVal = values["type"]?.value ?? values["type"];
    if (typeVal) formData.append("type", typeVal);

    if (values["is_active"] !== undefined && values["is_active"] !== null) {
      formData.append("is_active", values["is_active"] ? "1" : "0");
    }

    if (
      values["image"] &&
      values["image"].length > 0 &&
      typeof values["image"] !== "string"
    ) {
      formData.append("image", values["image"][0]);
    }

    if (
      values["icon"] &&
      values["icon"].length > 0 &&
      typeof values["icon"] !== "string"
    ) {
      formData.append("icon", values["icon"][0]);
    }

    try {
      setLoading(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/online-courses/${courseId}?_method=PUT`,
        {
          body: formData,
          method: "POST",
          headers: {
            "Accept-Language": activeLocale,
            authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
          next: { revalidate: 0 },
        },
      );

      const data = await res.json();

      if (!res.ok) {
        const firstValidationError = data?.errors
          ? Object.values(data.errors).flat()[0]
          : null;
        const errorMsg =
          firstValidationError ||
          data?.message ||
          "Failed to update online course";
        toast.error(errorMsg);
        throw new Error(errorMsg);
      }

      toast.success(t("Courses.toast.update"));

      const titleQuery = `?title=${title}`;
      if (onlineGradeId) {
        const typeQuery =
          (Number(onlineGradeId) === 11 || Number(onlineGradeId) === 12) &&
          (typeVal === "Scientific" || typeVal === "Literary")
            ? `&type=${encodeURIComponent(typeVal)}`
            : "";
        router.push(
          `/${activeLocale}/show-online-courses/${onlineGradeId}${titleQuery}${typeQuery}`,
        );
      }
      return data;
    } catch (error) {
      console.error("Error updating online course:", error);
    } finally {
      setLoading(false);
    }
  };

  return {
    EditData,
    loading,
    currentData,
    getCurrentData,
    gradesOptions,
    loadingGrades,
    fetchGrades,
  };
};
