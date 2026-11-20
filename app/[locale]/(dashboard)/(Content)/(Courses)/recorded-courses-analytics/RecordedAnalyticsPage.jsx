"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useTranslations } from "next-intl";
import Select from "react-select";
import { CircularProgress } from "@/components/ui/progress";
import { RecordedKPIStats } from "./components/RecordedKPIStats";
import { GrowthTrendLineChart } from "./components/GrowthTrendLineChart";
import { TermsDataTable } from "./components/TermsDataTable";
import { StudentEngagementTable } from "./components/StudentEngagementTable";
import { InactiveStudentsDrawer } from "./components/InactiveStudentsDrawer";
import { AcademicOutcomesSection } from "./components/AcademicOutcomesSection";
import { Filter, RotateCcw, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function RecordedAnalyticsPage() {
  const t = useTranslations("SmartAnalytics");

  const [fromYear, setFromYear] = useState(2024);
  const [toYear, setToYear] = useState(2030);
  const [stageId, setStageId] = useState("");
  const [termId, setTermId] = useState("");

  const [loading, setLoading] = useState(true);
  const [termData, setTermData] = useState(null);
  const [engagementData, setEngagementData] = useState(null);
  const [outcomesData, setOutcomesData] = useState(null);

  // Drawer state for inactive students
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState({ id: null, name: "" });

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    const headers = {
      authorization: `Bearer ${token}`,
      Accept: "application/json",
    };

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

    try {
      const [termRes, engageRes, outcomesRes] = await Promise.allSettled([
        fetch(`${baseUrl}/api/admin/analytics/term-subscriptions?${termParams.toString()}`, { headers }),
        fetch(`${baseUrl}/api/admin/analytics/student-engagement?${engageParams.toString()}`, { headers }),
        fetch(`${baseUrl}/api/admin/analytics/academic-outcomes`, { headers }),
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
  }, [fromYear, toYear, stageId, termId]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const handleOpenInactiveDrawer = (courseId, courseName) => {
    setSelectedCourse({ id: courseId, name: courseName });
    setDrawerOpen(true);
  };

  const handleResetFilters = () => {
    setFromYear(2024);
    setToYear(2030);
    setStageId("");
    setTermId("");
  };

  return (
    <div className="py-6 space-y-6">
      {/* Header & Filter Bar */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h2 className="text-2xl font-bold text-default-900">
            {t("recorded.pageTitle")}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {t("recorded.pageSub")}
          </p>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-2.5 bg-card p-2 rounded-xl border border-border">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground px-2">
            <Filter className="w-3.5 h-3.5 text-primary" />
            <span>{t("common.filters")}</span>
          </div>

          {/* From Year */}
          <div className="flex items-center gap-1 text-xs">
            <span className="text-muted-foreground">{t("common.from")}</span>
            <select
              value={fromYear}
              onChange={(e) => setFromYear(Number(e.target.value))}
              className="h-8 px-2.5 rounded-md bg-default-50 border border-border text-xs text-default-900 focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {[2023, 2024, 2025, 2026, 2027].map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          {/* To Year */}
          <div className="flex items-center gap-1 text-xs">
            <span className="text-muted-foreground">{t("common.to")}</span>
            <select
              value={toYear}
              onChange={(e) => setToYear(Number(e.target.value))}
              className="h-8 px-2.5 rounded-md bg-default-50 border border-border text-xs text-default-900 focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {[2025, 2026, 2027, 2028, 2029, 2030].map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          {/* Stage Filter */}
          <select
            value={stageId}
            onChange={(e) => setStageId(e.target.value)}
            className="h-8 px-2.5 rounded-md bg-default-50 border border-border text-xs text-default-900 focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="">{t("common.allStages")}</option>
            <option value="1">{t("common.elementaryStage")}</option>
            <option value="2">{t("common.middleStage")}</option>
            <option value="3">{t("common.highStage")}</option>
          </select>

          {/* Term Filter */}
          <select
            value={termId}
            onChange={(e) => setTermId(e.target.value)}
            className="h-8 px-2.5 rounded-md bg-default-50 border border-border text-xs text-default-900 focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="">{t("common.allTerms")}</option>
            <option value="1">{t("common.term1")}</option>
            <option value="2">{t("common.term2")}</option>
          </select>

          {(fromYear !== 2024 || toYear !== 2030 || stageId || termId) && (
            <Button
              size="icon"
              variant="ghost"
              className="h-8 w-8 text-muted-foreground hover:text-default-900"
              onClick={handleResetFilters}
              title={t("common.resetFilters")}
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </Button>
          )}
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
          />

          {/* المهمة 4: مخرجات الاختبارات والأسئلة الأكثر صعوبة */}
          <AcademicOutcomesSection outcomesData={outcomesData} />
        </>
      )}

      {/* المهمة 3: النافذة الجانبية للطلاب الخاملين وزر الواتساب المباشر */}
      <InactiveStudentsDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        courseId={selectedCourse.id}
        courseName={selectedCourse.name}
      />
    </div>
  );
}
