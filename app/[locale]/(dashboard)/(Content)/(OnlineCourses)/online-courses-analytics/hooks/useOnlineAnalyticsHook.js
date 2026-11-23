import { useState, useEffect } from "react";
import { format } from "date-fns";

export const useOnlineAnalyticsHook = () => {
  const [selectedMonth, setSelectedMonth] = useState(() =>
    format(new Date(), "yyyy-MM")
  );
  const [stageId, setStageId] = useState("");
  const [loading, setLoading] = useState(true);

  const [hoursData, setHoursData] = useState(null);
  const [heatmapData, setHeatmapData] = useState(null);
  const [teachersData, setTeachersData] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    const [year, month] = selectedMonth ? selectedMonth.split("-") : [];
    const queryParams = new URLSearchParams();
    if (year && !isNaN(parseInt(year, 10)))
      queryParams.append("year", String(parseInt(year, 10)));
    if (month && !isNaN(parseInt(month, 10)))
      queryParams.append("month", String(parseInt(month, 10)));
    if (stageId)
      queryParams.append("stage_id", String(stageId));

    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    const headers = {
      authorization: `Bearer ${token}`,
      Accept: "application/json",
    };
    const baseUrl = process.env.NEXT_PUBLIC_BACKEND_BASE_URL;

    try {
      const [hoursRes, heatmapRes, teachersRes] = await Promise.allSettled([
        fetch(
          `${baseUrl}/api/admin/analytics/teaching-hours?${queryParams}&compare_months=6`,
          { headers }
        ),
        fetch(
          `${baseUrl}/api/admin/analytics/peak-hours-heatmap?${queryParams}`,
          { headers }
        ),
        fetch(
          `${baseUrl}/api/admin/analytics/teachers-capacity?${queryParams}`,
          { headers }
        ),
      ]);

      if (hoursRes.status === "fulfilled" && hoursRes.value.ok) {
        const json = await hoursRes.value.json();
        setHoursData(json.data || null);
      } else {
        try {
          const fallback = await fetch(
            `${baseUrl}/api/admin/online-courses/analytics?${queryParams.toString()}`,
            { headers }
          );
          if (fallback.ok) {
            const json = await fallback.json();
            setHoursData(json.data || null);
          } else {
            setHoursData(null);
          }
        } catch {
          setHoursData(null);
        }
      }

      if (heatmapRes.status === "fulfilled" && heatmapRes.value.ok) {
        const json = await heatmapRes.value.json();
        setHeatmapData(json.data || null);
      } else {
        setHeatmapData(null);
      }

      if (teachersRes.status === "fulfilled" && teachersRes.value.ok) {
        const json = await teachersRes.value.json();
        setTeachersData(json.data || null);
      } else {
        setTeachersData(null);
      }
    } catch (err) {
      console.error("Error fetching online courses analytics:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleResetFilters = () => {
    setSelectedMonth(format(new Date(), "yyyy-MM"));
    setStageId("");
  };

  useEffect(() => {
    fetchData();
  }, [selectedMonth, stageId]);

  return {
    selectedMonth,
    setSelectedMonth,
    stageId,
    setStageId,
    handleResetFilters,
    loading,
    hoursData,
    heatmapData,
    teachersData,
    fetchData,
  };
};
