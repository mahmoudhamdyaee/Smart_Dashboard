"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import Select from "react-select";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CircularProgress } from "@/components/ui/progress";
import { AlertCircle, RotateCcw, Search, X } from "lucide-react";
import { useTeacherArchive } from "./hooks/useTeacherArchive";
import ComparisonSummaryCards from "./components/ComparisonSummaryCards";
import TeacherArchiveTable from "./components/TeacherArchiveTable";
import TeacherTimelineDrawer from "./components/TeacherTimelineDrawer";

export default function TeacherArchivePage() {
  const t = useTranslations("TeacherArchive");
  const locale = useLocale();
  const dir = locale === "ar" ? "rtl" : "ltr";

  const {
    periods,
    periodsLoading,
    periodsError,
    fetchPeriods,
    comparison,
    compareLoading,
    compareError,
    fetchComparison,
    timelineData,
    timelineLoading,
    timelineError,
    fetchTimeline,
    setTimelineData,
    filterOptions,
    filterOptionsLoading,
    fetchFilterOptions,
  } = useTeacherArchive();

  const [periodA, setPeriodA] = useState("");
  const [periodB, setPeriodB] = useState("");
  const [teacherType, setTeacherType] = useState("all");
  const [gradeId, setGradeId] = useState("");
  const [subject, setSubject] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Load periods on mount and pre-select the latest two periods when available
  const loadPeriods = useCallback(async () => {
    const list = await fetchPeriods();
    if (list.length >= 2) {
      setPeriodA((prev) => prev || list[1].period_key);
      setPeriodB((prev) => prev || list[0].period_key);
    } else if (list.length === 1) {
      setPeriodA((prev) => prev || list[0].period_key);
      setPeriodB((prev) => prev || list[0].period_key);
    }
  }, [fetchPeriods]);

  useEffect(() => {
    loadPeriods();
    fetchFilterOptions();
  }, [loadPeriods, fetchFilterOptions]);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Fetch comparison whenever filters change
  useEffect(() => {
    if (!periodA || !periodB) return;
    fetchComparison({
      periodA,
      periodB,
      teacherType,
      search: debouncedSearch,
      gradeId,
      subject,
    });
  }, [periodA, periodB, teacherType, debouncedSearch, gradeId, subject, fetchComparison]);

  const periodOptions = useMemo(
    () =>
      periods.map((p) => ({
        value: p.period_key,
        label: p.period_label || p.period_key,
        source: p.source,
      })),
    [periods]
  );

  const teacherTypeOptions = useMemo(
    () => [
      { value: "all", label: t("types.all") },
      { value: "recorded_course", label: t("types.recorded_course") },
      { value: "online_course", label: t("types.online_course") },
      { value: "book_teacher", label: t("types.book_teacher") },
      { value: "home_teacher", label: t("types.home_teacher") },
      { value: "branch_teacher", label: t("types.branch_teacher") },
    ],
    [t]
  );

  const gradeOptions = useMemo(
    () =>
      (filterOptions?.grades || []).map((g) => ({
        value: String(g.id),
        label: g.name,
      })),
    [filterOptions?.grades]
  );

  const subjectOptions = useMemo(
    () =>
      (filterOptions?.subjects || []).map((s) => ({
        value: s.value,
        label: s.label,
      })),
    [filterOptions?.subjects]
  );

  const hasActiveFilters =
    teacherType !== "all" ||
    gradeId !== "" ||
    subject !== "" ||
    searchInput.trim() !== "";

  const handleResetFilters = useCallback(() => {
    setTeacherType("all");
    setGradeId("");
    setSubject("");
    setSearchInput("");
    setDebouncedSearch("");
  }, []);

  const handleOpenDrawer = useCallback((teacher) => {
    setSelectedTeacher(teacher);
    setDrawerOpen(true);
  }, []);

  const handleCloseDrawer = useCallback(() => {
    setDrawerOpen(false);
    setTimelineData(null);
  }, [setTimelineData]);

  const handleRetryCompare = () => {
    if (periodA && periodB) {
      fetchComparison({
        periodA,
        periodB,
        teacherType,
        search: debouncedSearch,
        gradeId,
        subject,
      });
    } else {
      loadPeriods();
    }
  };

  const periodALabel =
    comparison?.period_a?.label ||
    periodOptions.find((o) => o.value === periodA)?.label ||
    periodA;
  const periodBLabel =
    comparison?.period_b?.label ||
    periodOptions.find((o) => o.value === periodB)?.label ||
    periodB;

  const isLoading = periodsLoading || compareLoading;

  return (
    <section dir={dir} className="py-6 space-y-6">
      {/* Header */}
      <div className="border-b border-border pb-4">
        <h1 className="text-2xl font-bold text-default-900">{t("title")}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t("subtitle")}</p>
      </div>

      {/* Filters */}
      <Card className="shadow-sm border-border">
        <CardContent className="p-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">
                {t("filters.periodA")}
              </label>
              <Select
                isSearchable={false}
                isLoading={periodsLoading}
                className="react-select"
                classNamePrefix="select"
                placeholder={t("filters.selectPeriod")}
                options={periodOptions}
                value={
                  periodOptions.find((opt) => opt.value === periodA) || null
                }
                onChange={(opt) => setPeriodA(opt ? opt.value : "")}
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">
                {t("filters.periodB")}
              </label>
              <Select
                isSearchable={false}
                isLoading={periodsLoading}
                className="react-select"
                classNamePrefix="select"
                placeholder={t("filters.selectPeriod")}
                options={periodOptions}
                value={
                  periodOptions.find((opt) => opt.value === periodB) || null
                }
                onChange={(opt) => setPeriodB(opt ? opt.value : "")}
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">
                {t("filters.teacherType")}
              </label>
              <Select
                isSearchable={false}
                className="react-select"
                classNamePrefix="select"
                options={teacherTypeOptions}
                value={
                  teacherTypeOptions.find((opt) => opt.value === teacherType) ||
                  teacherTypeOptions[0]
                }
                onChange={(opt) => setTeacherType(opt ? opt.value : "all")}
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">
                {t("filters.grade")}
              </label>
              <Select
                isClearable
                isSearchable={false}
                isLoading={filterOptionsLoading}
                className="react-select"
                classNamePrefix="select"
                placeholder={t("filters.allGrades")}
                options={gradeOptions}
                value={
                  gradeOptions.find((opt) => opt.value === String(gradeId)) ||
                  null
                }
                onChange={(opt) => setGradeId(opt ? opt.value : "")}
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">
                {t("filters.subject")}
              </label>
              <Select
                isClearable
                isSearchable
                isLoading={filterOptionsLoading}
                className="react-select"
                classNamePrefix="select"
                placeholder={t("filters.allSubjects")}
                options={subjectOptions}
                value={
                  subjectOptions.find((opt) => opt.value === subject) || null
                }
                onChange={(opt) => setSubject(opt ? opt.value : "")}
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">
                {t("filters.search")}
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-muted-foreground absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                <Input
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder={t("filters.searchPlaceholder")}
                  className="ps-9 pe-9 h-[38px]"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchInput("");
                      setDebouncedSearch("");
                    }}
                    aria-label={t("filters.clearSearch")}
                    className="absolute top-1/2 -translate-y-1/2 end-2.5 text-muted-foreground hover:text-default-900 transition-colors p-0.5 rounded"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {hasActiveFilters && (
            <div className="flex justify-end pt-1">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleResetFilters}
                className="h-8 gap-1.5 text-xs"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t("filters.reset")}</span>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Content states */}
      {periodsError ? (
        <Card className="border-destructive/40 bg-destructive/5">
          <CardContent className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-destructive text-sm">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{periodsError}</span>
            </div>
            <Button size="sm" variant="outline" onClick={loadPeriods}>
              {t("common.retry")}
            </Button>
          </CardContent>
        </Card>
      ) : isLoading ? (
        <div className="flex flex-col items-center justify-center h-72 gap-3 text-muted-foreground">
          <CircularProgress loading size="md" />
          <p className="text-sm">{t("common.loading")}</p>
        </div>
      ) : compareError ? (
        <Card className="border-destructive/40 bg-destructive/5">
          <CardContent className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-destructive text-sm">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{compareError}</span>
            </div>
            <Button size="sm" variant="outline" onClick={handleRetryCompare}>
              {t("common.retry")}
            </Button>
          </CardContent>
        </Card>
      ) : periods.length === 0 ? (
        <Card className="border-dashed border-border">
          <CardContent className="py-16 px-6 text-center space-y-3">
            <p className="text-base font-semibold text-default-800">
              {t("empty.noPeriodsTitle")}
            </p>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              {t("empty.noPeriodsDesc")}
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <ComparisonSummaryCards
            summary={comparison?.summary}
            periodALabel={periodALabel}
            periodBLabel={periodBLabel}
          />

          <TeacherArchiveTable
            teachers={comparison?.teachers || []}
            periodALabel={periodALabel}
            periodBLabel={periodBLabel}
            onSelectTeacher={handleOpenDrawer}
          />
        </>
      )}

      {/* Timeline Drawer */}
      <TeacherTimelineDrawer
        isOpen={drawerOpen}
        onClose={handleCloseDrawer}
        teacher={selectedTeacher}
        timelineData={timelineData}
        loading={timelineLoading}
        error={timelineError}
        onFetchTimeline={fetchTimeline}
      />

      <ToastContainer />
    </section>
  );
}
