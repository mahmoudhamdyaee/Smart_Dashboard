"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import Select from "react-select";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CircularProgress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Banknote,
  BookOpen,
  Clock,
  Coins,
  Minus,
  RotateCcw,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { useTeacherArchive } from "./hooks/useTeacherArchive";
import TeacherColumnChart from "./components/TeacherColumnChart";
import TeacherArchiveTable from "./components/TeacherArchiveTable";
import { formatCurrency, formatNumber, getTeacherTypeMeta } from "./utils";

function compareAcademicYears(a, b) {
  const numA = parseInt(String(a).split("/")[0], 10);
  const numB = parseInt(String(b).split("/")[0], 10);
  if (!Number.isNaN(numA) && !Number.isNaN(numB) && numA !== numB) {
    return numA - numB;
  }
  return String(a).localeCompare(String(b));
}

function getYearFromRow(row) {
  if (row?.academic_year) return row.academic_year;
  if (typeof row?.period_key === "string") {
    return row.period_key.split(":")[0] || "";
  }
  return "";
}

function YoYBadge({ percent }) {
  if (percent === null || percent === undefined || Number.isNaN(percent)) {
    return null;
  }
  if (percent > 0) {
    return (
      <Badge
        variant="soft"
        color="success"
        className="inline-flex items-center gap-1 text-[11px] font-semibold"
      >
        <TrendingUp className="w-3 h-3" />
        <span dir="ltr">+{formatNumber(percent, 1)}%</span>
      </Badge>
    );
  }
  if (percent < 0) {
    return (
      <Badge
        variant="soft"
        color="destructive"
        className="inline-flex items-center gap-1 text-[11px] font-semibold"
      >
        <TrendingDown className="w-3 h-3" />
        <span dir="ltr">{formatNumber(percent, 1)}%</span>
      </Badge>
    );
  }
  return (
    <Badge
      variant="soft"
      color="secondary"
      className="inline-flex items-center gap-1 text-[11px] font-medium"
    >
      <Minus className="w-3 h-3" />
      <span dir="ltr">0%</span>
    </Badge>
  );
}

