"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DollarSign,
  Percent,
  UserCheck,
  Layers,
  GitBranch,
  Clock,
  CheckCircle2,
  Archive,
} from "lucide-react";

export const OnlineFinancialSummary = ({ financialOverview }) => {
  const t = useTranslations("SmartAnalytics");

  if (!financialOverview) return null;

  const studentRev = financialOverview.student_revenue || {};
  const teacherSet = financialOverview.teacher_settlements || {};
  const stages = teacherSet.stages || {};
  const pipeline = teacherSet.pipeline_status || {};

  const pendingFirst = pipeline.pending_first_settlement || {};
  const approvedSecond = pipeline.approved_second_settlement || {};
  const archived = pipeline.archived || {};

  const totalDues = Number(teacherSet.total_teacher_dues || 0);
  const teacherPayout = Number(teacherSet.teacher_payout_92 || 0);
  const platformComm = Number(teacherSet.platform_commission_8 || 0);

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
        {/* Row 1: Student Revenue (KWD) vs Teacher Dues (EGP) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* إجمالي مبيعات الأونلاين المحصلة (د.ك) */}
          <div className="p-4 rounded-xl border border-success/30 bg-success/5 space-y-2">
            <div className="flex items-center justify-between text-xs text-success font-semibold">
              <span>{t("online.onlineRevenueCollected")}</span>
              <DollarSign className="w-4 h-4" />
            </div>
            <div className="text-2xl font-bold text-default-900">
              {Number(studentRev.total_revenue_kwd || 0).toLocaleString()}{" "}
              <span className="text-sm font-normal text-muted-foreground">
                {t("common.kwd")}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground pt-1 border-t border-success/20">
              <span>
                {t("online.packages")}{" "}
                {Number(studentRev.packages_revenue_kwd || 0).toLocaleString()}{" "}
                {t("common.kwd")}
              </span>
              <span>
                {t("online.singleSessions")}{" "}
                {Number(studentRev.single_revenue_kwd || 0).toLocaleString()}{" "}
                {t("common.kwd")}
              </span>
            </div>
          </div>

          {/* صافي مستحقات المعلمين المنصرفة (92%) بالجنيه */}
          <div className="p-4 rounded-xl border border-primary/30 bg-primary/5 space-y-2">
            <div className="flex items-center justify-between text-xs text-primary font-semibold">
              <span>{t("online.teacherPayout92")}</span>
              <UserCheck className="w-4 h-4" />
            </div>
            <div className="text-2xl font-bold text-default-900">
              {teacherPayout.toLocaleString()}{" "}
              <span className="text-sm font-normal text-muted-foreground">
                {t("common.egp")}
              </span>
            </div>
            <div className="text-xs text-muted-foreground pt-1 border-t border-primary/20">
              {t("online.ofTotalDues")} {totalDues.toLocaleString()}{" "}
              {t("common.egp")}
            </div>
          </div>

          {/* عمولة المنصة المحتجزة (8%) بالجنيه */}
          <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/5 space-y-2">
            <div className="flex items-center justify-between text-xs text-amber-600 font-semibold">
              <span>{t("online.platformCommission8")}</span>
              <Percent className="w-4 h-4" />
            </div>
            <div className="text-2xl font-bold text-default-900">
              {platformComm.toLocaleString()}{" "}
              <span className="text-sm font-normal text-muted-foreground">
                {t("common.egp")}
              </span>
            </div>
            <div className="text-xs text-muted-foreground pt-1 border-t border-amber-500/20">
              {t("online.commissionNetSub")}
            </div>
          </div>
        </div>

        {/* Row 2: مسار التسوية الكامل (Pipeline Status: التسوية الأولى، الثانية، الأرشيف) */}
        <div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-default-800 mb-3">
            <GitBranch className="w-4 h-4 text-primary" />
            <span>
              {t("online.pipelineTitle", {
                month: financialOverview.period || "",
              })}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* 1. التسوية الأولى (قيد المراجعة والاعتماد) */}
            <div className="p-4 rounded-xl border border-warning/30 bg-warning/5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-default-900">
                  {t("online.pendingFirstSettlement")}
                </span>
                <Badge color="warning" variant="soft" className="text-[10px] font-semibold">
                  <Clock className="w-3 h-3 mr-1 inline" />
                  قيد المراجعة
                </Badge>
              </div>
              <div className="flex items-baseline justify-between pt-1">
                <span className="text-lg font-bold text-default-900">
                  {Number(pendingFirst.amount || 0).toLocaleString()}{" "}
                  <span className="text-xs font-normal text-muted-foreground">
                    {t("common.egp")}
                  </span>
                </span>
                <span className="text-xs text-muted-foreground">
                  {pendingFirst.hours ?? 0} {t("common.hours")}
                  {pendingFirst.sessions_count != null && (
                    <span> ({pendingFirst.sessions_count} {t("common.sessions")})</span>
                  )}
                </span>
              </div>
            </div>

            {/* 2. التسوية الثانية (معتمدة بانتظار الصرف) */}
            <div className="p-4 rounded-xl border border-info/30 bg-info/5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-default-900">
                  {t("online.approvedSecondSettlement")}
                </span>
                <Badge color="info" variant="soft" className="text-[10px] font-semibold">
                  <CheckCircle2 className="w-3 h-3 mr-1 inline" />
                  معتمدة للصرف
                </Badge>
              </div>
              <div className="flex items-baseline justify-between pt-1">
                <span className="text-lg font-bold text-default-900">
                  {Number(approvedSecond.amount || 0).toLocaleString()}{" "}
                  <span className="text-xs font-normal text-muted-foreground">
                    {t("common.egp")}
                  </span>
                </span>
                <span className="text-xs text-muted-foreground">
                  {approvedSecond.hours ?? 0} {t("common.hours")}
                  {approvedSecond.sessions_count != null && (
                    <span> ({approvedSecond.sessions_count} {t("common.sessions")})</span>
                  )}
                </span>
              </div>
            </div>

            {/* 3. أرشيف التسويات (المصروفة نهائياً) */}
            <div className="p-4 rounded-xl border border-border bg-muted/20 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-default-800">
                  {t("online.archivedSettlement")}
                </span>
                <Badge color="secondary" variant="soft" className="text-[10px] font-semibold">
                  <Archive className="w-3 h-3 mr-1 inline" />
                  أرشيف المصروف
                </Badge>
              </div>
              <div className="flex items-baseline justify-between pt-1">
                <span className="text-lg font-bold text-default-900">
                  {Number(archived.amount || 0).toLocaleString()}{" "}
                  <span className="text-xs font-normal text-muted-foreground">
                    {t("common.egp")}
                  </span>
                </span>
                <span className="text-xs text-muted-foreground">
                  {archived.hours ?? 0} {t("common.hours")}
                  {archived.sessions_count != null && (
                    <span> ({archived.sessions_count} {t("common.sessions")})</span>
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Row 3: توزيع مستحقات وساعات المراحل الدراسية */}
        <div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-default-800 mb-3">
            <Layers className="w-4 h-4 text-primary" />
            <span>{t("online.settlementByStageTitle")}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Elementary */}
            <div className="p-3.5 rounded-lg border border-border bg-card/60 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-default-800">
                  {t("common.elementaryStage")}
                </span>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {stages?.elementary?.hours ?? 0} {t("common.hours")}
                  {stages?.elementary?.sessions_count != null && (
                    <span> ({stages?.elementary?.sessions_count} {t("common.sessions")})</span>
                  )}
                </div>
              </div>
              <div className="text-right">
                <span className="text-sm font-bold text-default-900">
                  {Number(stages?.elementary?.amount || 0).toLocaleString()}{" "}
                  {t("common.egp")}
                </span>
                <div className="text-[10px] text-muted-foreground">
                  {t("online.teacherDues")}
                </div>
              </div>
            </div>

            {/* Middle */}
            <div className="p-3.5 rounded-lg border border-border bg-card/60 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-default-800">
                  {t("common.middleStage")}
                </span>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {stages?.middle?.hours ?? 0} {t("common.hours")}
                  {stages?.middle?.sessions_count != null && (
                    <span> ({stages?.middle?.sessions_count} {t("common.sessions")})</span>
                  )}
                </div>
              </div>
              <div className="text-right">
                <span className="text-sm font-bold text-default-900">
                  {Number(stages?.middle?.amount || 0).toLocaleString()}{" "}
                  {t("common.egp")}
                </span>
                <div className="text-[10px] text-muted-foreground">
                  {t("online.teacherDues")}
                </div>
              </div>
            </div>

            {/* High */}
            <div className="p-3.5 rounded-lg border border-border bg-card/60 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-default-800">
                  {t("common.highStage")}
                </span>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {stages?.high?.hours ?? 0} {t("common.hours")}
                  {stages?.high?.sessions_count != null && (
                    <span> ({stages?.high?.sessions_count} {t("common.sessions")})</span>
                  )}
                </div>
              </div>
              <div className="text-right">
                <span className="text-sm font-bold text-default-900">
                  {Number(stages?.high?.amount || 0).toLocaleString()}{" "}
                  {t("common.egp")}
                </span>
                <div className="text-[10px] text-muted-foreground">
                  {t("online.teacherDues")}
                </div>
              </div>
            </div>
          </div>

          {/* شريط الإجمالي العام */}
          <div className="mt-3 p-3 rounded-lg bg-default-50 border border-border flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-4 flex-wrap">
              <span className="font-semibold text-default-700">
                {t("online.totalDuesSummary")}{" "}
                <b className="font-bold text-default-900">
                  {totalDues.toLocaleString()} {t("common.egp")}
                </b>
              </span>
              <span className="text-muted-foreground">|</span>
              <span className="font-semibold text-primary">
                {t("online.teacherNetShare")}{" "}
                <b className="font-bold">
                  {teacherPayout.toLocaleString()} {t("common.egp")}
                </b>
              </span>
              <span className="text-muted-foreground">|</span>
              <span className="font-semibold text-amber-600">
                {t("online.platformFee")}{" "}
                <b className="font-bold">
                  {platformComm.toLocaleString()} {t("common.egp")}
                </b>
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
