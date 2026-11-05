"use client";

import React, { useState, useEffect } from "react";
import { CircularProgress } from "@/components/ui/progress";
import { RecordedKPIStats } from "./components/RecordedKPIStats";
import { GrowthTrendLineChart } from "./components/GrowthTrendLineChart";
import { TermsDataTable } from "./components/TermsDataTable";

export default function RecordedAnalyticsPage() {
  const [startYear, setStartYear] = useState(2025);
  const [endYear, setEndYear] = useState(2030);
  const [loading, setLoading] = useState(false);
  const [analyticsData, setAnalyticsData] = useState(null);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    const queryParams = new URLSearchParams({
      start_year: startYear.toString(),
      end_year: endYear.toString(),
    });

    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;

    fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/recorded-courses/analytics?${queryParams.toString()}`,
      {
        headers: {
          authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      }
    )
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch analytics");
        return res.json();
      })
      .then((json) => {
        if (isMounted) setAnalyticsData(json.data || null);
      })
      .catch((err) => {
        console.error("Error fetching recorded analytics:", err);
        if (isMounted) setAnalyticsData(null);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [startYear, endYear]);

  return (
    <div className="py-6 space-y-6">
      {/* Header & Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <h2 className="text-2xl font-bold text-default-900">
            📈 إحصائيات ونمو اشتراكات الكورسات المسجلة
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            متابعة نمو أعداد الطلاب المشتركين، نسب الاستمرارية، وحجم الاشتراكات والإيرادات عبر الفصول الدراسية
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-default-700">الفترة: من</span>
          <select
            value={startYear}
            onChange={(e) => setStartYear(Number(e.target.value))}
            className="h-9 px-3 rounded-md bg-card border border-border text-sm text-default-900 focus:outline-none focus:ring-1 focus:ring-primary"
          >
            {[2023, 2024, 2025, 2026, 2027].map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
          <span className="text-sm font-medium text-default-700">إلى</span>
          <select
            value={endYear}
            onChange={(e) => setEndYear(Number(e.target.value))}
            className="h-9 px-3 rounded-md bg-card border border-border text-sm text-default-900 focus:outline-none focus:ring-1 focus:ring-primary"
          >
            {[2025, 2026, 2027, 2028, 2029, 2030].map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-72">
          <CircularProgress loading size="md" />
        </div>
      ) : !analyticsData ? (
        <div className="flex flex-col items-center justify-center h-64 text-muted-foreground border border-dashed border-border rounded-xl">
          <p className="text-base font-medium">لا توجد بيانات متاحة لهذه الفترة</p>
          <p className="text-xs mt-1">
            يرجى التأكد من اختيار فترة صحيحة أو توفر البيانات في الخادم
          </p>
        </div>
      ) : (
        <>
          {/* KPI Summary Cards */}
          <RecordedKPIStats
            summary={analyticsData?.trajectory_summary}
            terms={analyticsData?.terms_data || []}
          />

          {/* Growth Trend Line / Area Chart */}
          <GrowthTrendLineChart
            chartData={analyticsData?.trajectory_chart}
            summary={analyticsData?.trajectory_summary}
          />

          {/* Terms Subscriptions & Revenue Table */}
          <TermsDataTable terms={analyticsData?.terms_data || []} />
        </>
      )}
    </div>
  );
}
