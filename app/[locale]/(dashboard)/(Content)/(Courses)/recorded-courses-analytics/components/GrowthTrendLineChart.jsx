"use client";

import React from "react";
import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { TrendingUp, TrendingDown } from "lucide-react";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

export const GrowthTrendLineChart = ({ chartData, summary, trendData }) => {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const categories = chartData?.categories || trendData?.categories || [];
  const series = chartData?.series || trendData?.series || [];

  const growthRate =
    summary?.overall_growth_percentage !== undefined
      ? `${summary.overall_growth_percentage}%`
      : trendData?.overall_growth || "0%";

  const isNegative =
    summary?.direction === "down" ||
    (Number(summary?.overall_growth_percentage) || 0) < 0;

  const options = {
    chart: {
      type: "area",
      fontFamily: "inherit",
      toolbar: { show: false },
      zoom: { enabled: false },
    },
    dataLabels: { enabled: false },
    stroke: {
      curve: "smooth",
      width: 3,
      colors: [isNegative ? "#ef4444" : "#0284c7"],
    },
    fill: {
      type: "gradient",
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.45,
        opacityTo: 0.05,
        stops: [0, 90, 100],
        colorStops: [
          {
            offset: 0,
            color: isNegative ? "#ef4444" : "#0284c7",
            opacity: 0.4,
          },
          {
            offset: 100,
            color: isNegative ? "#ef4444" : "#0284c7",
            opacity: 0.02,
          },
        ],
      },
    },
    xaxis: {
      categories: categories,
      labels: {
        style: {
          colors: isDark ? "#94a3b8" : "#64748b",
          fontSize: "12px",
          fontFamily: "inherit",
        },
      },
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: {
      labels: {
        style: {
          colors: isDark ? "#94a3b8" : "#64748b",
          fontFamily: "inherit",
        },
        formatter: (val) => Math.round(val),
      },
    },
    grid: {
      borderColor: isDark ? "#334155" : "#e2e8f0",
      strokeDashArray: 4,
    },
    tooltip: {
      theme: isDark ? "dark" : "light",
      y: {
        formatter: (val) => `${Number(val).toLocaleString()} طالب مشترك`,
      },
    },
  };

  if (!series.length) {
    return (
      <Card className="shadow-sm mb-6">
        <CardHeader className="border-b border-border pb-4">
          <CardTitle className="text-base font-bold text-default-900">
            مسار نمو المشتركين والترمات
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="h-40 flex items-center justify-center text-muted-foreground text-sm">
            لا توجد بيانات نمو متاحة لهذه الفترة
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-sm mb-6">
      <CardHeader className="border-b border-border pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <CardTitle className="text-base font-bold text-default-900">
            مسار نمو المشتركين والترمات
          </CardTitle>
          <p className="text-xs text-muted-foreground mt-1">
            تطور أعداد المشتركين في الكورسات المسجلة على مدار الفصول الدراسية
          </p>
        </div>
        <div
          className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
            isNegative
              ? "bg-destructive/10 text-destructive"
              : "bg-success/10 text-success"
          }`}
        >
          {isNegative ? (
            <TrendingDown className="w-4 h-4" />
          ) : (
            <TrendingUp className="w-4 h-4" />
          )}
          <span>معدل نمو {growthRate}</span>
        </div>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="h-80 w-full">
          <Chart options={options} series={series} type="area" height="100%" />
        </div>
      </CardContent>
    </Card>
  );
};
