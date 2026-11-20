"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { CircularProgress } from "@/components/ui/progress";
import { OnlineKPIStats } from "./components/OnlineKPIStats";
import { OnlineFinancialSummary } from "./components/OnlineFinancialSummary";
import { StagesGroupedBarChart } from "./components/StagesGroupedBarChart";
import { SubjectDistributionDonut } from "./components/SubjectDistributionDonut";
import { WeeklyPeakHeatmap } from "./components/WeeklyPeakHeatmap";
import { TeacherSlotUtilizationTable } from "./components/TeacherSlotUtilizationTable";
import { useOnlineAnalyticsHook } from "./hooks/useOnlineAnalyticsHook";

export default function OnlineAnalyticsPage() {
  const t = useTranslations("SmartAnalytics");

  const {
    selectedMonth,
    setSelectedMonth,
    loading,
    hoursData,
    heatmapData,
    teachersData,
  } = useOnlineAnalyticsHook();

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
