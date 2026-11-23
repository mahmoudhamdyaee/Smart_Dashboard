"use client";

import { useTranslations } from "next-intl";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Activity, ShieldAlert, GraduationCap } from "lucide-react";

export const AcademicHealthRetention = ({ academicHealth = {}, dir }) => {
  const t = useTranslations("SmartAnalytics");

  const completionRate = Number(academicHealth.video_completion_rate || 0);
  const atRiskCount = Number(academicHealth.at_risk_students_count || 0);
  const topStages = academicHealth.top_performing_stages || [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
      {/* 1. معدل إكمال الفيديوهات العام */}
      <Card className="shadow-sm">
        <CardHeader className="border-b border-border pb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-primary/10 text-primary rounded-lg">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-base font-bold text-default-900">
                {t("dashboard.videoCompletionRate")}
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                {t("dashboard.videoCompletionSub")}
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-5 flex flex-col justify-center">
          <div className="space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-extrabold text-default-900">
                {completionRate}%
              </span>
              <Badge
                variant="soft"
                color={completionRate >= 50 ? "success" : "warning"}
              >
                {completionRate >= 50
                  ? t("dashboard.consumptionStable")
                  : t("dashboard.needsEngagement")}
              </Badge>
            </div>
            <Progress
              value={completionRate}
              color={completionRate >= 50 ? "success" : "warning"}
              size="md"
              dir={dir}
            />
            <p className="text-xs text-muted-foreground">
              {t("dashboard.completionDescription")}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* 2. رادار الطلاب المعرضين للتسرب (At-Risk Churn Alert) */}
      <Card className="shadow-sm border-destructive/30">
        <CardHeader className="border-b border-border pb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-destructive/10 text-destructive rounded-lg">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-base font-bold text-default-900">
                {t("dashboard.atRiskAlert")}
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                {t("dashboard.atRiskSub")}
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-5 flex flex-col justify-center">
          <div className="space-y-2">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-destructive">
                {atRiskCount.toLocaleString()}
              </span>
              <span className="text-lg">
                / {academicHealth.total_subscribed_students}
              </span>
              <span className="text-xs text-muted-foreground">
                {t("dashboard.studentsInDangerZone")}
              </span>
            </div>
            <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-xs leading-relaxed font-medium">
              {t("dashboard.atRiskWarning")}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 3. المراحل الدراسية الأكثر طلباً */}
      <Card className="shadow-sm">
        <CardHeader className="border-b border-border pb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-success/10 text-success rounded-lg">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-base font-bold text-default-900">
                {t("dashboard.topPerformingStages")}
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                {t("dashboard.topPerformingStagesSub")}
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-5 space-y-3">
          {topStages.length === 0 ? (
            <div className="text-center py-6 text-muted-foreground text-xs">
              {t("common.noData")}
            </div>
          ) : (
            topStages.map((stage, idx) => (
              <div
                key={stage.stage_id || idx}
                className="flex items-center justify-between p-2.5 rounded-lg bg-default-50 border border-border/50 text-xs"
              >
                <div className="flex items-center gap-2 font-semibold text-default-900">
                  <span className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-[10px]">
                    #{idx + 1}
                  </span>
                  <span>{stage.stage_name}</span>
                </div>
                <Badge variant="outline" className="font-bold text-default-800">
                  {stage.students_count} {t("common.students")}
                </Badge>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
};
