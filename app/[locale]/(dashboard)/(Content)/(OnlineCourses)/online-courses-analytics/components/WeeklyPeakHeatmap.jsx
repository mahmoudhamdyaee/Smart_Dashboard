"use client";

import React from "react";
import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

export const WeeklyPeakHeatmap = ({ heatmapData }) => {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const series = heatmapData?.series || [];

  const options = {
    chart: {
      type: "heatmap",
      fontFamily: "inherit",
      toolbar: { show: false },
    },
    plotOptions: {
      heatmap: {
        shadeIntensity: 0.5,
        radius: 4,
        useWarmShades: false,
        colorScale: {
          ranges: [
            { from: 0, to: 5, name: "منخفض (0-5)", color: isDark ? "#1e293b" : "#f1f5f9" },
            { from: 6, to: 10, name: "متوسط (6-10)", color: "#7dd3fc" },
            { from: 11, to: 18, name: "مرتفع (11-18)", color: "#0284c7" },
            { from: 19, to: 50, name: "ذروة (19+)", color: "#0369a1" },
          ],
        },
      },
    },
    dataLabels: { enabled: false },
    stroke: {
      colors: [isDark ? "#0f172a" : "#ffffff"],
      width: 1,
    },
    xaxis: {
      categories: heatmapData?.hours || ["2:00 م", "3:00 م", "4:00 م", "5:00 م", "6:00 م", "7:00 م", "8:00 م", "9:00 م", "10:00 م", "11:00 م"],
      labels: {
        style: {
          colors: isDark ? "#94a3b8" : "#64748b",
        },
      },
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: {
      labels: {
        style: {
          colors: isDark ? "#94a3b8" : "#64748b",
        },
      },
    },
    tooltip: {
      theme: isDark ? "dark" : "light",
      y: {
        formatter: (val) => `${val} حصة تدريسية`,
      },
    },
  };

  if (!series.length) {
    return (
      <Card className="shadow-sm mb-6">
        <CardHeader className="border-b border-border pb-4">
          <CardTitle className="text-base font-bold text-default-900">
            خريطة أوقات الذروة الأسبوعية للحصص (Weekly Peak Hours Heatmap)
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="h-40 flex items-center justify-center text-muted-foreground text-sm">
            لا توجد بيانات لأوقات الذروة لهذا الشهر
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-sm mb-6">
      <CardHeader className="border-b border-border pb-4">
        <CardTitle className="text-base font-bold text-default-900">
          خريطة أوقات الذروة الأسبوعية للحصص (Weekly Peak Hours Heatmap)
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="h-80 w-full">
          <Chart options={options} series={series} type="heatmap" height="100%" />
        </div>
      </CardContent>
    </Card>
  );
};
