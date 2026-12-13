import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";

export const useStudentsWhatsappHook = () => {
  const [students, setStudents] = useState([]);
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(false);
  const [gradesLoading, setGradesLoading] = useState(false);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [gradeId, setGradeId] = useState("");
  const [search, setSearch] = useState("");

  const t = useTranslations();
  const locale = t("locale");

  const getToken = () =>
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const fetchGrades = useCallback(async () => {
    const token = getToken();
    if (!token) return;

    setGradesLoading(true);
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
        throw new Error("Failed to fetch grades");
      }

      const json = await res.json();
      setGrades(Array.isArray(json?.data) ? json.data : []);
    } catch (error) {
      console.error(error);
    } finally {
      setGradesLoading(false);
    }
  }, [locale]);

  const fetchStudents = useCallback(
    async ({ targetPage = page, targetGradeId = gradeId, targetSearch = search } = {}) => {
      const token = getToken();
      if (!token) return;

      setLoading(true);
      try {
        const params = new URLSearchParams();
        params.set("page", String(targetPage));
        params.set("per_page", "15");
        if (targetGradeId) {
          params.set("grade_id", String(targetGradeId));
        }
        if (targetSearch && targetSearch.trim() !== "") {
          params.set("search", targetSearch.trim());
        }

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/students-whatsapp?${params.toString()}`,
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
          throw new Error("Failed to fetch students");
        }

        const json = await res.json();
        setStudents(Array.isArray(json?.data) ? json.data : []);
        setPagination(json?.meta || null);
      } catch (error) {
        console.error(error);
        toast.error(error.message || "Failed to fetch students");
      } finally {
        setLoading(false);
      }
    },
    [locale, page, gradeId, search]
  );

  useEffect(() => {
    fetchGrades();
  }, [fetchGrades]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchStudents({ targetPage: page, targetGradeId: gradeId, targetSearch: search });
    }, 300);

    return () => clearTimeout(timer);
  }, [page, gradeId, search, fetchStudents]);

  const handleGradeChange = (newGradeId) => {
    setGradeId(newGradeId);
    setPage(1);
  };

  const handleSearchChange = (newSearch) => {
    setSearch(newSearch);
    setPage(1);
  };

  return {
    students,
    grades,
    loading,
    gradesLoading,
    pagination,
    page,
    setPage,
    gradeId,
    setGradeId: handleGradeChange,
    search,
    setSearch: handleSearchChange,
  };
};
