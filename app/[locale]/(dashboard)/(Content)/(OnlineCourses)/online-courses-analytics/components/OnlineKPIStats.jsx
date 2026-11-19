"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Clock, TrendingUp, TrendingDown, BookOpen, GraduationCap, Award } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export const OnlineKPIStats = ({ summary, stages = [] }) => {
  const t = useTranslations("SmartAnalytics");

  const primaryStage = stages?.find((s) => s.stage_id === 1 || s.stage_name?.includes("ابتدائ") || s.stage_name?.toLowerCase().includes("elementary"));
  const middleStage = stages?.find((s) => s.stage_id === 2 || s.stage_name?.includes("متوسط") || s.stage_name?.toLowerCase().includes("middle"));
  const highStage = stages?.find((s) => s.stage_id === 3 || s.stage_name?.includes("ثانوي") || s.stage_name?.toLowerCase().includes("high"));

  const growthPercentage = summary?.growth_percentage ?? 0;
  const isGrowthPositive = Number(growthPercentage) >= 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {/* 1. إجمالي ساعات الشهر */}
      <Card className="border-t-4 border-t-primary shadow-sm hover:shadow-md transition-shadow">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-muted-foreground text-sm font-medium">
              {t("online.totalHoursMonth")}
            </span>
            <div className="p-2.5 bg-primary/10 text-primary rounded-xl">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-default-900">
            {summary?.total_hours ?? 0} <span className="text-sm font-normal text-muted-foreground">{t("common.hour")}</span>
          </div>
          <div
            className={cn(
              "flex items-center gap-1.5 mt-2 text-xs font-semibold",
              isGrowthPositive ? "text-success" : "text-destructive"
            )}
          >
            {isGrowthPositive ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
            <span>
              {isGrowthPositive ? "+" : ""}
              {growthPercentage}% {t("common.growthComparedToPrevious")}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* 2. المرحلة الابتدائية */}
      <Card className="border-t-4 border-t-info shadow-sm hover:shadow-md transition-shadow">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-muted-foreground text-sm font-medium">
              {t("common.elementaryStage")}
            </span>
            <div className="p-2.5 bg-info/10 text-info rounded-xl">
              <BookOpen className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-default-900">
            {primaryStage?.hours ?? 0} <span className="text-sm font-normal text-muted-foreground">{t("common.hour")}</span>
          </div>
          <div className="text-xs text-muted-foreground mt-2">
            {primaryStage?.percentage ?? 0}% ({primaryStage?.sessions_count ?? 0} {t("common.session")})
          </div>
        </CardContent>
      </Card>

      {/* 3. المرحلة المتوسطة */}
      <Card className="border-t-4 border-t-warning shadow-sm hover:shadow-md transition-shadow">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-muted-foreground text-sm font-medium">
              {t("common.middleStage")}
            </span>
            <div className="p-2.5 bg-warning/10 text-warning rounded-xl">
              <GraduationCap className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-default-900">
            {middleStage?.hours ?? 0} <span className="text-sm font-normal text-muted-foreground">{t("common.hour")}</span>
          </div>
          <div className="text-xs text-muted-foreground mt-2">
            {middleStage?.percentage ?? 0}% ({middleStage?.sessions_count ?? 0} {t("common.session")})
          </div>
        </CardContent>
      </Card>

      {/* 4. المرحلة الثانوية */}
      <Card className="border-t-4 border-t-success shadow-sm hover:shadow-md transition-shadow">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-muted-foreground text-sm font-medium">
              {t("common.highStage")}
            </span>
            <div className="p-2.5 bg-success/10 text-success rounded-xl">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-default-900">
            {highStage?.hours ?? 0} <span className="text-sm font-normal text-muted-foreground">{t("common.hour")}</span>
          </div>
          <div className="text-xs text-muted-foreground mt-2">
            {highStage?.percentage ?? 0}% ({highStage?.sessions_count ?? 0} {t("common.session")})
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
