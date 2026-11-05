"use client";

import React from "react";
import { Clock, TrendingUp, TrendingDown, BookOpen, GraduationCap, Award } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export const OnlineKPIStats = ({ summary, stages }) => {
  const primaryStage = stages?.find((s) => s.stage_id === 1);
  const middleStage = stages?.find((s) => s.stage_id === 2);
  const highStage = stages?.find((s) => s.stage_id === 3);

  const isGrowthPositive = (summary?.growth_percentage ?? 0) >= 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {/* إجمالي الساعات */}
      <Card className="border-t-4 border-t-primary shadow-sm">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-muted-foreground text-sm font-medium">إجمالي ساعات الشهر</span>
            <div className="p-2.5 bg-primary/10 text-primary rounded-xl">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-default-900">
            {summary?.total_hours ?? 0} <span className="text-sm font-normal text-muted-foreground">ساعة</span>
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
              {summary?.growth_percentage ?? 0}% مقارنة بالشهر السابق
            </span>
          </div>
        </CardContent>
      </Card>

      {/* المرحلة الابتدائية */}
      <Card className="border-t-4 border-t-info shadow-sm">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-muted-foreground text-sm font-medium">المرحلة الابتدائية</span>
            <div className="p-2.5 bg-info/10 text-info rounded-xl">
              <BookOpen className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-default-900">
            {primaryStage?.hours ?? 0} <span className="text-sm font-normal text-muted-foreground">ساعة</span>
          </div>
          <div className="text-xs text-muted-foreground mt-2">
            {primaryStage?.percentage ?? 0}% من إجمالي الساعات ({primaryStage?.sessions_count ?? 0} حصة)
          </div>
        </CardContent>
      </Card>

      {/* المرحلة المتوسطة */}
      <Card className="border-t-4 border-t-warning shadow-sm">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-muted-foreground text-sm font-medium">المرحلة المتوسطة</span>
            <div className="p-2.5 bg-warning/10 text-warning rounded-xl">
              <GraduationCap className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-default-900">
            {middleStage?.hours ?? 0} <span className="text-sm font-normal text-muted-foreground">ساعة</span>
          </div>
          <div className="text-xs text-muted-foreground mt-2">
            {middleStage?.percentage ?? 0}% من إجمالي الساعات ({middleStage?.sessions_count ?? 0} حصة)
          </div>
        </CardContent>
      </Card>

      {/* المرحلة الثانوية */}
      <Card className="border-t-4 border-t-success shadow-sm">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-muted-foreground text-sm font-medium">المرحلة الثانوية</span>
            <div className="p-2.5 bg-success/10 text-success rounded-xl">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-default-900">
            {highStage?.hours ?? 0} <span className="text-sm font-normal text-muted-foreground">ساعة</span>
          </div>
          <div className="text-xs text-muted-foreground mt-2">
            {highStage?.percentage ?? 0}% من إجمالي الساعات ({highStage?.sessions_count ?? 0} حصة)
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

