"use client";

import React from "react";
import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDonutCenterLabel } from "@/lib/appex-chart-options";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Video,
  MonitorPlay,
  Building,
  Home,
} from "lucide-react";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

export const OmnichannelRevenueHub = ({ revenueHub = {} }) => {
  const t = useTranslations("SmartAnalytics");
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const totalRevenue = Number(revenueHub.total_platform_revenue_kwd || 0);
  const prevRevenue = Number(revenueHub.previous_period_revenue_kwd || 0);
  const growth = revenueHub.growth_percentage ?? 0;
  const isGrowthPositive = Number(growth) >= 0;

  const streams = revenueHub.streams || {};
  const streamsChart = revenueHub.streams_chart || [];

  const chartLabels = streamsChart.map((s) => s.name);
  const chartSeries = streamsChart.map((s) => Number(s.revenue_kwd) || 0);

  const donutOptions = {
    chart: {
      type: "donut",
      fontFamily: "inherit",
    },
    labels: chartLabels.length ? chartLabels : [t("common.noData")],
    colors: ["#0284c7", "#10b981", "#f59e0b", "#8b5cf6"],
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
        horizontal: 6,
        vertical: 3,
      },
    },
    stroke: {
      colors: [isDark ? "#1e293b" : "#ffffff"],
    },
    plotOptions: {
      pie: {
        donut: {
          size: "70%",
          labels: {
            show: true,
            name: {
              show: true,
              formatter: (val, isTotal, w) => formatDonutCenterLabel(val, isTotal, w),
            },
            total: {
              show: true,
              label: t("dashboard.totalPlatformRevenue"),
              color: isDark ? "#94a3b8" : "#64748b",
              formatter: () => `${totalRevenue.toLocaleString()} ${t("common.kwd")}`,
            },
            value: {
              color: isDark ? "#f8fafc" : "#0f172a",
              fontWeight: 700,
              fontSize: "18px",
            },
          },
        },
      },
    },
    tooltip: {
      theme: isDark ? "dark" : "light",
      y: {
        formatter: (val) =>
          `${Number(val).toLocaleString()} ${t("common.kwd")}`,
      },
    },
  };

  return (
    <Card className="shadow-sm mb-6 overflow-hidden">
      <CardHeader className="border-b border-border pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <CardTitle className="text-base font-bold text-default-900">
              {t("dashboard.revenueHubTitle")}
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">
              {t("dashboard.revenueHubSub")}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <span className="text-xs text-muted-foreground block">
                {t("dashboard.totalPlatformRevenue")}
              </span>
              <span className="text-xl font-bold text-default-900">
                {totalRevenue.toLocaleString()} {t("common.kwd")}
              </span>
            </div>

            <Badge
              variant="soft"
              color={isGrowthPositive ? "success" : "destructive"}
              className="flex items-center gap-1 font-bold text-xs px-2.5 py-1"
            >
              {isGrowthPositive ? (
                <TrendingUp className="w-3.5 h-3.5" />
              ) : (
                <TrendingDown className="w-3.5 h-3.5" />
              )}
              <span>{growth > 0 ? `+${growth}%` : `${growth}%`}</span>
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Donut Chart */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center p-2 border border-border/60 rounded-xl bg-card/40">
            <div className="w-full h-72">
              <Chart
                options={donutOptions}
                series={
                  chartSeries.length && chartSeries.some((v) => v > 0)
                    ? chartSeries
                    : [1]
                }
                type="donut"
                height="100%"
              />
            </div>
            <div className="text-xs text-muted-foreground text-center mt-2">
              {t("dashboard.comparedToPrevPeriod")}{" "}
              <b>
                {prevRevenue.toLocaleString()} {t("common.kwd")}
              </b>
            </div>
          </div>

          {/* 4 Streams Grid */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* 1. الكورسات المسجلة */}
            <div className="p-4 rounded-xl border border-primary/20 bg-primary/5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-primary flex items-center gap-1.5">
                  <MonitorPlay className="w-4 h-4" />
                  {t("dashboard.recordedCourses")}
                </span>
                <Badge variant="outline" className="text-[11px] font-semibold">
                  {streams.recorded?.percentage ?? 0}%
                </Badge>
              </div>
              <div className="text-xl font-bold text-default-900">
                {Number(streams.recorded?.revenue_kwd || 0).toLocaleString()}{" "}
                <span className="text-xs font-normal text-muted-foreground">
                  {t("common.kwd")}
                </span>
              </div>
              <div className="text-xs text-muted-foreground pt-1 border-t border-primary/10 flex justify-between">
                <span>
                  {streams.recorded?.subscriptions_count || 0}{" "}
                  {t("common.subscriptions")}
                </span>
                <span>
                  {streams.recorded?.students_count || 0} {t("common.students")}
                </span>
              </div>
            </div>

            {/* 2. الحصص الأونلاين */}
            <div className="p-4 rounded-xl border border-success/20 bg-success/5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-success flex items-center gap-1.5">
                  <Video className="w-4 h-4" />
                  {t("dashboard.onlineSessions")}
                </span>
                <Badge variant="outline" className="text-[11px] font-semibold">
                  {streams.online?.percentage ?? 0}%
                </Badge>
              </div>
              <div className="text-xl font-bold text-default-900">
                {Number(streams.online?.revenue_kwd || 0).toLocaleString()}{" "}
                <span className="text-xs font-normal text-muted-foreground">
                  {t("common.kwd")}
                </span>
              </div>
              <div className="text-[11px] text-muted-foreground pt-1 border-t border-success/10 space-y-0.5">
                <div className="flex justify-between">
                  <span>
                    {streams.online?.sessions_count || 0} {t("common.sessions")}
                  </span>
                  <span>
                    {t("dashboard.platformCommission")}{" "}
                    {Number(
                      streams.online?.platform_commission_8 || 0,
                    ).toLocaleString()}{" "}
                    {t("common.kwd")}
                  </span>
                </div>
              </div>
            </div>

            {/* 3. الكورسات الحضورية بالفروع */}
            <div className="p-4 rounded-xl border border-amber-500/20 bg-amber-500/5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-600 flex items-center gap-1.5">
                  <Building className="w-4 h-4" />
                  {t("dashboard.branchCourses")}
                </span>
                <Badge variant="outline" className="text-[11px] font-semibold">
                  {streams.branch?.percentage ?? 0}%
                </Badge>
              </div>
              <div className="text-xl font-bold text-default-900">
                {Number(streams.branch?.revenue_kwd || 0).toLocaleString()}{" "}
                <span className="text-xs font-normal text-muted-foreground">
                  {t("common.kwd")}
                </span>
              </div>
              <div className="text-xs text-muted-foreground pt-1 border-t border-amber-500/10 flex justify-between">
                <span>
                  {streams.branch?.subscriptions_count || 0}{" "}
                  {t("common.subscriptions")}
                </span>
                <span>
                  {streams.branch?.students_count || 0}{" "}
                  {t("dashboard.studentsInBranch")}
                </span>
              </div>
            </div>

            {/* 4. التدريس المنزلي والدروس الخاصة */}
            <div className="p-4 rounded-xl border border-purple-500/20 bg-purple-500/5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-purple-600 flex items-center gap-1.5">
                  <Home className="w-4 h-4" />
                  {t("dashboard.homeTutoring")}
                </span>
                <Badge variant="outline" className="text-[11px] font-semibold">
                  {streams.home_tutoring?.percentage ?? 0}%
                </Badge>
              </div>
              <div className="text-xl font-bold text-default-900">
                {Number(
                  streams.home_tutoring?.revenue_kwd || 0,
                ).toLocaleString()}{" "}
                <span className="text-xs font-normal text-muted-foreground">
                  {t("common.kwd")}
                </span>
              </div>
              <div className="text-[11px] text-muted-foreground pt-1 border-t border-purple-500/10 flex justify-between">
                <span>
                  {streams.home_tutoring?.orders_count || 0}{" "}
                  {t("common.orders")}
                </span>
                <span>
                  {t("dashboard.platformShare")}{" "}
                  {Number(
                    streams.home_tutoring?.platform_share_kwd || 0,
                  ).toLocaleString()}{" "}
                  {t("common.kwd")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
