import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

export const useTeacherStatsHook = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [grades, setGrades] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loadingGrades, setLoadingGrades] = useState(false);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedGrade, setSelectedGrade] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);

  const token = localStorage.getItem("token");
  const t = useTranslations();
  const locale = t("locale");

  // Fetch grades
  const fetchGrades = async (locale) => {
    try {
      setLoadingGrades(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/online-grades`,
        {
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        }
      );

      if (!res.ok) {
        throw new Error("Failed to fetch grades");
      }

      const response = await res.json();
      setGrades(
        response.data.map((grade) => ({
          value: grade.id,
          label: grade.name,
        }))
      );
    } catch (error) {
      console.error("Error fetching grades:", error);
    } finally {
      setLoadingGrades(false);
    }
  };

  // Fetch courses by grade
  const fetchCoursesByGrade = async (gradeId, locale) => {
    if (!gradeId) {
      setCourses([]);
      return;
    }

    try {
      setLoadingCourses(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/online-grades/${gradeId}`,
        {
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        }
      );

      if (!res.ok) {
        throw new Error("Failed to fetch courses");
      }

      const response = await res.json();
      setCourses(
        response.data.map((course) => ({
          value: course.id,
          label: course.name,
        }))
      );
    } catch (error) {
      console.error("Error fetching courses:", error);
    } finally {
      setLoadingCourses(false);
    }
  };

  // Get teacher statistics data
  async function getData(locale, page = 1) {
    if (!selectedDate) {
      return;
    }

    setLoading(true);
    try {
      const formattedDate = selectedDate.toISOString().split("T")[0]; // Format as YYYY-MM-DD

      // Build query parameters - date is required, others are optional
      let queryParams = `date=${formattedDate}&page=${page}`;

      if (selectedGrade) {
        queryParams += `&online_grade_id=${selectedGrade}`;
      }

      if (selectedCourse) {
        queryParams += `&online_course_id=${selectedCourse}`;
      }

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/teacher-stats?${queryParams}`,
        {
          next: { revalidate: 0 },
          headers: {
            Accept: "application/json",
            authorization: `Bearer ${token}`,
            "Accept-Language": locale,
          },
        }
      );

      if (!res.ok) {
        throw new Error("Failed to fetch data");
      }

      const response = await res.json();
      setData(response.data);
      setPagination({
        last_page: response.meta.last_page,
        total: response.meta.total,
        current_page: response.meta.current_page,
        per_page: response.meta.per_page,
      });
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  // Reset course selection when grade changes
  useEffect(() => {
    if (selectedGrade) {
      setSelectedCourse(null);
      fetchCoursesByGrade(selectedGrade, locale);
    } else {
      setCourses([]);
      setSelectedCourse(null);
    }
  }, [selectedGrade, locale]);

  // Fetch data when filters change
  useEffect(() => {
    if (selectedDate) {
      setPage(1);
      getData(locale, 1);
    }
  }, [selectedDate, selectedGrade, selectedCourse, locale]);

  // Fetch grades on component mount
  useEffect(() => {
    fetchGrades(locale);
  }, [locale]);

  return {
    data,
    loading,
    pagination,
    page,
    setPage,
    getData,
    grades,
    courses,
    loadingGrades,
    loadingCourses,
    selectedDate,
    setSelectedDate,
    selectedGrade,
    setSelectedGrade,
    selectedCourse,
    setSelectedCourse,
    locale,
  };
};
