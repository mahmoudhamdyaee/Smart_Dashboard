import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "react-toastify";

export const useLiveClassLinks = () => {
  const t = useTranslations();
  const locale = t("locale");

  // loadingAction map: { [bookingId]: 'admin' | 'teacher' | 'student' | null }
  const [loadingMap, setLoadingMap] = useState({});

  const setLoading = (bookingId, action) => {
    setLoadingMap((prev) => ({
      ...prev,
      [bookingId]: action,
    }));
  };

  const getLiveClassLink = async ({
    bookingId,
    bookingType = "package_item",
    role = "all",
  }) => {
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/live-class/${bookingId}/create-join-link`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
          "Accept-Language": locale,
        },
        body: JSON.stringify({
          booking_id: bookingId,
          booking_type: bookingType,
          role,
        }),
      }
    );

    const responseData = await res.json();

    if (!res.ok) {
      throw new Error(
        responseData?.message ||
          t("LiveClassActions.errorGenerating") ||
          "فشل في إنشاء روابط الانضمام"
      );
    }

    return responseData;
  };

  // 1. Join as Admin: fetches admin_join_url and opens it in a new tab
  const joinAsAdmin = async ({ bookingId, bookingType = "package_item" }) => {
    setLoading(bookingId, "admin");
    try {
      const res = await getLiveClassLink({
        bookingId,
        bookingType,
        role: "admin",
      });

      const adminUrl =
        res?.data?.admin_join_url ||
        res?.data?.join_url ||
        res?.join_url;

      if (!adminUrl) {
        throw new Error(
          t("LiveClassActions.errorGenerating") ||
            "لم يتم العثور على رابط الأدمن في الاستجابة"
        );
      }

      window.open(adminUrl, "_blank", "noopener,noreferrer");
      return { success: true, data: res?.data, url: adminUrl };
    } catch (error) {
      console.error("Join as admin error:", error);
      toast.error(
        error?.message ||
          t("LiveClassActions.errorGenerating") ||
          "فشل في فتح رابط الأدمن"
      );
      return { success: false, error: error?.message };
    } finally {
      setLoading(bookingId, null);
    }
  };

  // 2. Copy Teacher Link: fetches teacher_join_url and copies to clipboard
  const copyTeacherLink = async ({
    bookingId,
    bookingType = "package_item",
  }) => {
    setLoading(bookingId, "teacher");
    try {
      const res = await getLiveClassLink({
        bookingId,
        bookingType,
        role: "teacher",
      });

      const teacherUrl =
        res?.data?.teacher_join_url ||
        (res?.data?.role === "teacher" ? res?.data?.join_url : null);

      if (!teacherUrl) {
        toast.warning(
          t("LiveClassActions.noTeacherAssigned") ||
            "لم يتم تعيين معلم لهذه الحصة بعد"
        );
        return { success: false, noTeacher: true };
      }

      await navigator.clipboard.writeText(teacherUrl);
      toast.success(
        t("LiveClassActions.copyTeacherSuccess") || "تم نسخ رابط المعلم بنجاح"
      );
      return { success: true, data: res?.data, url: teacherUrl };
    } catch (error) {
      console.error("Copy teacher link error:", error);
      toast.error(
        error?.message ||
          t("LiveClassActions.errorGenerating") ||
          "فشل في نسخ رابط المعلم"
      );
      return { success: false, error: error?.message };
    } finally {
      setLoading(bookingId, null);
    }
  };

  // 3. Copy Student Link: fetches student_join_url and copies to clipboard
  const copyStudentLink = async ({
    bookingId,
    bookingType = "package_item",
  }) => {
    setLoading(bookingId, "student");
    try {
      const res = await getLiveClassLink({
        bookingId,
        bookingType,
        role: "student",
      });

      const studentUrl =
        res?.data?.student_join_url ||
        (res?.data?.role === "student" ? res?.data?.join_url : null);

      if (!studentUrl) {
        throw new Error(
          t("LiveClassActions.errorGenerating") ||
            "لم يتم العثور على رابط الطالب في الاستجابة"
        );
      }

      await navigator.clipboard.writeText(studentUrl);
      toast.success(
        t("LiveClassActions.copyStudentSuccess") || "تم نسخ رابط الطالب بنجاح"
      );
      return {
        success: true,
        data: res?.data,
        url: studentUrl,
        isGroupPackage: Boolean(res?.data?.is_group_package),
      };
    } catch (error) {
      console.error("Copy student link error:", error);
      toast.error(
        error?.message ||
          t("LiveClassActions.errorGenerating") ||
          "فشل في نسخ رابط الطالب"
      );
      return { success: false, error: error?.message };
    } finally {
      setLoading(bookingId, null);
    }
  };

  const isLoading = (bookingId, action) => {
    if (!action) return Boolean(loadingMap[bookingId]);
    return loadingMap[bookingId] === action;
  };

  return {
    joinAsAdmin,
    copyTeacherLink,
    copyStudentLink,
    getLiveClassLink,
    isLoading,
    loadingMap,
  };
};
