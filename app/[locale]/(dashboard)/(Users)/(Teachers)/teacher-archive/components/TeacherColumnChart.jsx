"use client";

import React, { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import { useLocale, useTranslations } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CircularProgress } from "@/components/ui/progress";
import { BarChart3 } from "lucide-react";
import { formatNumber } from "../utils";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

const METRIC_TABS = [
  { key: "kwd", field: "total_kwd", decimals: 3 },
  { key: "egp", field: "total_egp", decimals: 2 },
  { key: "hours", field: "hours_count", decimals: 1 },
  { key: "books", field: "books_sold_qty", decimals: 0 },
  { key: "bookings", field: "bookings_count", decimals: 0 },
];

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function createEmptyBucket() {
  return {
    total_kwd: 0,
    courses_profit_kwd: 0,
    books_profit_kwd: 0,
    total_egp: 0,
    courses_profit_egp: 0,
    books_profit_egp: 0,
    teaching_profit_egp: 0,
    supervisor_profit_egp: 0,
    hours_count: 0,
    books_sold_qty: 0,
    bookings_count: 0,
  };
}

function addRowToBucket(bucket, row) {
  if (!row) return bucket;
  Object.keys(bucket).forEach((key) => {
    bucket[key] += Number(row[key] ?? 0);
  });
  return bucket;
}

function resolveYearAndTerm(row) {
  let year = row?.academic_year || "";
  let term = Number(row?.term_id ?? 0);
  if ((!year || !term) && typeof row?.period_key === "string") {
    const [parsedYear, parsedTerm] = row.period_key.split(":");
    if (!year && parsedYear) year = parsedYear;
    if (!term && parsedTerm) term = Number(parsedTerm);
  }
  return { year, term };
}

function compareAcademicYears(a, b) {
  const numA = parseInt(String(a).split("/")[0], 10);
  const numB = parseInt(String(b).split("/")[0], 10);
  if (!Number.isNaN(numA) && !Number.isNaN(numB) && numA !== numB) {
    return numA - numB;
  }
  return String(a).localeCompare(String(b));
}

