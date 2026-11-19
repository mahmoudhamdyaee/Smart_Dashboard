"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DollarSign, Percent, UserCheck, Layers } from "lucide-react";

export const OnlineFinancialSummary = ({ financialOverview }) => {
  const t = useTranslations("SmartAnalytics");

  if (!financialOverview) return null;

  const studentRev = financialOverview.student_revenue || {};
  const teacherSet = financialOverview.teacher_settlements || {};
  const stages = teacherSet.stages || {};

  return (
    <Card className="shadow-sm mb-6 overflow-hidden">
      <CardHeader className="border-b border-border pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-success/10 text-success rounded-lg">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-base font-bold text-default-900">
                {t("online.financialSummaryTitle")}
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                {t("online.financialSummarySub")}
              </p>
            </div>
          </div>

          <Badge variant="soft" color="primary" className="text-xs font-semibold">
            {t("online.teacherSplitBadge")}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="p-5 space-y-6">
        {/* Row 1: Student Revenue vs Teacher Dues */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* إجمالي مبيعات الأونلاين المحصلة */}
          <div className="p-4 rounded-xl border border-success/30 bg-success/5 space-y-2">
            <div className="flex items-center justify-between text-xs text-success font-semibold">
              <span>{t("online.onlineRevenueCollected")}</span>
              <DollarSign className="w-4 h-4" />
            </div>
            <div className="text-2xl font-bold text-default-900">
              {Number(studentRev.total_revenue_kwd || 0).toLocaleString()} <span className="text-sm font-normal text-muted-foreground">{t("common.kwd")}</span>
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground pt-1 border-t border-success/20">
              <span>{t("online.packages")} {Number(studentRev.packages_revenue_kwd || 0).toLocaleString()} {t("common.kwd")}</span>
              <span>{t("online.singleSessions")} {Number(studentRev.single_revenue_kwd || 0).toLocaleString()} {t("common.kwd")}</span>
            </div>
          </div>

          {/* حصة المعلمين المنصرفة (92%) */}
          <div className="p-4 rounded-xl border border-primary/30 bg-primary/5 space-y-2">
            <div className="flex items-center justify-between text-xs text-primary font-semibold">
              <span>{t("online.teacherPayout92")}</span>
              <UserCheck className="w-4 h-4" />
            </div>
            <div className="text-2xl font-bold text-default-900">
              {Number(teacherSet.teacher_payout_92 || 0).toLocaleString()} <span className="text-sm font-normal text-muted-foreground">{t("common.kwd")}</span>
            </div>
            <div className="text-xs text-muted-foreground pt-1 border-t border-primary/20">
              {t("online.ofTotalDues")} {Number(teacherSet.total_teacher_dues || 0).toLocaleString()} {t("common.kwd")}
            </div>
          </div>

          {/* عمولة المنصة المحتجزة (8%) */}
          <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/5 space-y-2">
            <div className="flex items-center justify-between text-xs text-amber-600 font-semibold">
              <span>{t("online.platformCommission8")}</span>
              <Percent className="w-4 h-4" />
            </div>
            <div className="text-2xl font-bold text-default-900">
              {Number(teacherSet.platform_commission_8 || 0).toLocaleString()} <span className="text-sm font-normal text-muted-foreground">{t("common.kwd")}</span>
            </div>
            <div className="text-xs text-muted-foreground pt-1 border-t border-amber-500/20">
              {t("online.commissionNetSub")}
            </div>
          </div>
        </div>

        {/* Row 2: Stages Settlement Breakdown */}
        <div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-default-800 mb-3">
            <Layers className="w-4 h-4 text-primary" />
            <span>{t("online.settlementByStageTitle")}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Elementary */}
            <div className="p-3.5 rounded-lg border border-border bg-card/60 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-default-800">{t("common.elementaryStage")}</span>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {stages?.elementary?.hours ?? 0} {t("common.hour")}
                </div>
              </div>
              <div className="text-right">
                <span className="text-sm font-bold text-default-900">
                  {Number(stages?.elementary?.amount || 0).toLocaleString()} {t("common.kwd")}
                </span>
                <div className="text-[10px] text-muted-foreground">{t("online.teacherDues")}</div>
              </div>
            </div>

            {/* Middle */}
            <div className="p-3.5 rounded-lg border border-border bg-card/60 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-default-800">{t("common.middleStage")}</span>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {stages?.middle?.hours ?? 0} {t("common.hour")}
                </div>
              </div>
              <div className="text-right">
                <span className="text-sm font-bold text-default-900">
                  {Number(stages?.middle?.amount || 0).toLocaleString()} {t("common.kwd")}
                </span>
                <div className="text-[10px] text-muted-foreground">{t("online.teacherDues")}</div>
              </div>
            </div>

            {/* High */}
            <div className="p-3.5 rounded-lg border border-border bg-card/60 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-default-800">{t("common.highStage")}</span>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {stages?.high?.hours ?? 0} {t("common.hour")}
                </div>
              </div>
              <div className="text-right">
                <span className="text-sm font-bold text-default-900">
                  {Number(stages?.high?.amount || 0).toLocaleString()} {t("common.kwd")}
                </span>
                <div className="text-[10px] text-muted-foreground">{t("online.teacherDues")}</div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
