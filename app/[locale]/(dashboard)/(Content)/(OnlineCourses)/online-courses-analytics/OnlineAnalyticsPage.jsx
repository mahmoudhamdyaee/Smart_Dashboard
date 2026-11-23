"use client";

import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { format } from "date-fns";
import Select from "react-select";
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
  const locale = useLocale();
  const dir = locale === "ar" ? "rtl" : "ltr";

  const {
    selectedMonth,
    setSelectedMonth,
    stageId,
    setStageId,
    // handleResetFilters,
    loading,
    hoursData,
    heatmapData,
    teachersData,
    // fetchData,
  } = useOnlineAnalyticsHook();

  const stageOptions = [
    { value: "", label: t("common.allStages") },
    { value: "1", label: t("common.elementaryStage") },
    { value: "2", label: t("common.middleStage") },
    { value: "3", label: t("common.highStage") },
  ];

  const currentMonth = format(new Date(), "yyyy-MM");
  const isFiltered = Boolean(stageId) || selectedMonth !== currentMonth;

  return (
    <div className="py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h2 className="text-2xl font-bold text-default-900">
            {t("online.pageTitle")}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {t("online.pageSub")}
          </p>
        </div>

        {/* <div className="flex items-center gap-2">
          {isFiltered && (
            <Button
              size="sm"
              variant="outline"
              onClick={handleResetFilters}
              className="text-xs inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t("common.resetFilters")}</span>
            </Button>
          )}

          <Button
            size="sm"
            variant="ghost"
            onClick={fetchData}
            disabled={loading}
            className="h-9 px-3 text-xs inline-flex items-center gap-1.5 border border-border"
            title={t("common.refresh")}
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
            />
            <span className="hidden sm:inline">{t("common.refresh")}</span>
          </Button>
        </div> */}
      </div>

      {/* Filter Row using React-Select (matching RecordedAnalyticsPage) */}
      <div className="p-4 rounded-xl border border-border bg-card shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-end">
          {/* 1. Target Month */}
          <div>
            <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">
              {t("common.targetMonth")}
            </label>
            <Input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="w-full bg-background h-10 text-xs"
            />
          </div>

          {/* 2. Stage Filter */}
          <div>
            <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">
              {t("online.filterStage")}
            </label>
            <Select
              isClearable
              isSearchable={false}
              name="stage_id"
              className="react-select"
              classNamePrefix="select"
              placeholder={t("common.allStages")}
              options={stageOptions}
              onChange={(selectedOption) => {
                setStageId(selectedOption ? selectedOption.value : "");
              }}
              value={
                stageOptions.find((opt) => opt.value === stageId) || null
              }
            />
          </div>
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

          {/* المهمة 1: كروت وجدول الملخص المالي وتسويات المعلمين ومسار التسويات */}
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
            teachersData={teachersData}
            dir={dir}
          />
        </>
      )}
    </div>
  );
}
