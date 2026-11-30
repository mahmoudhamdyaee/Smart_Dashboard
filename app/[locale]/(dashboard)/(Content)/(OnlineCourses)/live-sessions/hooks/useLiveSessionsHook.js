"use client";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useDebounce } from "@/hooks/useDebounce";
import { toast } from "react-toastify";

const INITIAL_FILTERS = {
  time_scope: "all",
  session_type: "all",
  date: "",
  from: "",
  to: "",
  search: "",
  stage_id: "",
  grade_id: "",
  teacher_id: "",
  home_teacher_id: "",
  student_id: "",
  course_id: "",
  private_subject_id: "",
  package_type: "",
  payment_status: "all",
  has_teacher: "",
  sort_dir: "asc",
};

export const useLiveSessionsHook = () => {
  const t = useTranslations();
  const locale = t("locale");
  const baseUrl = process.env.NEXT_PUBLIC_BACKEND_BASE_URL;
  const PER_PAGE = 15;

  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [page, setPage] = useState(1);

  const [liveSessions, setLiveSessions] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [summary, setSummary] = useState({
    live_count: 0,
    today_count: 0,
    total_matching: 0,
  });
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: PER_PAGE,
    total: 0,
  });

  const [loadingLive, setLoadingLive] = useState(true);
  const [loading, setLoading] = useState(true);

  const [filterOptions, setFilterOptions] = useState({
    grades: [],
    onlineTeachers: [],
    homeTeachers: [],
    onlineCourses: [],
    privateSubjects: [],
  });

  const debouncedSearch = useDebounce(filters.search, 450);

  const getHeaders = () => {
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    return {
      "Accept-Language": locale,
      Accept: "application/json",
      authorization: `Bearer ${token}`,
    };
  };

  const buildQueryString = (overrideParams = {}) => {
    const merged = {
      ...filters,
      search: debouncedSearch,
      page,
      per_page: PER_PAGE,
      ...overrideParams,
    };

    const params = new URLSearchParams();
    Object.entries(merged).forEach(([key, val]) => {
      if (val !== "" && val !== null && val !== undefined) {
        if (key === "session_type" && val === "all") {
          params.append(key, "all");
        } else if (key === "payment_status" && val === "all") {
          params.append(key, "all");
        } else {
          params.append(key, String(val));
        }
      }
    });
    return params.toString();
  };

  // Load filter dropdown options once
  useEffect(() => {
    const loadOptions = async () => {
      const headers = getHeaders();
      const [gradesRes, onlineTRes, homeTRes, coursesRes, privRes] =
        await Promise.allSettled([
          fetch(`${baseUrl}/api/admin/online-grades`, { headers }),
          fetch(`${baseUrl}/api/admin/online-teachers?per_page=100`, { headers }),
          fetch(`${baseUrl}/api/admin/home-teachers/select`, { headers }),
          fetch(`${baseUrl}/api/admin/online-courses?per_page=100`, { headers }),
          fetch(`${baseUrl}/api/admin/private-subjects?per_page=100`, { headers }),
        ]);

      const extractArray = async (settled) => {
        if (settled.status !== "fulfilled" || !settled.value.ok) return [];
        try {
          const json = await settled.value.json();
          if (Array.isArray(json?.data)) return json.data;
          if (Array.isArray(json?.data?.data)) return json.data.data;
          if (Array.isArray(json)) return json;
          return [];
        } catch {
          return [];
        }
      };

      const [grades, onlineTeachers, homeTeachers, onlineCourses, privateSubjects] =
        await Promise.all([
          extractArray(gradesRes),
          extractArray(onlineTRes),
          extractArray(homeTRes),
          extractArray(coursesRes),
          extractArray(privRes),
        ]);

      setFilterOptions({
        grades: grades.map((g) => ({
          value: g.id,
          label: g.name || g.grade || `#${g.id}`,
        })),
        onlineTeachers: onlineTeachers.map((item) => ({
          value: item.id,
          label: item.name || item.phone || `#${item.id}`,
        })),
        homeTeachers: homeTeachers.map((item) => ({
          value: item.id,
          label: item.name || item.phone || `#${item.id}`,
        })),
        onlineCourses: onlineCourses.map((c) => ({
          value: c.id,
          label:
            c.name ||
            (locale === "ar" ? c.name_ar : c.name_en) ||
            c.name_ar ||
            c.name_en ||
            `#${c.id}`,
        })),
        privateSubjects: privateSubjects.map((s) => ({
          value: s.id,
          label: s.name || s.name_ar || s.name_en || `#${s.id}`,
        })),
      });
    };

    loadOptions();
  }, []);

  // Fetch Live Now section (time_scope=live)
  const fetchLiveNow = async () => {
    setLoadingLive(true);
    try {
      const qs = buildQueryString({
        time_scope: "live",
        date: "",
        from: "",
        to: "",
        page: 1,
        per_page: 15,
      });
      const res = await fetch(`${baseUrl}/api/admin/live-sessions?${qs}`, {
        next: { revalidate: 0 },
        headers: getHeaders(),
      });
      if (!res.ok) throw new Error("Failed to fetch live sessions");
      const json = await res.json();
      setLiveSessions(Array.isArray(json?.data) ? json.data : []);
      if (json?.summary || json?.meta?.summary) {
        setSummary((prev) => ({
          ...prev,
          ...(json.summary || json.meta.summary),
        }));
      }
    } catch (error) {
      console.error("Error fetching live sessions:", error);
    } finally {
      setLoadingLive(false);
    }
  };

  // Fetch paginated sessions list
  const fetchAllSessions = async () => {
    setLoading(true);
    try {
      const qs = buildQueryString();
      const res = await fetch(`${baseUrl}/api/admin/live-sessions?${qs}`, {
        next: { revalidate: 0 },
        headers: getHeaders(),
      });
      if (!res.ok) throw new Error("Failed to fetch scheduled sessions");
      const json = await res.json();
      setSessions(Array.isArray(json?.data) ? json.data : []);
      if (json?.meta) {
        setPagination({
          current_page: json.meta.current_page || 1,
          last_page: json.meta.last_page || 1,
          per_page: json.meta.per_page || PER_PAGE,
          total: json.meta.total || 0,
        });
      }
      if (json?.summary || json?.meta?.summary) {
        setSummary(json.summary || json.meta.summary);
      }
    } catch (error) {
      console.error("Error fetching scheduled sessions:", error);
      toast.error(error.message || "Failed to load sessions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLiveNow();
  }, [
    debouncedSearch,
    filters.session_type,
    filters.stage_id,
    filters.grade_id,
    filters.teacher_id,
    filters.home_teacher_id,
    filters.student_id,
    filters.course_id,
    filters.private_subject_id,
    filters.package_type,
    filters.payment_status,
    filters.has_teacher,
  ]);

  useEffect(() => {
    fetchAllSessions();
  }, [
    debouncedSearch,
    page,
    filters.time_scope,
    filters.session_type,
    filters.date,
    filters.from,
    filters.to,
    filters.stage_id,
    filters.grade_id,
    filters.teacher_id,
    filters.home_teacher_id,
    filters.student_id,
    filters.course_id,
    filters.private_subject_id,
    filters.package_type,
    filters.payment_status,
    filters.has_teacher,
    filters.sort_dir,
  ]);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
    setPage(1);
  };

  const resetFilters = () => {
    setFilters(INITIAL_FILTERS);
    setPage(1);
  };

  const refreshAll = () => {
    fetchLiveNow();
    fetchAllSessions();
  };

  return {
    filters,
    updateFilter,
    resetFilters,
    refreshAll,
    page,
    setPage,
    liveSessions,
    sessions,
    summary,
    pagination,
    loadingLive,
    loading,
    filterOptions,
  };
};
