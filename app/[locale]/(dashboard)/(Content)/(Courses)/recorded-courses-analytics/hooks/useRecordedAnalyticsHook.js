import { useState, useEffect } from "react";

export const useRecordedAnalyticsHook = () => {
  const currentYear = new Date().getFullYear();
  const [fromYear, setFromYear] = useState(currentYear);
  const [toYear, setToYear] = useState(currentYear + 1);
  const [stageId, setStageId] = useState("");
  const [termId, setTermId] = useState("");

  const [loading, setLoading] = useState(true);
  const [termData, setTermData] = useState(null);
  const [engagementData, setEngagementData] = useState(null);
  const [outcomesData, setOutcomesData] = useState(null);

  const getHeaders = () => {
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    return {
      authorization: `Bearer ${token}`,
      Accept: "application/json",
    };
  };

  const fetchAnalytics = async () => {
    setLoading(true);
    const headers = getHeaders();
    const baseUrl = process.env.NEXT_PUBLIC_BACKEND_BASE_URL;

    // 1. Term subscriptions query params
    const termParams = new URLSearchParams();
    if (fromYear != null) termParams.append("from_year", String(fromYear));
    if (toYear != null) termParams.append("to_year", String(toYear));
    if (stageId) termParams.append("stage_id", stageId);
    if (termId) termParams.append("term_id", termId);

    // 2. Engagement params
    const engageParams = new URLSearchParams();
    if (stageId) engageParams.append("stage_id", stageId);
    if (termId) engageParams.append("term_id", termId);
    if (fromYear && fromYear === toYear) {
      engageParams.append("academic_year", String(fromYear));
    }

    const outcomesQuery = engageParams.toString()
      ? `?${engageParams.toString()}`
      : "";

    try {
      const [termRes, engageRes, outcomesRes] = await Promise.allSettled([
        fetch(
          `${baseUrl}/api/admin/analytics/term-subscriptions?${termParams.toString()}`,
          { headers }
        ),
        fetch(
          `${baseUrl}/api/admin/analytics/student-engagement?${engageParams.toString()}`,
          { headers }
        ),
        fetch(`${baseUrl}/api/admin/analytics/academic-outcomes${outcomesQuery}`, { headers }),
      ]);

      if (termRes.status === "fulfilled" && termRes.value.ok) {
        const json = await termRes.value.json();
        setTermData(json.data || null);
      } else {
        try {
          const fallbackRes = await fetch(
            `${baseUrl}/api/admin/recorded-courses/analytics?${termParams.toString()}`,
            { headers }
          );
          if (fallbackRes.ok) {
            const json = await fallbackRes.json();
            setTermData(json.data || null);
          } else {
            setTermData(null);
          }
        } catch {
          setTermData(null);
        }
      }

      if (engageRes.status === "fulfilled" && engageRes.value.ok) {
        const json = await engageRes.value.json();
        setEngagementData(json.data || null);
      } else {
        setEngagementData(null);
      }

      if (outcomesRes.status === "fulfilled" && outcomesRes.value.ok) {
        const json = await outcomesRes.value.json();
        setOutcomesData(json.data || null);
      } else {
        setOutcomesData(null);
      }
    } catch (err) {
      console.error("Error fetching recorded courses analytics:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchInactiveStudents = async (courseId) => {
    if (!courseId) return null;
    const headers = getHeaders();
    const baseUrl = process.env.NEXT_PUBLIC_BACKEND_BASE_URL;

    const res = await fetch(
      `${baseUrl}/api/admin/analytics/course-inactive-students/${courseId}`,
      { headers }
    );
    if (!res.ok) {
      throw new Error("تعذر جلب قائمة الطلاب الخاملين للمادة");
    }
    const json = await res.json();
    return json.data || null;
  };

  const handleResetFilters = () => {
    const currentYear = new Date().getFullYear();
    setFromYear(currentYear);
    setToYear(currentYear + 1);
    setStageId("");
    setTermId("");
  };

  useEffect(() => {
    fetchAnalytics();
  }, [fromYear, toYear, stageId, termId]);

  return {
    fromYear,
    setFromYear,
    toYear,
    setToYear,
    stageId,
    setStageId,
    termId,
    setTermId,
    loading,
    termData,
    engagementData,
    outcomesData,
    fetchAnalytics,
    fetchInactiveStudents,
    handleResetFilters,
  };
};
