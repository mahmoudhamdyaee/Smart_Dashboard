"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Users, DollarSign, Wallet, ShieldCheck, Clock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const RecordedKPIStats = ({ summary = {} }) => {
  const t = useTranslations("SmartAnalytics");
  const isWaitingNextTerm = summary?.retention_status === "waiting_next_term";

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {/* 1. إجمالي الطلاب المخدومين */}
      <Card className="border-t-4 border-t-primary shadow-sm hover:shadow-md transition-shadow">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-muted-foreground text-sm font-medium">
              {t("recorded.totalStudentsServed")}
            </span>
            <div className="p-2.5 bg-primary/10 text-primary rounded-xl">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-default-900">
              {Number(summary?.total_students_served || 0).toLocaleString()}
            </span>
            <span className="text-xs text-muted-foreground">{t("common.student")}</span>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            {t("recorded.totalStudentsServedSub")}
          </p>
        </CardContent>
      </Card>

      {/* 2. إجمالي الإيرادات */}
      <Card className="border-t-4 border-t-success shadow-sm hover:shadow-md transition-shadow">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-muted-foreground text-sm font-medium">
              {t("recorded.totalRevenue")}
            </span>
            <div className="p-2.5 bg-success/10 text-success rounded-xl">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-default-900">
              {Number(summary?.total_revenue_kwd || 0).toLocaleString()}
            </span>
            <span className="text-xs text-muted-foreground">{t("common.kwd")}</span>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            {t("recorded.totalRevenueSub")}
          </p>
        </CardContent>
      </Card>

      {/* 3. متوسط إيراد الطالب */}
      <Card className="border-t-4 border-t-info shadow-sm hover:shadow-md transition-shadow">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-muted-foreground text-sm font-medium">
              {t("recorded.avgRevenuePerStudent")}
            </span>
            <div className="p-2.5 bg-info/10 text-info rounded-xl">
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-default-900">
              {Number(summary?.average_revenue_per_student || 0).toLocaleString()}
            </span>
            <span className="text-xs text-muted-foreground">{t("common.kwd")}</span>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            {t("recorded.avgRevenuePerStudentSub")}
          </p>
        </CardContent>
      </Card>

      {/* 4. متوسط نسبة الاحتفاظ */}
      <Card className="border-t-4 border-t-amber-500 shadow-sm hover:shadow-md transition-shadow">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-muted-foreground text-sm font-medium">
              {t("recorded.avgRetentionRate")}
            </span>
            <div className="p-2.5 bg-amber-500/10 text-amber-600 rounded-xl">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-default-900">
              {summary?.retention_rate ?? 0}%
            </span>
          </div>
          <div className="mt-2">
            {(summary?.retention_status_label || isWaitingNextTerm) && (
              <Badge
                variant={isWaitingNextTerm ? "outline" : "soft"}
                color={isWaitingNextTerm ? "secondary" : "success"}
                className={`text-xs inline-flex items-center gap-1 font-medium ${
                  isWaitingNextTerm
                    ? "bg-default-100 text-default-600 border-default-300 dark:bg-default-200/20"
                    : ""
                }`}
              >
                {isWaitingNextTerm && <Clock className="w-3 h-3" />}
                {isWaitingNextTerm ? t("recorded.waitingNextTerm") : summary.retention_status_label}
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
