"use client";

import React from "react";
import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import { useLocale, useTranslations } from "next-intl";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

export const GrowthTrendLineChart = ({ chartData, summary }) => {
  const t = useTranslations("SmartAnalytics");
  const locale = useLocale();
  const isAr = locale === "ar";
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const categories = chartData?.categories || [];
  const series = chartData?.series || [];

  const growthDirection = summary?.growth_direction || "stable";
  const growthPercentage = summary?.growth_percentage ?? 0;

  const isUp = growthDirection === "up";
  const isDown = growthDirection === "down";

  const options = {
    chart: {
      type: "area",
      fontFamily: "inherit",
      toolbar: { show: false },
      zoom: { enabled: false },
    },
    colors: ["#0284c7", "#10b981"],
    dataLabels: { enabled: false },
    stroke: {
      curve: "smooth",
      width: [3, 3],
    },
    fill: {
      type: "gradient",
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.45,
        opacityTo: 0.05,
        stops: [0, 95, 100],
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
    yaxis: [
      {
        opposite: isAr,
        title: {
          text: t("recorded.enrolledStudents"),
          style: {
            color: isDark ? "#94a3b8" : "#64748b",
            fontWeight: 500,
          },
        },
        labels: {
          padding: 10,
          style: {
            colors: isDark ? "#94a3b8" : "#64748b",
            fontFamily: "inherit",
          },
          formatter: (val) => Math.round(val),
        },
      },
      {
        opposite: !isAr,
        title: {
          text: t("recorded.revenueSeries"),
          style: {
            color: isDark ? "#94a3b8" : "#64748b",
            fontWeight: 500,
          },
        },
        labels: {
          padding: 10,
          style: {
            colors: isDark ? "#94a3b8" : "#64748b",
            fontFamily: "inherit",
          },
          formatter: (val) => `${Math.round(val)} ${t("common.kwd")}`,
        },
      },
    ],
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
      shared: true,
      intersect: false,
    },
  };

  if (!series.length) {
    return (
      <Card className="shadow-sm mb-6">
        <CardHeader className="border-b border-border pb-4">
          <CardTitle className="text-base font-bold text-default-900">
            {t("recorded.trajectoryTitle")}
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">
            {t("common.noData")}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-sm mb-6">
      <CardHeader className="border-b border-border pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base font-bold text-default-900">
              {t("recorded.trajectoryTitle")}
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-1">
              {t("recorded.trajectorySub")}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">{t("recorded.overallGrowthRate")}</span>
            <Badge
              variant="soft"
              color={isUp ? "success" : isDown ? "destructive" : "secondary"}
              className="flex items-center gap-1 font-semibold text-xs"
            >
              {isUp ? (
                <TrendingUp className="w-3.5 h-3.5" />
              ) : isDown ? (
                <TrendingDown className="w-3.5 h-3.5" />
              ) : (
                <Minus className="w-3.5 h-3.5" />
              )}
              <span>{growthPercentage > 0 ? `+${growthPercentage}%` : `${growthPercentage}%`}</span>
            </Badge>
          </div>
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
