"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useTranslations } from "next-intl";
import { format } from "date-fns";
import { Input } from "@/components/ui/input";
import { CircularProgress } from "@/components/ui/progress";
import { OnlineKPIStats } from "./components/OnlineKPIStats";
import { OnlineFinancialSummary } from "./components/OnlineFinancialSummary";
import { StagesGroupedBarChart } from "./components/StagesGroupedBarChart";
import { SubjectDistributionDonut } from "./components/SubjectDistributionDonut";
import { WeeklyPeakHeatmap } from "./components/WeeklyPeakHeatmap";
import { TeacherSlotUtilizationTable } from "./components/TeacherSlotUtilizationTable";

export default function OnlineAnalyticsPage() {
  const t = useTranslations("SmartAnalytics");

  const [selectedMonth, setSelectedMonth] = useState(() =>
    format(new Date(), "yyyy-MM")
  );
  const [loading, setLoading] = useState(true);

  const [hoursData, setHoursData] = useState(null);
  const [heatmapData, setHeatmapData] = useState(null);
  const [teachersData, setTeachersData] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const [year, month] = selectedMonth ? selectedMonth.split("-") : [];
    const queryParams = new URLSearchParams();
    if (year && !isNaN(parseInt(year, 10))) queryParams.append("year", String(parseInt(year, 10)));
    if (month && !isNaN(parseInt(month, 10))) queryParams.append("month", String(parseInt(month, 10)));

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
          `${baseUrl}/api/admin/analytics/teaching-hours?${queryParams.toString()}&compare_months=6`,
          { headers }
        ),
        fetch(
          `${baseUrl}/api/admin/analytics/peak-hours-heatmap?${queryParams.toString()}`,
          { headers }
        ),
        fetch(
          `${baseUrl}/api/admin/analytics/teachers-capacity?${queryParams.toString()}`,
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
  }, [selectedMonth]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return (
    <div className="py-6 space-y-6">
      {/* Header & Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <h2 className="text-2xl font-bold text-default-900">
            {t("online.pageTitle")}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {t("online.pageSub")}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label className="text-sm font-medium text-default-700 whitespace-nowrap">
            {t("common.targetMonth")}
          </label>
          <Input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="w-auto min-w-[180px] bg-card"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center h-80 gap-3 text-muted-foreground">
          <CircularProgress loading size="md" />
          <p className="text-sm">{t("common.loading")}</p>
        </div>
      ) : (
        <>
          {/* المهمة 1: بطاقات الـ KPI العلوية لساعات الشهر والمراحل */}
          <OnlineKPIStats
            summary={hoursData?.selected_period}
            stages={hoursData?.stages_distribution}
          />

          {/* المهمة 1: كروت وجدول الملخص المالي وتسويات المعلمين */}
          <OnlineFinancialSummary
            financialOverview={hoursData?.financial_overview}
          />

          {/* المهمة 1: مقارنة الشهور وتوزيع الساعات حسب المادة */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <StagesGroupedBarChart
                chartData={hoursData?.monthly_comparison_chart}
              />
            </div>
            <div>
              <SubjectDistributionDonut
                subjects={hoursData?.subjects_distribution || []}
                totalHours={hoursData?.selected_period?.total_hours || 0}
              />
            </div>
          </div>

          {/* المهمة 2: خريطة أوقات الذروة الأسبوعية للحصص */}
          <WeeklyPeakHeatmap heatmapData={heatmapData} />

          {/* المهمة 3: جدول كفاءة وإشغال المعلمين */}
          <TeacherSlotUtilizationTable
            teachers={teachersData?.top_teachers || []}
          />
        </>
      )}
    </div>
  );
}