export default function TeacherColumnChart({
  timeline = [],
  totals = null,
  subjectLabel = "",
  academicYear = "",
  loading = false,
}) {
  const t = useTranslations("TeacherArchive");
  const locale = useLocale();
  const isAr = locale === "ar";
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const [activeMetric, setActiveMetric] = useState("kwd");

  const yearBuckets = useMemo(() => {
    const map = new Map();
    (Array.isArray(timeline) ? timeline : []).forEach((row) => {
      const { year, term } = resolveYearAndTerm(row);
      if (!year) return;
      if (academicYear && year !== academicYear) return;
      if (!map.has(year)) {
        map.set(year, {
          year,
          term1: createEmptyBucket(),
          term2: createEmptyBucket(),
        });
      }
      const entry = map.get(year);
      if (term === 1) {
        addRowToBucket(entry.term1, row);
      } else if (term === 2) {
        addRowToBucket(entry.term2, row);
      }
    });

    return Array.from(map.values()).sort((a, b) =>
      compareAcademicYears(a.year, b.year)
    );
  }, [timeline, academicYear]);

  // Compute totals directly from the visible buckets (or fall back to API totals)
  const effectiveTotals = useMemo(() => {
    if (yearBuckets.length > 0) {
      return yearBuckets.reduce(
        (acc, entry) => {
          acc.total_kwd += entry.term1.total_kwd + entry.term2.total_kwd;
          acc.total_egp += entry.term1.total_egp + entry.term2.total_egp;
          acc.hours_count += entry.term1.hours_count + entry.term2.hours_count;
          acc.books_sold_qty +=
            entry.term1.books_sold_qty + entry.term2.books_sold_qty;
          acc.bookings_count +=
            entry.term1.bookings_count + entry.term2.bookings_count;
          return acc;
        },
        {
          total_kwd: 0,
          total_egp: 0,
          hours_count: 0,
          books_sold_qty: 0,
          bookings_count: 0,
        }
      );
    }
    return totals || null;
  }, [yearBuckets, totals]);

  // Auto-select first non-zero metric tab: kwd -> egp -> hours -> books -> bookings
  useEffect(() => {
    if (!effectiveTotals) return;
    const firstWithData = METRIC_TABS.find(
      (tab) => Number(effectiveTotals[tab.field] ?? 0) > 0
    );
    setActiveMetric(firstWithData ? firstWithData.key : "kwd");
  }, [
    timeline,
    academicYear,
    effectiveTotals?.total_kwd,
    effectiveTotals?.total_egp,
    effectiveTotals?.hours_count,
    effectiveTotals?.books_sold_qty,
    effectiveTotals?.bookings_count,
  ]);

  const currentTab =
    METRIC_TABS.find((tab) => tab.key === activeMetric) || METRIC_TABS[0];

  const getUnitLabel = (key) => {
    if (key === "kwd") return isAr ? "د.ك" : "KWD";
    if (key === "egp") return isAr ? "ج.م" : "EGP";
    if (key === "hours") return t("units.hour");
    if (key === "books") return t("units.book");
    return t("units.booking");
  };

  const unitLabel = getUnitLabel(currentTab.key);

  const term1Data = useMemo(
    () => yearBuckets.map((b) => Number(b.term1[currentTab.field] ?? 0)),
    [yearBuckets, currentTab.field]
  );

  const term2Data = useMemo(
    () => yearBuckets.map((b) => Number(b.term2[currentTab.field] ?? 0)),
    [yearBuckets, currentTab.field]
  );

  const hasAnyValue = useMemo(
    () =>
      term1Data.some((v) => v > 0) || term2Data.some((v) => v > 0),
    [term1Data, term2Data]
  );

  const chartSeries = useMemo(
    () => [
      {
        name: t("chart.term1"),
        data: term1Data,
      },
      {
        name: t("chart.term2"),
        data: term2Data,
      },
    ],
    [term1Data, term2Data, t]
  );

  const chartOptions = useMemo(() => {
    const buildSubBreakdownHtml = (bucket) => {
      const parts = [];
      if (currentTab.key === "kwd") {
        if (bucket.courses_profit_kwd > 0) {
          parts.push(
            `${escapeHtml(t("chart.courses"))}: ${formatNumber(bucket.courses_profit_kwd, 3)}`
          );
        }
        if (bucket.books_profit_kwd > 0) {
          parts.push(
            `${escapeHtml(t("chart.books"))}: ${formatNumber(bucket.books_profit_kwd, 3)}`
          );
        }
      } else if (currentTab.key === "egp") {
        if (bucket.teaching_profit_egp > 0) {
          parts.push(
            `${escapeHtml(t("chart.teaching"))}: ${formatNumber(bucket.teaching_profit_egp, 2)}`
          );
        }
        if (bucket.supervisor_profit_egp > 0) {
          parts.push(
            `${escapeHtml(t("chart.supervisor"))}: ${formatNumber(bucket.supervisor_profit_egp, 2)}`
          );
        }
        if (bucket.courses_profit_egp > 0) {
          parts.push(
            `${escapeHtml(t("chart.courses"))}: ${formatNumber(bucket.courses_profit_egp, 2)}`
          );
        }
        if (bucket.books_profit_egp > 0) {
          parts.push(
            `${escapeHtml(t("chart.books"))}: ${formatNumber(bucket.books_profit_egp, 2)}`
          );
        }
      }

      if (parts.length === 0) return "";
      const subColor = isDark ? "#94a3b8" : "#64748b";
      return `<div style="font-size:11px;color:${subColor};margin-top:2px;">${parts.join(" · ")}</div>`;
    };

    return {
      chart: {
        type: "bar",
        fontFamily: "inherit",
        toolbar: { show: false },
        animations: { enabled: true, speed: 350 },
      },
      colors: ["#0284c7", "#10b981"],
      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: yearBuckets.length <= 2 ? "22%" : "42%",
          borderRadius: 6,
          borderRadiusApplication: "end",
          dataLabels: {
            position: "top",
          },
        },
      },
      dataLabels: {
        enabled: true,
        offsetY: -20,
        style: {
          fontSize: "11px",
          fontWeight: 600,
          colors: [isDark ? "#cbd5e1" : "#334155"],
          fontFamily: "inherit",
        },
        formatter: (val) =>
          Number(val ?? 0) > 0
            ? `${formatNumber(val, currentTab.decimals)}`
            : "",
      },
      stroke: {
        show: true,
        width: 4,
        colors: ["transparent"],
      },
      legend: {
        position: "top",
        horizontalAlign: "center",
        fontFamily: "inherit",
        fontSize: "13px",
        labels: {
          colors: isDark ? "#e2e8f0" : "#334155",
        },
        markers: {
          width: 10,
          height: 10,
          radius: 3,
          offsetX: -6,
        },
        itemMargin: {
          horizontal: 16,
          vertical: 6,
        },
      },
      xaxis: {
        categories: yearBuckets.map((b) => b.year),
        labels: {
          style: {
            colors: isDark ? "#cbd5e1" : "#334155",
            fontSize: "12px",
            fontWeight: 600,
            fontFamily: "inherit",
          },
        },
        axisBorder: {
          color: isDark ? "#334155" : "#e2e8f0",
        },
        axisTicks: { show: false },
      },
      yaxis: {
        opposite: isAr,
        labels: {
          style: {
            colors: isDark ? "#94a3b8" : "#64748b",
            fontSize: "11px",
            fontFamily: "inherit",
          },
          formatter: (val) =>
            `${formatNumber(val, currentTab.decimals)} ${unitLabel}`,
        },
      },
      grid: {
        borderColor: isDark ? "#334155" : "#e2e8f0",
        strokeDashArray: 4,
        padding: {
          top: 20,
        },
      },
      tooltip: {
        shared: true,
        intersect: false,
        custom: ({ dataPointIndex }) => {
          const entry = yearBuckets[dataPointIndex];
          if (!entry) return "";

          const v1 = Number(entry.term1[currentTab.field] ?? 0);
          const v2 = Number(entry.term2[currentTab.field] ?? 0);
          const yearTotal = v1 + v2;

          let changeHtml = "—";
          if (dataPointIndex > 0) {
            const prev = yearBuckets[dataPointIndex - 1];
            const prevTotal =
              Number(prev.term1[currentTab.field] ?? 0) +
              Number(prev.term2[currentTab.field] ?? 0);
            if (prevTotal > 0) {
              const pct = ((yearTotal - prevTotal) / prevTotal) * 100;
              if (pct > 0) {
                changeHtml = `<span dir="ltr" style="color:#10b981;font-weight:700;">▲ +${formatNumber(pct, 1)}%</span>`;
              } else if (pct < 0) {
                changeHtml = `<span dir="ltr" style="color:#f43f5e;font-weight:700;">▼ ${formatNumber(pct, 1)}%</span>`;
              } else {
                changeHtml = `<span dir="ltr" style="color:${isDark ? "#94a3b8" : "#64748b"};font-weight:600;">0%</span>`;
              }
            }
          }

          const bg = isDark ? "#0f172a" : "#ffffff";
          const border = isDark ? "#334155" : "#e2e8f0";
          const textPrimary = isDark ? "#f8fafc" : "#0f172a";
          const textMuted = isDark ? "#94a3b8" : "#64748b";
          const divider = isDark ? "#1e293b" : "#f1f5f9";
          const dir = isAr ? "rtl" : "ltr";

          const sub1 = buildSubBreakdownHtml(entry.term1);
          const sub2 = buildSubBreakdownHtml(entry.term2);

          return `
            <div dir="${dir}" style="background:${bg};border:1px solid ${border};border-radius:10px;padding:12px 14px;min-width:230px;box-shadow:0 10px 25px -5px rgba(15,23,42,0.18);font-family:inherit;color:${textPrimary};text-align:${isAr ? "right" : "left"};">
              <div style="font-size:13px;font-weight:700;padding-bottom:8px;margin-bottom:8px;border-bottom:1px solid ${divider};">
                ${escapeHtml(entry.year)}
              </div>

              <div style="margin-bottom:8px;">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;font-size:12px;">
                  <span style="display:inline-flex;align-items:center;gap:6px;color:${textMuted};">
                    <span style="width:8px;height:8px;border-radius:999px;background:#0284c7;display:inline-block;"></span>
                    ${escapeHtml(t("chart.term1"))}
                  </span>
                  <span style="font-weight:700;font-variant-numeric:tabular-nums;">
                    ${formatNumber(v1, currentTab.decimals)} ${escapeHtml(unitLabel)}
                  </span>
                </div>
                ${sub1}
              </div>

              <div style="margin-bottom:8px;">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;font-size:12px;">
                  <span style="display:inline-flex;align-items:center;gap:6px;color:${textMuted};">
                    <span style="width:8px;height:8px;border-radius:999px;background:#10b981;display:inline-block;"></span>
                    ${escapeHtml(t("chart.term2"))}
                  </span>
                  <span style="font-weight:700;font-variant-numeric:tabular-nums;">
                    ${formatNumber(v2, currentTab.decimals)} ${escapeHtml(unitLabel)}
                  </span>
                </div>
                ${sub2}
              </div>

              <div style="padding-top:8px;border-top:1px solid ${divider};display:flex;align-items:center;justify-content:space-between;gap:14px;font-size:12px;">
                <span style="font-weight:600;color:${textMuted};">${escapeHtml(t("chart.yearTotal"))}</span>
                <span style="font-weight:800;font-variant-numeric:tabular-nums;">
                  ${formatNumber(yearTotal, currentTab.decimals)} ${escapeHtml(unitLabel)}
                </span>
              </div>

              <div style="margin-top:6px;display:flex;align-items:center;justify-content:space-between;gap:14px;font-size:11px;">
                <span style="color:${textMuted};">${escapeHtml(t("chart.vsPrevYear"))}</span>
                <span>${changeHtml}</span>
              </div>
            </div>
          `;
        },
      },
    };
  }, [yearBuckets, currentTab, unitLabel, isAr, isDark, t]);

  const headerSubject = subjectLabel || t("chart.allTeachers");

  return (
    <Card className="shadow-sm border-border overflow-hidden">
      <CardHeader className="border-b border-border py-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0">
              <BarChart3 className="w-4 h-4" />
            </div>
            <CardTitle className="text-base font-bold text-default-900 truncate">
              {t("chart.title", { subject: headerSubject })}
            </CardTitle>
          </div>

          {/* Segmented metric tabs */}
          <div className="inline-flex flex-wrap items-center gap-1.5">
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
                  {t(`chart.tabs.${tab.key}`)}
                </button>
              );
            })}
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-5">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-80 gap-3 text-muted-foreground">
            <CircularProgress loading size="md" />
            <p className="text-xs">{t("common.loading")}</p>
          </div>
        ) : yearBuckets.length === 0 || !hasAnyValue ? (
          <div className="h-72 flex flex-col items-center justify-center text-center px-6 border border-dashed border-border rounded-xl text-muted-foreground gap-2">
            <BarChart3 className="w-8 h-8 opacity-30" />
            <p className="text-sm font-medium">{t("chart.empty")}</p>
          </div>
        ) : (
          <div dir="ltr" className="h-80 w-full">
            <Chart
              options={chartOptions}
              series={chartSeries}
              type="bar"
              height="100%"
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
