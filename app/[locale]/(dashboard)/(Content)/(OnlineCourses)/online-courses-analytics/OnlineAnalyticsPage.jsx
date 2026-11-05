"use client";

import React, { useState, useEffect } from "react";
import { format } from "date-fns";
import { Input } from "@/components/ui/input";
import { CircularProgress } from "@/components/ui/progress";
import { OnlineKPIStats } from "./components/OnlineKPIStats";
import { StagesGroupedBarChart } from "./components/StagesGroupedBarChart";
import { SubjectDistributionDonut } from "./components/SubjectDistributionDonut";
import { WeeklyPeakHeatmap } from "./components/WeeklyPeakHeatmap";

export default function OnlineAnalyticsPage() {
  const [selectedMonth, setSelectedMonth] = useState(() => format(new Date(), "yyyy-MM"));
  const [loading, setLoading] = useState(false);
  const [analyticsData, setAnalyticsData] = useState(null);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    const [year, month] = selectedMonth ? selectedMonth.split("-") : [];
    const queryParams = new URLSearchParams();
    if (year) queryParams.append("year", year);
    if (month) queryParams.append("month", month);

    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

    fetch(`${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/online-courses/analytics?${queryParams.toString()}`, {
      headers: {
        authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch analytics");
        return res.json();
      })
      .then((json) => {
        if (isMounted) setAnalyticsData(json.data || null);
      })
      .catch((err) => {
        console.error("Error fetching online analytics:", err);
        if (isMounted) setAnalyticsData(null);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [selectedMonth]);

  return (
    <div className="py-6 space-y-6">
      {/* Header & Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <h2 className="text-2xl font-bold text-default-900">
            📊 إحصائيات وساعات الكورسات الأونلاين
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            متابعة دقيقة لحجم الساعات التدريسية المنفذة وتوزيعها على المراحل والمواد
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label className="text-sm font-medium text-default-700 whitespace-nowrap">
            الشهر المستهدف:
          </label>
          <Input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="w-auto min-w-[180px]"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-72">
          <CircularProgress loading size="md" />
        </div>
      ) : !analyticsData ? (
        <div className="flex flex-col items-center justify-center h-64 text-muted-foreground border border-dashed border-border rounded-xl">
          <p className="text-base font-medium">لا توجد بيانات متاحة لهذا الشهر</p>
          <p className="text-xs mt-1">يرجى اختيار شهر آخر أو التأكد من توفر البيانات في الخادم</p>
        </div>
      ) : (
        <>
          {/* KPI Summary Cards */}
          <OnlineKPIStats
            summary={analyticsData?.selected_period}
            stages={analyticsData?.stages_distribution}
          />

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <StagesGroupedBarChart chartData={analyticsData?.monthly_comparison_chart} />
            </div>
            <div>
              <SubjectDistributionDonut subjects={analyticsData?.subjects_distribution} />
            </div>
          </div>

          {/* Heatmap Section */}
          <WeeklyPeakHeatmap heatmapData={analyticsData?.weekly_peak_hours} />
        </>
      )}
    </div>
  );
}
