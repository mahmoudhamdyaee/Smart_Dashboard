"use client";

import React from "react";
import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import { useLocale, useTranslations } from "next-intl";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Flame, Clock, CalendarDays, Activity } from "lucide-react";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

export const WeeklyPeakHeatmap = ({ heatmapData }) => {
  const t = useTranslations("SmartAnalytics");
  const locale = useLocale();
  const isAr = locale === "ar";
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const peakDay = heatmapData?.peak_day;
  const peakHour = heatmapData?.peak_hour;
  const totalAnalyzed = heatmapData?.total_sessions_analyzed ?? 0;
  const hoursRange = heatmapData?.hours_range || [];
  const daysMatrix = heatmapData?.days_matrix || [];

  const series = daysMatrix.map((day) => ({
    name: day.day_name_ar || day.day_code,
    data: hoursRange.map((hour, idx) => ({
      x: hour,
      y: day.hourly_density ? day.hourly_density[idx] ?? 0 : 0,
    })),
  }));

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
            { from: 0, to: 0, name: "0", color: isDark ? "#1e293b" : "#f1f5f9" },
            { from: 1, to: 4, name: "1-4", color: "#bae6fd" },
            { from: 5, to: 9, name: "5-9", color: "#38bdf8" },
            { from: 10, to: 15, name: "10-15", color: "#0284c7" },
            { from: 16, to: 100, name: "16+", color: "#0369a1" },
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
      type: "category",
      categories: hoursRange,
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
      labels: {
        padding: 10,
        style: {
          colors: isDark ? "#94a3b8" : "#64748b",
          fontSize: "12px",
          fontFamily: "inherit",
          padding: "10px",
        },
      },
    },
    grid: {
      padding: {
        right: isAr ? 25 : 10,
        left: isAr ? 10 : 15,
      },
    },
    tooltip: {
      theme: isDark ? "dark" : "light",
      y: {
        formatter: (val) => `${val} ${t("common.session")}`,
      },
    },
  };

  return (
    <Card className="shadow-sm mb-6">
      <CardHeader className="border-b border-border pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-primary/10 text-primary rounded-lg">
              <Flame className="w-5 h-5 text-amber-500" />
            </div>
            <div>
              <CardTitle className="text-base font-bold text-default-900">
                {t("online.peakHeatmapTitle")}
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                {t("online.peakHeatmapSub")}
              </p>
            </div>
          </div>

          {/* Peak Summary Chips */}
          <div className="flex flex-wrap items-center gap-2">
            {peakDay && (
              <Badge variant="soft" color="primary" className="text-xs font-semibold gap-1">
                <CalendarDays className="w-3.5 h-3.5" />
                {t("online.peakDay")} <b>{peakDay}</b>
              </Badge>
            )}
            {peakHour && (
              <Badge variant="soft" color="warning" className="text-xs font-semibold gap-1">
                <Clock className="w-3.5 h-3.5" />
                {t("online.peakHour")} <b>{peakHour}</b>
              </Badge>
            )}
            <Badge variant="outline" className="text-xs font-semibold gap-1">
              <Activity className="w-3.5 h-3.5 text-primary" />
              {t("online.analyzedSessionsCount", { count: totalAnalyzed })}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-6">
        {series.length === 0 ? (
          <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">
            {t("common.noData")}
          </div>
        ) : (
          <div className="h-80 w-full">
            <Chart options={options} series={series} type="heatmap" height="100%" />
          </div>
        )}
      </CardContent>
    </Card>
  );
};
