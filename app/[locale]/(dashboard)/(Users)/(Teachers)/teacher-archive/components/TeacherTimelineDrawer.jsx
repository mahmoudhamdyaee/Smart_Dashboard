"use client";

import React, { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import { useLocale, useTranslations } from "next-intl";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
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
import { AlertCircle } from "lucide-react";
import {
  formatCurrency,
  formatNumber,
  getTeacherTypeMeta,
} from "../utils";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

const METRIC_TABS = [
  { key: "egp", field: "total_egp", color: "#0284c7", decimals: 2 },
  { key: "kwd", field: "total_kwd", color: "#10b981", decimals: 3 },
  { key: "hours", field: "hours_count", color: "#7c3aed", decimals: 1 },
  { key: "books", field: "books_sold_qty", color: "#f59e0b", decimals: 0 },
  { key: "bookings", field: "bookings_count", color: "#0f766e", decimals: 0 },
];

export default function TeacherTimelineDrawer({
  isOpen,
  onClose,
  teacher,
  timelineData,
  loading,
  error,
  onFetchTimeline,
}) {
  const t = useTranslations("TeacherArchive");
  const locale = useLocale();
  const isAr = locale === "ar";
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [activeMetric, setActiveMetric] = useState("egp");

  useEffect(() => {
    if (isOpen && teacher?.teacher_id) {
      onFetchTimeline?.(teacher.teacher_id, teacher.teacher_type);
    }
  }, [isOpen, teacher?.teacher_id, teacher?.teacher_type, onFetchTimeline]);

  // Auto-select the first tab that actually has non-zero data for this teacher
  useEffect(() => {
    const totals = timelineData?.totals;
    if (!totals) return;
    if (Number(totals.total_egp ?? 0) > 0) setActiveMetric("egp");
    else if (Number(totals.total_kwd ?? 0) > 0) setActiveMetric("kwd");
    else if (Number(totals.hours_count ?? 0) > 0) setActiveMetric("hours");
    else if (Number(totals.books_sold_qty ?? 0) > 0) setActiveMetric("books");
    else if (Number(totals.bookings_count ?? 0) > 0) setActiveMetric("bookings");
    else setActiveMetric("egp");
  }, [timelineData?.teacher?.id, timelineData?.teacher?.type, timelineData?.totals]);

  const timeline = timelineData?.timeline || [];
  const resolvedTeacher = timelineData?.teacher || {
    name: teacher?.teacher_name,
    type: teacher?.teacher_type,
  };
  const typeMeta = getTeacherTypeMeta(resolvedTeacher?.type, t);

  const currentTab =
    METRIC_TABS.find((tab) => tab.key === activeMetric) || METRIC_TABS[0];

  const tabLabel = (key) => {
    if (key === "egp") return isAr ? "EGP (ج.م)" : "EGP";
    if (key === "kwd") return isAr ? "KWD (د.ك)" : "KWD";
    if (key === "hours") return t("drawer.tabs.hours");
    if (key === "bookings") return isAr ? "الحجوزات" : "Bookings";
    return t("drawer.tabs.books");
  };

  const unitLabel = (key) => {
    if (key === "egp") return isAr ? "ج.م" : "EGP";
    if (key === "kwd") return isAr ? "د.ك" : "KWD";
    if (key === "hours") return t("units.hour");
    if (key === "bookings") return isAr ? "حجز" : "booking";
    return t("units.book");
  };

  const chartSeries = useMemo(
    () => [
      {
        name: tabLabel(currentTab.key),
        data: timeline.map((row) => Number(row[currentTab.field] ?? 0)),
      },
    ],
    [timeline, currentTab, isAr]
  );

  const chartOptions = useMemo(
    () => ({
      chart: {
        type: "area",
        fontFamily: "inherit",
        toolbar: { show: false },
        zoom: { enabled: false },
      },
      colors: [currentTab.color],
      dataLabels: { enabled: false },
      stroke: { curve: "smooth", width: 3 },
      markers: {
        size: timeline.length <= 4 ? 5 : 3,
        strokeWidth: 2,
        hover: { size: 7 },
      },
      fill: {
        type: "gradient",
        gradient: {
          shadeIntensity: 1,
          opacityFrom: 0.4,
          opacityTo: 0.05,
          stops: [0, 95, 100],
        },
      },
      xaxis: {
        categories: timeline.map((row) => row.period_label || row.period_key),
        labels: {
          style: {
            colors: isDark ? "#94a3b8" : "#64748b",
            fontSize: "11px",
            fontFamily: "inherit",
          },
        },
        axisBorder: { show: false },
        axisTicks: { show: false },
      },
      yaxis: {
        opposite: isAr,
        labels: {
          style: {
            colors: isDark ? "#94a3b8" : "#64748b",
            fontFamily: "inherit",
          },
          formatter: (val) =>
            `${formatNumber(val, currentTab.decimals)} ${unitLabel(
              currentTab.key
            )}`,
        },
      },
      grid: {
        borderColor: isDark ? "#334155" : "#e2e8f0",
        strokeDashArray: 4,
      },
      tooltip: {
        theme: isDark ? "dark" : "light",
        y: {
          formatter: (val) =>
            `${formatNumber(val, currentTab.decimals)} ${unitLabel(
              currentTab.key
            )}`,
        },
      },
    }),
    [timeline, currentTab, isAr, isDark]
  );

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side={isAr ? "right" : "left"}
        dir={isAr ? "rtl" : "ltr"}
        className="w-full sm:max-w-2xl md:max-w-3xl p-0 flex flex-col"
      >
        {/* Header */}
        <SheetHeader className="p-5 border-b border-border bg-default-50 space-y-2 text-start">
          <div className="flex flex-wrap items-center gap-2 pe-8">
            <SheetTitle className="text-lg font-bold text-default-900">
              {resolvedTeacher?.name || "—"}
            </SheetTitle>
            <Badge variant="soft" color={typeMeta.color}>
              {typeMeta.label}
            </Badge>
          </div>
          <SheetDescription className="text-xs text-muted-foreground">
            {t("drawer.subtitle")}
          </SheetDescription>

          {/* Segmented metric toggle */}
          <div className="inline-flex flex-wrap items-center gap-1.5 pt-2">
            {METRIC_TABS.map((tab) => {
              const active = activeMetric === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveMetric(tab.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors border ${
                    active
                      ? "bg-primary text-primary-foreground border-primary shadow-sm"
                      : "bg-card text-muted-foreground border-border hover:text-default-900"
                  }`}
                >
                  {tabLabel(tab.key)}
                </button>
              );
            })}
          </div>
        </SheetHeader>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-64 gap-3 text-muted-foreground">
              <CircularProgress loading size="md" />
              <p className="text-xs">{t("common.loading")}</p>
            </div>
          ) : error ? (
            <div className="p-4 rounded-xl bg-destructive/10 text-destructive text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : timeline.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground text-sm border border-dashed border-border rounded-xl">
              {t("drawer.empty")}
            </div>
          ) : (
            <>
              {/* Chart */}
              <div className="p-4 rounded-xl border border-border bg-card">
                <h4 className="text-sm font-bold text-default-900 mb-3">
                  {t("drawer.chartTitle", { metric: tabLabel(currentTab.key) })}
                </h4>
                <div className="h-64 w-full">
                  <Chart
                    options={chartOptions}
                    series={chartSeries}
                    type="area"
                    height="100%"
                  />
                </div>
              </div>

              {/* Breakdown Table (only shows relevant non-zero columns — zero horizontal clutter) */}
              {(() => {
                const hasAny = (field) =>
                  timeline.some((r) => Number(r[field] ?? 0) > 0);
                const hasNotes = timeline.some(
                  (r) =>
                    (Array.isArray(r.notes) && r.notes.length > 0) ||
                    (typeof r.notes === "string" && r.notes.trim() !== "")
                );

                const cols = [
                  {
                    key: "courses_profit_egp",
                    label: t("drawer.col.coursesEgp"),
                    show: hasAny("courses_profit_egp"),
                    render: (row) =>
                      formatCurrency(row.courses_profit_egp, "egp", locale),
                  },
                  {
                    key: "books_profit_egp",
                    label: t("drawer.col.booksEgp"),
                    show: hasAny("books_profit_egp"),
                    render: (row) =>
                      formatCurrency(row.books_profit_egp, "egp", locale),
                  },
                  {
                    key: "teaching_profit_egp",
                    label: t("drawer.col.teachingEgp"),
                    show: hasAny("teaching_profit_egp"),
                    render: (row) =>
                      formatCurrency(row.teaching_profit_egp, "egp", locale),
                  },
                  {
                    key: "supervisor_profit_egp",
                    label: t("drawer.col.supervisorEgp"),
                    show: hasAny("supervisor_profit_egp"),
                    render: (row) =>
                      formatCurrency(row.supervisor_profit_egp, "egp", locale),
                  },
                  {
                    key: "total_egp",
                    label: t("drawer.col.totalEgp"),
                    show: hasAny("total_egp"),
                    className: "font-bold text-sky-700 dark:text-sky-400",
                    render: (row) =>
                      formatCurrency(row.total_egp, "egp", locale),
                  },
                  {
                    key: "courses_profit_kwd",
                    label: t("drawer.col.coursesKwd"),
                    show: hasAny("courses_profit_kwd"),
                    render: (row) =>
                      formatCurrency(row.courses_profit_kwd, "kwd", locale),
                  },
                  {
                    key: "books_profit_kwd",
                    label: t("drawer.col.booksKwd"),
                    show: hasAny("books_profit_kwd"),
                    render: (row) =>
                      formatCurrency(row.books_profit_kwd, "kwd", locale),
                  },
                  {
                    key: "total_kwd",
                    label: t("drawer.col.totalKwd"),
                    show: hasAny("total_kwd"),
                    className:
                      "font-bold text-emerald-700 dark:text-emerald-400",
                    render: (row) =>
                      formatCurrency(row.total_kwd, "kwd", locale),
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
                    label: isAr ? "عدد الحجوزات" : "Bookings",
                    show: hasAny("bookings_count"),
                    className: "font-bold text-default-700",
                    render: (row) => formatNumber(row.bookings_count, 0),
                  },
                  {
                    key: "notes",
                    label: t("drawer.col.notes"),
                    show: hasNotes,
                    className: "text-muted-foreground min-w-[140px]",
                    render: (row) =>
                      Array.isArray(row.notes)
                        ? row.notes.join(" | ") || "—"
                        : row.notes || "—",
                  },
                ].filter((c) => c.show);

                if (cols.length === 0) {
                  cols.push({
                    key: "total_egp",
                    label: t("drawer.col.totalEgp"),
                    show: true,
                    render: (row) =>
                      formatCurrency(row.total_egp, "egp", locale),
                  });
                }

                return (
                  <div className="rounded-xl border border-border bg-card overflow-hidden">
                    <div className="px-4 py-3 border-b border-border">
                      <h4 className="text-sm font-bold text-default-900">
                        {t("drawer.breakdownTitle")}
                      </h4>
                    </div>
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="whitespace-nowrap">
                              {t("drawer.col.period")}
                            </TableHead>
                            {cols.map((col) => (
                              <TableHead
                                key={col.key}
                                className="whitespace-nowrap"
                              >
                                {col.label}
                              </TableHead>
                            ))}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {timeline.map((row) => (
                            <TableRow key={row.period_key}>
                              <TableCell className="whitespace-nowrap font-medium text-xs">
                                {row.period_label || row.period_key}
                              </TableCell>
                              {cols.map((col) => (
                                <TableCell
                                  key={col.key}
                                  className={`whitespace-nowrap text-xs tabular-nums ${col.className || ""}`}
                                >
                                  {col.render(row)}
                                </TableCell>
                              ))}
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                );
              })()}
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
