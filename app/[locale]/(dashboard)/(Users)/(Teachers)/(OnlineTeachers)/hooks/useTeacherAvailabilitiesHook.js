"use client";

import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { toast } from "react-toastify";

const extractErrorMessage = (payload, fallback) => {
  if (payload?.message) return payload.message;
  if (payload?.errors && typeof payload.errors === "object") {
    const first = Object.values(payload.errors).flat()[0];
    if (first) return first;
  }
  return fallback;
};

export const useTeacherAvailabilitiesHook = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const lastParamsRef = useRef({});

  // Filter options states
  const [teachersOptions, setTeachersOptions] = useState([]);
  const [loadingTeachers, setLoadingTeachers] = useState(false);

  const [gradesOptions, setGradesOptions] = useState([]);
  const [loadingGrades, setLoadingGrades] = useState(false);

  const [coursesOptions, setCoursesOptions] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(false);

  const t = useTranslations();
  const locale = t("locale");

  const getToken = () =>
    typeof window !== "undefined" ? localStorage.getItem("token") : null;


  // Fetch online teachers for filter
  const fetchTeachers = async (searchQuery = "") => {
    const token = getToken();
    if (!token) return;
    setLoadingTeachers(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/online-teachers?search=${encodeURIComponent(
          searchQuery
        )}&per_page=30`,
        {
          headers: {
            Accept: "application/json",
            authorization: `Bearer ${token}`,
            "Accept-Language": locale,
          },
        }
      );

      if (!res.ok) {
        throw new Error("Failed to fetch teachers");
      }

      const response = await res.json();
      const list = response.data || response.Data || [];
      setTeachersOptions(
        list.map((item) => ({
          value: item.id,
          label: item.name,
        }))
      );
    } catch (error) {
      console.error("Error fetching teachers:", error);
    } finally {
      setLoadingTeachers(false);
    }
  };

  // Fetch grades for filter
  const fetchGrades = async () => {
    const token = getToken();
    if (!token) return;
    setLoadingGrades(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/grades`,
        {
          headers: {
            Accept: "application/json",
            authorization: `Bearer ${token}`,
            "Accept-Language": locale,
          },
        }
      );

      if (!res.ok) {
        throw new Error("Failed to fetch grades");
      }

      const response = await res.json();
      const list = response.data || response.Data || [];
      setGradesOptions(
        list.map((item) => ({
          value: item.id,
          label: item.name,
        }))
      );
    } catch (error) {
      console.error("Error fetching grades:", error);
    } finally {
      setLoadingGrades(false);
    }
  }

  // Fetch courses by grade
  const fetchCoursesByGrade = 
    async (gradeId) => {
      if (!gradeId) {
        setCoursesOptions([]);
        return;
      }

      setLoadingCourses(true);
      setCoursesOptions([]);
      const token = getToken();
      if (!token) {
        setLoadingCourses(false);
        return;
      }
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/online-grades/${gradeId}/courses`,
          {
            headers: {
              Accept: "application/json",
              authorization: `Bearer ${token}`,
              "Accept-Language": locale,
            },
          }
        );

        if (!res.ok) {
          throw new Error("Failed to fetch courses");
        }

        const response = await res.json();
        const list = response.data || response.Data || [];
        setCoursesOptions(
          list.map((item) => ({
            value: item.id,
            label: item.name,
          }))
        );
      } catch (error) {
        console.error("Error fetching courses by grade:", error);
      } finally {
        setLoadingCourses(false);
      }
    };

  // Fetch availabilities / bookings
  const getData = async (paramsObj = {}) => {
      const {
        page = 1,
        per_page = 15,
        teacher_id = null,
        grade_id = null,
        course_id = null,
        date = null,
      } = paramsObj;
      lastParamsRef.current = { page, per_page, teacher_id, grade_id, course_id, date };

      const token = getToken();
      if (!token) return;
      setLoading(true);

      try {
        const params = new URLSearchParams();
        params.append("page", page);
        params.append("per_page", per_page);

        if (teacher_id) params.append("teacher_id", teacher_id);
        if (grade_id) params.append("grade_id", grade_id);
        if (course_id) params.append("course_id", course_id);
        if (date) params.append("date", date);

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/all-online-teacher-availabilities?${params.toString()}`,
          {
            headers: {
              Accept: "application/json",
              authorization: `Bearer ${token}`,
              "Accept-Language": locale,
            },
          }
        );

        if (!res.ok) {
          throw new Error("Failed to fetch online teacher availabilities");
        }

        const response = await res.json();
        const items = response.Data || response.data || [];
        setData(items);

        if (response.Pagination) {
          setPagination(response.Pagination);
        } else if (response.meta) {
          setPagination({
            current_page: response.meta.current_page,
            last_page: response.meta.last_page,
            per_page: response.meta.per_page,
            total: response.meta.total,
          });
        }
      } catch (error) {
        console.error("Error in getData:", error);
        toast.error(error.message || "Failed to load data");
      } finally {
        setLoading(false);
      }
    };

  const refetch = () => getData(lastParamsRef.current);

  const mutateAvailability = async ({ path = "", method, action, payload, deleteId = null }) => {
    const token = getToken();
    if (!token) return { success: false };
    const isDelete = deleteId !== null;
    if (isDelete) setDeletingId(deleteId);
    else setSubmitting(true);

    const errorKey = `TeacherAvailabilities.messages.${action}Error`;
    const successKey = `TeacherAvailabilities.messages.${action}Success`;

    try {
      const headers = {
        Accept: "application/json",
        authorization: `Bearer ${token}`,
        "Accept-Language": locale,
      };
      if (payload !== undefined) headers["Content-Type"] = "application/json";

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/online-teacher-availabilities${path}`,
        {
          method,
          headers,
          ...(payload !== undefined ? { body: JSON.stringify(payload) } : {}),
        }
      );

      const response = await res.json().catch(() => ({}));
      if (!res.ok || response?.success === false || (response?.status && response.status >= 400)) {
        const message = extractErrorMessage(response, t(errorKey));
        toast.error(message);
        return { success: false, message };
      }

      toast.success(response?.message || t(successKey));
      return { success: true, data: response?.data };
    } catch (error) {
      const message = error.message || t(errorKey);
      toast.error(message);
      return { success: false, message };
    } finally {
      if (isDelete) setDeletingId(null);
      else setSubmitting(false);
    }
  };

  const createAvailability = (payload) =>
    mutateAvailability({ method: "POST", action: "create", payload });

  const updateAvailability = (id, payload) =>
    mutateAvailability({ path: `/${id}`, method: "PUT", action: "update", payload });

  const deleteAvailability = (id) =>
    mutateAvailability({ path: `/${id}`, method: "DELETE", action: "delete", deleteId: id });

  return {
    data,
    loading,
    submitting,
    deletingId,
    pagination,
    page,
    setPage,
    getData,
    refetch,
    createAvailability,
    updateAvailability,
    deleteAvailability,

    teachersOptions,
    loadingTeachers,
    fetchTeachers,

    gradesOptions,
    loadingGrades,
    fetchGrades,

    coursesOptions,
    loadingCourses,
    fetchCoursesByGrade,
  };
};
