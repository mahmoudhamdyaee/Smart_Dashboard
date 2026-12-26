"use client";

import { useState, useCallback } from "react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "react-toastify";

const BASE_PATH = "/api/admin/teacher-archive";

function getAuthHeaders(locale) {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;
  return {
    authorization: `Bearer ${token || ""}`,
    "Accept-Language": locale || "ar",
    Accept: "application/json",
  };
}

export function useTeacherArchive() {
  const locale = useLocale();
  const t = useTranslations("TeacherArchive");
  const baseUrl = process.env.NEXT_PUBLIC_BACKEND_BASE_URL || "";

  const [periods, setPeriods] = useState([]);
  const [periodsLoading, setPeriodsLoading] = useState(false);
  const [periodsError, setPeriodsError] = useState(null);

  const [comparison, setComparison] = useState(null);
  const [compareLoading, setCompareLoading] = useState(false);
  const [compareError, setCompareError] = useState(null);

  const [timelineData, setTimelineData] = useState(null);
  const [timelineLoading, setTimelineLoading] = useState(false);
  const [timelineError, setTimelineError] = useState(null);

  const [savingSnapshot, setSavingSnapshot] = useState(false);

  const [filterOptions, setFilterOptions] = useState({
    grades: [],
    subjects: [],
    teachers: [],
  });
  const [filterOptionsLoading, setFilterOptionsLoading] = useState(false);

  const fetchFilterOptions = useCallback(async () => {
    setFilterOptionsLoading(true);
    try {
      const res = await fetch(`${baseUrl}${BASE_PATH}/filters`, {
        headers: getAuthHeaders(locale),
        cache: "no-store",
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || json.success === false) {
        return { grades: [], subjects: [], teachers: [] };
      }
      const next = {
        grades: Array.isArray(json?.data?.grades) ? json.data.grades : [],
        subjects: Array.isArray(json?.data?.subjects) ? json.data.subjects : [],
        teachers: Array.isArray(json?.data?.teachers) ? json.data.teachers : [],
      };
      setFilterOptions(next);
      return next;
    } catch {
      return { grades: [], subjects: [], teachers: [] };
    } finally {
      setFilterOptionsLoading(false);
    }
  }, [baseUrl, locale]);

  const fetchPeriods = useCallback(async () => {
    setPeriodsLoading(true);
    setPeriodsError(null);
    try {
      const res = await fetch(`${baseUrl}${BASE_PATH}/periods`, {
        headers: getAuthHeaders(locale),
        cache: "no-store",
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || json.success === false) {
        throw new Error(json.message || t("errors.periods"));
      }
      const list = Array.isArray(json.data) ? json.data : [];
      setPeriods(list);
      return list;
    } catch (err) {
      const message = err?.message || t("errors.periods");
      setPeriodsError(message);
      return [];
    } finally {
      setPeriodsLoading(false);
    }
  }, [baseUrl, locale, t]);

  const fetchComparison = useCallback(
    async ({
      periodA,
      periodB,
      teacherType = "all",
      search = "",
      gradeId = "",
      subject = "",
    }) => {
      if (!periodA || !periodB) {
        setComparison(null);
        return null;
      }
      setCompareLoading(true);
      setCompareError(null);
      try {
        const params = new URLSearchParams();
        params.set("period_a", periodA);
        params.set("period_b", periodB);
        if (teacherType && teacherType !== "all") {
          params.set("teacher_type", teacherType);
        }
        if (gradeId !== "" && gradeId !== null && gradeId !== undefined) {
          params.set("grade_id", String(gradeId));
        }
        if (subject && String(subject).trim()) {
          params.set("subject", String(subject).trim());
        }
        if (search && search.trim()) {
          params.set("search", search.trim());
        }

        const res = await fetch(
          `${baseUrl}${BASE_PATH}/compare?${params.toString()}`,
          {
            headers: getAuthHeaders(locale),
            cache: "no-store",
          }
        );
        const json = await res.json().catch(() => ({}));
        if (!res.ok || json.success === false) {
          throw new Error(json.message || t("errors.compare"));
        }
        setComparison(json.data || null);
        return json.data || null;
      } catch (err) {
        const message = err?.message || t("errors.compare");
        setCompareError(message);
        setComparison(null);
        return null;
      } finally {
        setCompareLoading(false);
      }
    },
    [baseUrl, locale, t]
  );

  const fetchAggregateTimeline = useCallback(
    async ({
      teacherType = "all",
      gradeId = "",
      subject = "",
      academicYear = "",
    } = {}) => {
      setTimelineLoading(true);
      setTimelineError(null);
      try {
        const params = new URLSearchParams();
        if (teacherType && teacherType !== "all") {
          params.set("teacher_type", teacherType);
        }
        if (gradeId !== "" && gradeId !== null && gradeId !== undefined) {
          params.set("grade_id", String(gradeId));
        }
        if (subject && String(subject).trim()) {
          params.set("subject", String(subject).trim());
        }
        if (academicYear && String(academicYear).trim()) {
          params.set("academic_year", String(academicYear).trim());
        }
        const qs = params.toString();
        const url = `${baseUrl}${BASE_PATH}/timeline${qs ? `?${qs}` : ""}`;
        const res = await fetch(url, {
          headers: getAuthHeaders(locale),
          cache: "no-store",
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || json.success === false) {
          throw new Error(json.message || t("errors.timeline"));
        }
        setTimelineData(json.data || null);
        return json.data || null;
      } catch (err) {
        const message = err?.message || t("errors.timeline");
        setTimelineError(message);
        setTimelineData(null);
        return null;
      } finally {
        setTimelineLoading(false);
      }
    },
    [baseUrl, locale, t]
  );

  const fetchTimeline = useCallback(
    async (teacherId, teacherType) => {
      if (!teacherId) return null;
      setTimelineLoading(true);
      setTimelineError(null);
      try {
        const params = new URLSearchParams();
        if (teacherType && teacherType !== "all") {
          params.set("teacher_type", teacherType);
        }
        const qs = params.toString();
        const url = `${baseUrl}${BASE_PATH}/teachers/${teacherId}/timeline${
          qs ? `?${qs}` : ""
        }`;
        const res = await fetch(url, {
          headers: getAuthHeaders(locale),
          cache: "no-store",
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || json.success === false) {
          throw new Error(json.message || t("errors.timeline"));
        }
        setTimelineData(json.data || null);
        return json.data || null;
      } catch (err) {
        const message = err?.message || t("errors.timeline");
        setTimelineError(message);
        setTimelineData(null);
        return null;
      } finally {
        setTimelineLoading(false);
      }
    },
    [baseUrl, locale, t]
  );

  const saveSnapshot = useCallback(
    async (payload) => {
      setSavingSnapshot(true);
      try {
        const body = {};
        if (payload?.academic_year?.trim()) {
          body.academic_year = payload.academic_year.trim();
        }
        if (payload?.term_id !== undefined && payload?.term_id !== "" && payload?.term_id !== null) {
          body.term_id = Number(payload.term_id);
        }
        if (payload?.period_label?.trim()) {
          body.period_label = payload.period_label.trim();
        }
        if (payload?.notes?.trim()) {
          body.notes = payload.notes.trim();
        }
        if (payload?.teacher_id) {
          body.teacher_id = Number(payload.teacher_id);
        }

        const res = await fetch(`${baseUrl}${BASE_PATH}/snapshots`, {
          method: "POST",
          headers: {
            ...getAuthHeaders(locale),
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || json.success === false) {
          const message = json.message || t("errors.snapshot");
          toast.error(message);
          return { success: false, message };
        }
        const savedCount =
          json?.data?.snapshots_created ?? json?.data?.saved_count ?? 0;
        toast.success(
          json.message || t("snapshot.successToast", { count: savedCount })
        );
        return { success: true, data: json.data };
      } catch (err) {
        const message = err?.message || t("errors.snapshot");
        toast.error(message);
        return { success: false, message };
      } finally {
        setSavingSnapshot(false);
      }
    },
    [baseUrl, locale, t]
  );

  return {
    periods,
    periodsLoading,
    periodsError,
    fetchPeriods,
    comparison,
    compareLoading,
    compareError,
    fetchComparison,
    timelineData,
    timelineLoading,
    timelineError,
    fetchTimeline,
    fetchAggregateTimeline,
    setTimelineData,
    savingSnapshot,
    saveSnapshot,
    filterOptions,
    filterOptionsLoading,
    fetchFilterOptions,
  };
}
