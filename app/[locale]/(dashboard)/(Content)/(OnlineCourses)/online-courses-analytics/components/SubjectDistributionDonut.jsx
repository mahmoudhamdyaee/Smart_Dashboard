"use client";

import React from "react";
import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

export const SubjectDistributionDonut = ({ subjects = [] }) => {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const labels = subjects.map((s) => s.course_name);
  const series = subjects.map((s) => s.hours);

  const options = {
    chart: {
      type: "donut",
      fontFamily: "inherit",
    },
    labels: labels.length ? labels : ["لا توجد بيانات"],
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
    },
    stroke: {
      colors: [isDark ? "#1e293b" : "#ffffff"],
    },
    plotOptions: {
      pie: {
        donut: {
          size: "65%",
          labels: {
            show: true,
            total: {
              show: true,
              label: "إجمالي الساعات",
              color: isDark ? "#94a3b8" : "#64748b",
              formatter: () => `${series.reduce((a, b) => a + b, 0)} س`,
            },
            value: {
              color: isDark ? "#f8fafc" : "#0f172a",
              fontWeight: 700,
            },
          },
        },
      },
    },
    tooltip: {
      theme: isDark ? "dark" : "light",
      y: {
        formatter: (val) => `${val} ساعة`,
      },
    },
  };

  return (
    <Card className="shadow-sm mb-6 h-full flex flex-col">
      <CardHeader className="border-b border-border pb-4">
        <CardTitle className="text-base font-bold text-default-900">
          توزيع الساعات حسب المادة
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-6 flex-1 flex items-center justify-center">
        <div className="w-full h-80">
          <Chart options={options} series={series.length ? series : [1]} type="donut" height="100%" />
        </div>
      </CardContent>
    </Card>
  );
};

