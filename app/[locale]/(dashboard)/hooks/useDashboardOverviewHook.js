import { useState, useEffect } from "react";
import { format } from "date-fns";

export const useDashboardOverviewHook = () => {
  const [selectedMonth, setSelectedMonth] = useState(() =>
    format(new Date(), "yyyy-MM")
  );
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);

  const fetchOverview = async () => {
    setLoading(true);
    const [year, month] = selectedMonth ? selectedMonth.split("-") : [];
    const queryParams = new URLSearchParams();
    if (year && !isNaN(parseInt(year, 10)))
      queryParams.append("year", String(parseInt(year, 10)));
    if (month && !isNaN(parseInt(month, 10)))
      queryParams.append("month", String(parseInt(month, 10)));

    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    const headers = {
      authorization: `Bearer ${token}`,
      Accept: "application/json",
    };
    const baseUrl = process.env.NEXT_PUBLIC_BACKEND_BASE_URL;

    try {
      const res = await fetch(
        `${baseUrl}/api/admin/analytics/overview?${queryParams.toString()}`,
        { headers }
      );

      if (res.ok) {
        const json = await res.json();
        setDashboardData(json.data || null);
      } else {
        try {
          const fallbackRes = await fetch(
            `${baseUrl}/api/admin/dashboard/overview?${queryParams.toString()}`,
            { headers }
          );
          if (fallbackRes.ok) {
            const fallbackJson = await fallbackRes.json();
            setDashboardData(fallbackJson.data || null);
          } else {
            setDashboardData(null);
          }
        } catch {
          setDashboardData(null);
        }
      }
    } catch (err) {
      console.error("Error fetching dashboard overview:", err);
      setDashboardData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, [selectedMonth]);

  return {
    selectedMonth,
    setSelectedMonth,
    loading,
    dashboardData,
    fetchOverview,
  };
};
