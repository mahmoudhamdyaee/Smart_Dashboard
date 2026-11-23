"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import Select from "react-select";
import { CircularProgress } from "@/components/ui/progress";
import { RecordedKPIStats } from "./components/RecordedKPIStats";
import { GrowthTrendLineChart } from "./components/GrowthTrendLineChart";
import { TermsDataTable } from "./components/TermsDataTable";
import { StudentEngagementTable } from "./components/StudentEngagementTable";
import { InactiveStudentsDrawer } from "./components/InactiveStudentsDrawer";
import { AcademicOutcomesSection } from "./components/AcademicOutcomesSection";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRecordedAnalyticsHook } from "./hooks/useRecordedAnalyticsHook";

const FROM_YEAR_OPTIONS = [
  { value: 2024, label: "2024" },
  { value: 2025, label: "2025" },
  { value: 2026, label: "2026" },
  { value: 2027, label: "2027" },
  { value: 2028, label: "2028" },
  { value: 2029, label: "2029" },
  { value: 2030, label: "2030" },
];

const TO_YEAR_OPTIONS = [
  { value: 2024, label: "2024" },
  { value: 2025, label: "2025" },
  { value: 2026, label: "2026" },
  { value: 2027, label: "2027" },
  { value: 2028, label: "2028" },
  { value: 2029, label: "2029" },
  { value: 2030, label: "2030" },
];

export default function RecordedAnalyticsPage() {
  const t = useTranslations("SmartAnalytics");

  const {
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
    // fetchAnalytics,
    fetchInactiveStudents,
    handleResetFilters,
  } = useRecordedAnalyticsHook();

  // Drawer state for inactive students
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState({ id: null, name: "" });
  const locale = useLocale();
  const dir = locale === "ar" ? "rtl" : "ltr";

  const handleOpenInactiveDrawer = (courseId, courseName) => {
    setSelectedCourse({ id: courseId, name: courseName });
    setDrawerOpen(true);
  };

  const stageOptions = [
    { value: "1", label: t("common.elementaryStage") },
    { value: "2", label: t("common.middleStage") },
    { value: "3", label: t("common.highStage") },
  ];

  const termOptions = [
    { value: "1", label: t("common.term1") },
    { value: "2", label: t("common.term2") },
  ];

  const currentYear = new Date().getFullYear();
  const nextYear = currentYear + 1;

  const isFiltered =
    fromYear !== currentYear ||
    toYear !== nextYear ||
    Boolean(stageId) ||
    Boolean(termId);

  return (
    <div className="py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border">
        <div>
          <h2 className="text-2xl font-bold text-default-900">
            {t("recorded.pageTitle")}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {t("recorded.pageSub")}
          </p>
        </div>

        <div className="flex items-center gap-2">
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

          {/* <Button
            size="sm"
            variant="ghost"
            onClick={fetchAnalytics}
            disabled={loading}
            className="h-9 px-3 text-xs inline-flex items-center gap-1.5 border border-border"
            title={t("common.refresh")}
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
            />
            <span className="hidden sm:inline">{t("common.refresh")}</span>
          </Button> */}
        </div>
      </div>

      {/* Full-width Filter Row using React-Select (matching other pages) */}
      <div className="p-4 rounded-xl border border-border bg-card shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 1. From Year */}
          <div>
            <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">
              {t("common.from")}
            </label>
            <Select
              isClearable
              isSearchable={false}
              name="from_year"
              className="react-select"
              classNamePrefix="select"
              placeholder={t("common.from")}
              options={FROM_YEAR_OPTIONS}
              onChange={(selectedOption) => {
                setFromYear(selectedOption ? selectedOption.value : null);
              }}
              value={
                FROM_YEAR_OPTIONS.find((opt) => opt.value === fromYear) || null
              }
            />
          </div>

          {/* 2. To Year */}
          <div>
            <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">
              {t("common.to")}
            </label>
            <Select
              isClearable
              isSearchable={false}
              name="to_year"
              className="react-select"
              classNamePrefix="select"
              placeholder={t("common.to")}
              options={TO_YEAR_OPTIONS}
              onChange={(selectedOption) => {
                setToYear(selectedOption ? selectedOption.value : null);
              }}
              value={
                TO_YEAR_OPTIONS.find((opt) => opt.value === toYear) || null
              }
            />
          </div>

          {/* 3. Stage Filter */}
          <div>
            <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">
              {t("recorded.filterStage")}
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
              value={stageOptions.find((opt) => opt.value === stageId) || null}
            />
          </div>

          {/* 4. Term Filter */}
          <div>
            <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">
              {t("common.allTerms")}
            </label>
            <Select
              isClearable
              isSearchable={false}
              name="term_id"
              className="react-select"
              classNamePrefix="select"
              placeholder={t("common.allTerms")}
              options={termOptions}
              onChange={(selectedOption) => {
                setTermId(selectedOption ? selectedOption.value : "");
              }}
              value={termOptions.find((opt) => opt.value === termId) || null}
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
          {/* المهمة 1: بطاقات الـ KPI العلوية */}
          <RecordedKPIStats summary={termData?.trajectory_summary} />

          {/* المهمة 1: رسم مسار نمو المشتركين والإيرادات */}
          <GrowthTrendLineChart
            chartData={termData?.trajectory_chart}
            summary={termData?.trajectory_summary}
          />

          {/* المهمة 1: جدول تفاصيل الفصول الدراسية والسنوات */}
          <TermsDataTable terms={termData?.terms_data || []} />

          {/* المهمة 2: جدول تفاعل واستهلاك الطلاب للمحتوى (Active vs Inactive Learners) */}
          <StudentEngagementTable
            engagementData={engagementData}
            onOpenInactiveDrawer={handleOpenInactiveDrawer}
            dir={dir}
          />

          {/* المهمة 4: مخرجات الاختبارات والأسئلة الأكثر صعوبة */}
          <AcademicOutcomesSection outcomesData={outcomesData} dir={dir} />
        </>
      )}

      {/* المهمة 3: النافذة الجانبية للطلاب الخاملين وزر الواتساب المباشر */}
      <InactiveStudentsDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        courseId={selectedCourse.id}
        courseName={selectedCourse.name}
        fetchInactiveStudents={fetchInactiveStudents}
      />
    </div>
  );
}