function TeacherBreakdownTable({
  teacher,
  timeline = [],
  onBack,
  t,
  locale,
}) {
  const isAr = locale === "ar";
  const BackIcon = isAr ? ArrowRight : ArrowLeft;
  const typeMeta = getTeacherTypeMeta(teacher?.type, t);

  const hasAny = (field) => timeline.some((r) => Number(r[field] ?? 0) > 0);
  const hasNotes = timeline.some(
    (r) =>
      (Array.isArray(r.notes) && r.notes.length > 0) ||
      (typeof r.notes === "string" && r.notes.trim() !== "")
  );

  const cols = [
    {
      key: "courses_profit_kwd",
      label: t("drawer.col.coursesKwd"),
      show: hasAny("courses_profit_kwd"),
      render: (row) => formatCurrency(row.courses_profit_kwd, "kwd", locale),
    },
    {
      key: "books_profit_kwd",
      label: t("drawer.col.booksKwd"),
      show: hasAny("books_profit_kwd"),
      render: (row) => formatCurrency(row.books_profit_kwd, "kwd", locale),
    },
    {
      key: "total_kwd",
      label: t("drawer.col.totalKwd"),
      show: hasAny("total_kwd"),
      className: "font-bold text-emerald-700 dark:text-emerald-400",
      render: (row) => formatCurrency(row.total_kwd, "kwd", locale),
    },
    {
      key: "courses_profit_egp",
      label: t("drawer.col.coursesEgp"),
      show: hasAny("courses_profit_egp"),
      render: (row) => formatCurrency(row.courses_profit_egp, "egp", locale),
    },
    {
      key: "books_profit_egp",
      label: t("drawer.col.booksEgp"),
      show: hasAny("books_profit_egp"),
      render: (row) => formatCurrency(row.books_profit_egp, "egp", locale),
    },
    {
      key: "teaching_profit_egp",
      label: t("drawer.col.teachingEgp"),
      show: hasAny("teaching_profit_egp"),
      render: (row) => formatCurrency(row.teaching_profit_egp, "egp", locale),
    },
    {
      key: "supervisor_profit_egp",
      label: t("drawer.col.supervisorEgp"),
      show: hasAny("supervisor_profit_egp"),
      render: (row) => formatCurrency(row.supervisor_profit_egp, "egp", locale),
    },
    {
      key: "total_egp",
      label: t("drawer.col.totalEgp"),
      show: hasAny("total_egp"),
      className: "font-bold text-sky-700 dark:text-sky-400",
      render: (row) => formatCurrency(row.total_egp, "egp", locale),
    },
    {
      key: "hours_count",
      label: t("drawer.col.hours"),
      show: hasAny("hours_count"),
      render: (row) => formatNumber(row.hours_count, 1),
    },
    {
      key: "books_sold_qty",
      label: t("drawer.col.booksQty"),
      show: hasAny("books_sold_qty"),
      className: "font-bold text-amber-700 dark:text-amber-400",
      render: (row) => formatNumber(row.books_sold_qty, 0),
    },
    {
      key: "bookings_count",
      label: t("chart.tabs.bookings"),
      show: hasAny("bookings_count"),
      className: "font-bold text-default-700",
      render: (row) => formatNumber(row.bookings_count, 0),
    },
    {
      key: "notes",
      label: t("drawer.col.notes"),
      show: hasNotes,
      className: "text-muted-foreground",
      render: (row) =>
        Array.isArray(row.notes)
          ? row.notes.join(" | ") || "—"
          : row.notes || "—",
    },
  ].filter((c) => c.show);

  return (
    <Card className="shadow-sm border-border overflow-hidden">
      <CardHeader className="border-b border-border py-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle className="text-base font-bold text-default-900">
              {t("teacherDetail.title", { name: teacher?.name || "—" })}
            </CardTitle>
            {teacher?.type && (
              <Badge variant="soft" color={typeMeta.color}>
                {typeMeta.label}
              </Badge>
            )}
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={onBack}
            className="gap-1.5 text-xs w-fit"
          >
            <BackIcon className="w-3.5 h-3.5" />
            <span>{t("teacherDetail.backToAll")}</span>
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {timeline.length === 0 ? (
          <div className="py-16 px-6 text-center text-muted-foreground text-sm">
            {t("drawer.empty")}
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-start whitespace-nowrap">
                  {t("drawer.col.period")}
                </TableHead>
                {cols.map((col) => (
                  <TableHead key={col.key} className="text-start">
                    {col.label}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {timeline.map((row) => (
                <TableRow key={row.period_key}>
                  <TableCell className="font-semibold text-xs whitespace-nowrap">
                    {row.period_label || row.period_key}
                  </TableCell>
                  {cols.map((col) => (
                    <TableCell
                      key={col.key}
                      className={`text-xs tabular-nums ${col.className || ""}`}
                    >
                      {col.render(row)}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

export default function TeacherArchivePage() {
  const t = useTranslations("TeacherArchive");
  const locale = useLocale();
  const isAr = locale === "ar";
  const dir = isAr ? "rtl" : "ltr";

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
    fetchAggregateTimeline,
    filterOptions,
    filterOptionsLoading,
    fetchFilterOptions,
  } = useTeacherArchive();

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const teacherParam = searchParams.get("teacher") || "";

  const [selectedTeacherKey, setSelectedTeacherKey] = useState(teacherParam);
  const [selectedTeacherMeta, setSelectedTeacherMeta] = useState(null);
  const [academicYear, setAcademicYear] = useState("");
  const [teacherType, setTeacherType] = useState("all");
  const [gradeId, setGradeId] = useState("");
  const [subject, setSubject] = useState("");

  // Sync local state when user presses browser Back/Forward
  useEffect(() => {
    setSelectedTeacherKey(teacherParam);
    if (!teacherParam) {
      setSelectedTeacherMeta(null);
    }
  }, [teacherParam]);

  const updateTeacherInUrl = useCallback(
    (nextKey, meta = null) => {
      setSelectedTeacherKey(nextKey);
      setSelectedTeacherMeta(meta);
      const nextParams = new URLSearchParams(searchParams.toString());
      if (nextKey) {
        nextParams.set("teacher", nextKey);
      } else {
        nextParams.delete("teacher");
      }
      const query = nextParams.toString();
      const targetUrl = query ? `${pathname}?${query}` : pathname;
      router.push(targetUrl, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  useEffect(() => {
    fetchPeriods();
    fetchFilterOptions();
  }, [fetchPeriods, fetchFilterOptions]);

  // Distinct academic years extracted from /periods
  const academicYears = useMemo(() => {
    const set = new Set();
    periods.forEach((p) => {
      const y = getYearFromRow(p);
      if (y) set.add(y);
    });
    return Array.from(set).sort(compareAcademicYears);
  }, [periods]);

  const latestAcademicYear =
    academicYears.length > 0 ? academicYears[academicYears.length - 1] : "";

  // Pick actual populated periods so we never compare against an empty future Term 2 (which caused false -100% drops)
  const { periodA, periodB } = useMemo(() => {
    if (academicYear) {
      return {
        periodA: `${academicYear}:1`,
        periodB: `${academicYear}:2`,
      };
    }
    const sortedPeriods = [...periods].sort((a, b) => {
      const yCmp = compareAcademicYears(getYearFromRow(a), getYearFromRow(b));
      if (yCmp !== 0) return yCmp;
      return Number(a?.term_id ?? 0) - Number(b?.term_id ?? 0);
    });
    if (sortedPeriods.length >= 2) {
      return {
        periodA: sortedPeriods[sortedPeriods.length - 2].period_key,
        periodB: sortedPeriods[sortedPeriods.length - 1].period_key,
      };
    }
    if (sortedPeriods.length === 1) {
      return {
        periodA: sortedPeriods[0].period_key,
        periodB: sortedPeriods[0].period_key,
      };
    }
    return {
      periodA: latestAcademicYear ? `${latestAcademicYear}:1` : "",
      periodB: latestAcademicYear ? `${latestAcademicYear}:2` : "",
    };
  }, [academicYear, periods, latestAcademicYear]);

  // Parse selected teacher value `${id}:${teacher_type}`
  const selectedTeacher = useMemo(() => {
    if (!selectedTeacherKey) return null;
    const colonIdx = selectedTeacherKey.indexOf(":");
    if (colonIdx === -1) return null;
    const id = selectedTeacherKey.slice(0, colonIdx);
    const type = selectedTeacherKey.slice(colonIdx + 1);
    const fromOptions = (filterOptions?.teachers || []).find(
      (item) => `${item.id}:${item.teacher_type}` === selectedTeacherKey
    );
    return {
      id,
      type,
      name:
        fromOptions?.name ||
        selectedTeacherMeta?.name ||
        timelineData?.teacher?.name ||
        "",
    };
  }, [
    selectedTeacherKey,
    filterOptions?.teachers,
    selectedTeacherMeta?.name,
    timelineData?.teacher?.name,
  ]);

  // Fetch active timeline (aggregate OR single teacher)
  useEffect(() => {
    if (selectedTeacher?.id) {
      fetchTimeline(selectedTeacher.id, selectedTeacher.type);
    } else {
      fetchAggregateTimeline({
        teacherType,
        gradeId,
        subject,
        academicYear,
      });
    }
  }, [
    selectedTeacher?.id,
    selectedTeacher?.type,
    teacherType,
    gradeId,
    subject,
    academicYear,
    fetchTimeline,
    fetchAggregateTimeline,
  ]);

  // Fetch comparison table data only when viewing all teachers
  useEffect(() => {
    if (selectedTeacher?.id || !periodA || !periodB) return;
    fetchComparison({
      periodA,
      periodB,
      teacherType,
      gradeId,
      subject,
    });
  }, [
    selectedTeacher?.id,
    periodA,
    periodB,
    teacherType,
    gradeId,
    subject,
    fetchComparison,
  ]);

  // Filter teacher's timeline client-side if an academic year is selected
  const activeTimeline = useMemo(() => {
    const raw = Array.isArray(timelineData?.timeline)
      ? timelineData.timeline
      : [];
    if (!academicYear) return raw;
    return raw.filter((row) => getYearFromRow(row) === academicYear);
  }, [timelineData?.timeline, academicYear]);

  // Active KPI totals and YoY % (when >= 2 years exist in timeline)
  const kpiStats = useMemo(() => {
    const fields = [
      "total_kwd",
      "total_egp",
      "hours_count",
      "books_sold_qty",
    ];
    const totals = {
      total_kwd: 0,
      total_egp: 0,
      hours_count: 0,
      books_sold_qty: 0,
    };

    const byYear = new Map();
    activeTimeline.forEach((row) => {
      const y = getYearFromRow(row);
      if (y && !byYear.has(y)) {
        byYear.set(y, {
          total_kwd: 0,
          total_egp: 0,
          hours_count: 0,
          books_sold_qty: 0,
        });
      }
      fields.forEach((field) => {
        const val = Number(row[field] ?? 0);
        totals[field] += val;
        if (y) byYear.get(y)[field] += val;
      });
    });

    const sortedYears = Array.from(byYear.keys()).sort(compareAcademicYears);
    const yoy = {};
    if (sortedYears.length >= 2) {
      const curr = byYear.get(sortedYears[sortedYears.length - 1]);
      const prev = byYear.get(sortedYears[sortedYears.length - 2]);
      fields.forEach((field) => {
        if (prev[field] > 0) {
          yoy[field] = ((curr[field] - prev[field]) / prev[field]) * 100;
        } else {
          yoy[field] = null;
        }
      });
    }

    return { totals, yoy };
  }, [activeTimeline]);

  // Options for the 5 filter dropdowns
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

  const teacherOptions = useMemo(() => {
    const list = Array.isArray(filterOptions?.teachers)
      ? filterOptions.teachers
      : [];
    const filtered =
      teacherType !== "all"
        ? list.filter((item) => item.teacher_type === teacherType)
        : list;
    return filtered.map((item) => {
      const meta = getTeacherTypeMeta(item.teacher_type, t);
      return {
        value: `${item.id}:${item.teacher_type}`,
        label: `${item.name} (${meta.label})`,
        name: item.name,
        type: item.teacher_type,
      };
    });
  }, [filterOptions?.teachers, teacherType, t]);

  const yearOptions = useMemo(
    () =>
      [...academicYears].reverse().map((y) => ({
        value: y,
        label: y,
      })),
    [academicYears]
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
    selectedTeacherKey !== "" ||
    academicYear !== "" ||
    teacherType !== "all" ||
    gradeId !== "" ||
    subject !== "";

  const handleResetFilters = useCallback(() => {
    updateTeacherInUrl("", null);
    setAcademicYear("");
    setTeacherType("all");
    setGradeId("");
    setSubject("");
  }, [updateTeacherInUrl]);

  const handleSelectTeacherFromTable = useCallback(
    (row) => {
      if (!row?.teacher_id || !row?.teacher_type) return;
      updateTeacherInUrl(`${row.teacher_id}:${row.teacher_type}`, {
        name: row.teacher_name || "",
        type: row.teacher_type,
      });
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [updateTeacherInUrl]
  );

  const handleBackToAll = useCallback(() => {
    updateTeacherInUrl("", null);
  }, [updateTeacherInUrl]);

  const chartSubjectLabel = selectedTeacher?.id
    ? `${selectedTeacher.name} (${getTeacherTypeMeta(selectedTeacher.type, t).label})`
    : t("chart.allTeachers");

  const periodALabel =
    comparison?.period_a?.period_label ||
    comparison?.period_a?.label ||
    periods.find((p) => p.period_key === periodA)?.period_label ||
    periodA ||
    t("terms.term1");
  const periodBLabel =
    comparison?.period_b?.period_label ||
    comparison?.period_b?.label ||
    periods.find((p) => p.period_key === periodB)?.period_label ||
    periodB ||
    t("terms.term2");

  const kpiCards = [
    {
      key: "total_kwd",
      title: t("kpi.kwdTitle"),
      value: formatNumber(kpiStats.totals.total_kwd, 3),
      unit: isAr ? "د.ك" : "KWD",
      yoy: kpiStats.yoy.total_kwd,
      icon: Coins,
      iconBg:
        "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400",
    },
    {
      key: "total_egp",
      title: t("kpi.egpTitle"),
      value: formatNumber(kpiStats.totals.total_egp, 2),
      unit: isAr ? "ج.م" : "EGP",
      yoy: kpiStats.yoy.total_egp,
      icon: Banknote,
      iconBg: "bg-sky-100 text-sky-600 dark:bg-sky-500/20 dark:text-sky-400",
    },
    {
      key: "hours_count",
      title: t("kpi.hoursTitle"),
      value: formatNumber(kpiStats.totals.hours_count, 1),
      unit: t("units.hour"),
      yoy: kpiStats.yoy.hours_count,
      icon: Clock,
      iconBg:
        "bg-violet-100 text-violet-600 dark:bg-violet-500/20 dark:text-violet-400",
    },
    {
      key: "books_sold_qty",
      title: t("kpi.booksTitle"),
      value: formatNumber(kpiStats.totals.books_sold_qty, 0),
      unit: t("units.book"),
      yoy: kpiStats.yoy.books_sold_qty,
      icon: BookOpen,
      iconBg:
        "bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400",
    },
  ];

  const handleRetryTimeline = () => {
    if (selectedTeacher?.id) {
      fetchTimeline(selectedTeacher.id, selectedTeacher.type);
    } else {
      fetchAggregateTimeline({ teacherType, gradeId, subject, academicYear });
    }
  };

  return (
    <section dir={dir} className="py-6 space-y-6">
      {/* Title-only Header */}
      <div className="border-b border-border pb-4">
        <h1 className="text-2xl font-bold text-default-900">{t("title")}</h1>
      </div>

      {/* Top Filter Card (5 clean react-select dropdowns) */}
      <Card className="shadow-sm border-border">
        <CardContent className="p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">
                {t("filters.teacher")}
              </label>
              <Select
                isClearable
                isSearchable
                isLoading={filterOptionsLoading}
                className="react-select"
                classNamePrefix="select"
                placeholder={t("filters.allTeachers")}
                options={teacherOptions}
                value={
                  teacherOptions.find(
                    (opt) => opt.value === selectedTeacherKey
                  ) ||
                  (selectedTeacherKey && selectedTeacherMeta?.name
                    ? {
                        value: selectedTeacherKey,
                        label: `${selectedTeacherMeta.name} (${getTeacherTypeMeta(selectedTeacherMeta.type, t).label})`,
                      }
                    : null)
                }
                onChange={(opt) => {
                  updateTeacherInUrl(
                    opt ? opt.value : "",
                    opt ? { name: opt.name, type: opt.type } : null
                  );
                }}
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">
                {t("filters.academicYear")}
              </label>
              <Select
                isClearable
                isSearchable={false}
                isLoading={periodsLoading}
                className="react-select"
                classNamePrefix="select"
                placeholder={t("filters.allYears")}
                options={yearOptions}
                value={
                  yearOptions.find((opt) => opt.value === academicYear) || null
                }
                onChange={(opt) => setAcademicYear(opt ? opt.value : "")}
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
                onChange={(opt) => {
                  const nextType = opt ? opt.value : "all";
                  setTeacherType(nextType);
                  if (
                    nextType !== "all" &&
                    selectedTeacher?.type &&
                    selectedTeacher.type !== nextType
                  ) {
                    updateTeacherInUrl("", null);
                  }
                }}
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
          </div>

          {hasActiveFilters && (
            <div className="flex justify-end">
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

      {/* Error State for Periods */}
      {periodsError ? (
        <Card className="border-destructive/40 bg-destructive/5">
          <CardContent className="p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-destructive text-sm">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{periodsError}</span>
            </div>
            <Button size="sm" variant="outline" onClick={fetchPeriods}>
              {t("common.retry")}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Compact 4-card KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {kpiCards.map((card) => {
              const Icon = card.icon;
              return (
                <Card key={card.key} className="shadow-sm border-border">
                  <CardContent className="p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <p className="text-xs font-medium text-muted-foreground truncate">
                        {card.title}
                      </p>
                      <div className="flex items-baseline gap-1.5 flex-wrap">
                        <span className="text-xl font-bold text-default-900 tabular-nums">
                          {card.value}
                        </span>
                        <span className="text-xs font-medium text-muted-foreground">
                          {card.unit}
                        </span>
                      </div>
                      <YoYBadge percent={card.yoy} />
                    </div>
                    <div className={`p-2.5 rounded-xl shrink-0 ${card.iconBg}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* HERO Grouped Column Chart — Always Visible Above Table */}
          {timelineError ? (
            <Card className="border-destructive/40 bg-destructive/5">
              <CardContent className="p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-destructive text-sm">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <span>{timelineError}</span>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleRetryTimeline}
                >
                  {t("common.retry")}
                </Button>
              </CardContent>
            </Card>
          ) : (
            <TeacherColumnChart
              timeline={activeTimeline}
              totals={timelineData?.totals || null}
              subjectLabel={chartSubjectLabel}
              academicYear={academicYear}
              loading={timelineLoading}
            />
          )}

          {/* Supporting Detail Table */}
          {selectedTeacher?.id ? (
            timelineLoading ? (
              <div className="flex flex-col items-center justify-center h-40 gap-2 text-muted-foreground">
                <CircularProgress loading size="md" />
                <p className="text-xs">{t("common.loading")}</p>
              </div>
            ) : (
              <TeacherBreakdownTable
                teacher={selectedTeacher}
                timeline={activeTimeline}
                onBack={handleBackToAll}
                t={t}
                locale={locale}
              />
            )
          ) : compareError ? (
            <Card className="border-destructive/40 bg-destructive/5">
              <CardContent className="p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-destructive text-sm">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <span>{compareError}</span>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    periodA &&
                    periodB &&
                    fetchComparison({
                      periodA,
                      periodB,
                      teacherType,
                      gradeId,
                      subject,
                    })
                  }
                >
                  {t("common.retry")}
                </Button>
              </CardContent>
            </Card>
          ) : compareLoading || periodsLoading ? (
            <div className="flex flex-col items-center justify-center h-48 gap-3 text-muted-foreground">
              <CircularProgress loading size="md" />
              <p className="text-sm">{t("common.loading")}</p>
            </div>
          ) : (
            <TeacherArchiveTable
              teachers={comparison?.teachers || []}
              periodALabel={periodALabel}
              periodBLabel={periodBLabel}
              onSelectTeacher={handleSelectTeacherFromTable}
            />
          )}
        </>
      )}

      <ToastContainer />
    </section>
  );
}
