"use client";

import React from "react";
import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import { useLocale, useTranslations } from "next-intl";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

export const StagesGroupedBarChart = ({ chartData }) => {
  const t = useTranslations("SmartAnalytics");
  const locale = useLocale();
  const isAr = locale === "ar";
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const options = {
    chart: {
      type: "bar",
      fontFamily: "inherit",
      toolbar: { show: false },
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "55%",
        borderRadius: 6,
      },
    },
    dataLabels: { enabled: false },
    stroke: {
      show: true,
      width: 2,
      colors: ["transparent"],
    },
    colors: ["#0284c7", "#f59e0b", "#10b981"],
    xaxis: {
      categories: chartData?.months || [],
      labels: {
        style: {
          colors: isDark ? "#94a3b8" : "#64748b",
          fontSize: "12px",
        },
      },
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: {
      opposite: isAr,
      title: {
        text: t("online.totalHoursMonth"),
        style: {
          color: isDark ? "#94a3b8" : "#64748b",
          fontWeight: 500,
        },
      },
      labels: {
        padding: 10,
        style: {
          colors: isDark ? "#94a3b8" : "#64748b",
        },
      },
    },
    grid: {
      borderColor: isDark ? "#334155" : "#e2e8f0",
      strokeDashArray: 4,
    },
    legend: {
      position: "top",
      horizontalAlign: "right",
      labels: {
        colors: isDark ? "#cbd5e1" : "#475569",
      },
    },
    tooltip: {
      theme: isDark ? "dark" : "light",
      y: {
        formatter: (val) => `${val} ${t("common.hour")}`,
      },
    },
  };

  return (
    <Card className="shadow-sm mb-6">
      <CardHeader className="border-b border-border pb-4">
        <CardTitle className="text-base font-bold text-default-900">
          {t("online.monthlyComparisonTitle")}
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="h-80 w-full">
          <Chart options={options} series={chartData?.series || []} type="bar" height="100%" />
        </div>
      </CardContent>
    </Card>
  );
};
