"use client";

import React from "react";
import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { formatDonutCenterLabel } from "@/lib/appex-chart-options";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

export const SubjectDistributionDonut = ({ subjects = [], totalHours = 0 }) => {
  const t = useTranslations("SmartAnalytics");
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const labels = subjects.map((s) => s.course_name);
  const series = subjects.map((s) => Number(s.hours) || 0);

  const options = {
    chart: {
      type: "donut",
      fontFamily: "inherit",
    },
    labels: labels.length ? labels : [t("common.noData")],
    colors: ["#0284c7", "#0ea5e9", "#f59e0b", "#10b981", "#8b5cf6", "#ec4899", "#64748b"],
    dataLabels: {
      enabled: true,
      formatter: (val) => `${Math.round(val)}%`,
    },
    legend: {
      position: "bottom",
      labels: {
        colors: isDark ? "#cbd5e1" : "#475569",
      },
      itemMargin: {
        horizontal: 8,
        vertical: 4,
      },
    },
    stroke: {
      colors: [isDark ? "#1e293b" : "#ffffff"],
    },
    plotOptions: {
      pie: {
        donut: {
          size: "74%",
          labels: {
            show: true,
            name: {
              show: true,
              fontSize: "13px",
              fontWeight: 600,
              color: isDark ? "#cbd5e1" : "#475569",
              offsetY: -10,
              formatter: (val, isTotal, w) => formatDonutCenterLabel(val, isTotal, w, 16),
            },
            total: {
              show: true,
              label: t("online.totalHoursMonth"),
              color: isDark ? "#94a3b8" : "#64748b",
              fontSize: "13px",
              fontWeight: 600,
              formatter: () => `${totalHours || series.reduce((a, b) => a + b, 0)} ${t("common.hour")}`,
            },
            value: {
              color: isDark ? "#f8fafc" : "#0f172a",
              fontWeight: 700,
              fontSize: "18px",
              offsetY: 10,
            },
          },
        },
      },
    },
    tooltip: {
      theme: isDark ? "dark" : "light",
      custom: function ({ seriesIndex }) {
        const item = subjects[seriesIndex];
        if (!item) return "";
        return `
          <div class="p-3 text-xs font-sans space-y-1">
            <div class="font-bold text-default-900">${item.course_name}</div>
            <div>${item.hours} ${t("common.hour")} (${item.percentage}%)</div>
            <div>${item.sessions_count || 0} ${t("common.session")}</div>
            <div>${item.active_teachers_count || 0} ${t("common.teacher")}</div>
          </div>
        `;
      },
    },
  };

  return (
    <Card className="shadow-sm mb-6 h-full flex flex-col">
      <CardHeader className="border-b border-border pb-4">
        <CardTitle className="text-base font-bold text-default-900">
          {t("online.subjectDistributionTitle")}
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-6 flex-1 flex flex-col items-center justify-center">
        <div className="w-full h-80">
          <Chart
            options={options}
            series={series.length ? series : [1]}
            type="donut"
            height="100%"
          />
        </div>
      </CardContent>
    </Card>
  );
};
