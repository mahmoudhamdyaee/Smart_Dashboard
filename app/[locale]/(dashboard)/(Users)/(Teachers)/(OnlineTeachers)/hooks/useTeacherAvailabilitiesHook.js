"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "react-toastify";

export const useTeacherAvailabilitiesHook = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);

  // Filter options states
  const [teachersOptions, setTeachersOptions] = useState([]);
  const [loadingTeachers, setLoadingTeachers] = useState(false);

  const [gradesOptions, setGradesOptions] = useState([]);
  const [loadingGrades, setLoadingGrades] = useState(false);

  const [coursesOptions, setCoursesOptions] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(false);

  const t = useTranslations();
  const locale = t("locale");

  const token = localStorage.getItem("token");


  // Fetch online teachers for filter
  const fetchTeachers = async (searchQuery = "") => {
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
  const getData = async ({
      page = 1,
      per_page = 15,
      teacher_id = null,
      grade_id = null,
      course_id = null,
      date = null,
    } = {}) => {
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

  return {
    data,
    loading,
    pagination,
    page,
    setPage,
    getData,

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
