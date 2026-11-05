"use client";

import React from "react";
import { Users, Award, TrendingUp, TrendingDown, BookOpen } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export const RecordedKPIStats = ({ summary, terms = [] }) => {
  const isNegative =
    summary?.direction === "down" ||
    (Number(summary?.overall_growth_percentage) || 0) < 0;

  const totalSubscriptions =
    terms.reduce((acc, curr) => acc + (Number(curr.subscriptions_count) || 0), 0);
  const totalRevenue =
    terms.reduce((acc, curr) => acc + (Number(curr.revenue_kwd) || 0), 0);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {/* 1. إجمالي الطلاب المخدومين */}
      <Card className="border-t-4 border-t-primary shadow-sm">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-muted-foreground text-sm font-medium">
              إجمالي الطلاب المخدومين
            </span>
            <div className="p-2.5 bg-primary/10 text-primary rounded-xl">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-default-900">
              {Number(summary?.total_students_served || 0).toLocaleString()}
            </span>
            <span className="text-xs text-muted-foreground">طالب</span>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            إجمالي الطلاب عبر الفصول الدراسية
          </p>
        </CardContent>
      </Card>

      {/* 2. متوسط نسبة الاستمرارية والاحتفاظ */}
      <Card className="border-t-4 border-t-success shadow-sm">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-muted-foreground text-sm font-medium">
              متوسط نسبة الاحتفاظ
            </span>
            <div className="p-2.5 bg-success/10 text-success rounded-xl">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-default-900">
              {summary?.average_retention_rate ?? 0}%
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            متوسط استمرارية وتجديد اشتراك الطلاب
          </p>
        </CardContent>
      </Card>

      {/* 3. معدل نمو المشتركين الكلي */}
      <Card
        className={`border-t-4 ${
          isNegative ? "border-t-destructive" : "border-t-success"
        } shadow-sm`}
      >
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-muted-foreground text-sm font-medium">
              معدل النمو الكلي
            </span>
            <div
              className={`p-2.5 rounded-xl ${
                isNegative
                  ? "bg-destructive/10 text-destructive"
                  : "bg-success/10 text-success"
              }`}
            >
              {isNegative ? (
                <TrendingDown className="w-5 h-5" />
              ) : (
                <TrendingUp className="w-5 h-5" />
              )}
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span
              className={`text-2xl font-bold ${
                isNegative ? "text-destructive" : "text-success"
              }`}
            >
              {summary?.overall_growth_percentage ?? 0}%
            </span>
          </div>
          <div className="mt-2 flex items-center gap-1.5">
            <span
              className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                isNegative
                  ? "bg-destructive/10 text-destructive"
                  : "bg-success/10 text-success"
              }`}
            >
              {isNegative ? "اتجاه تراجع" : "اتجاه صاعد"}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* 4. إجمالي الاشتراكات والإيرادات */}
      <Card className="border-t-4 border-t-amber-500 shadow-sm">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-muted-foreground text-sm font-medium">
              إجمالي الاشتراكات والإيراد
            </span>
            <div className="p-2.5 bg-amber-500/10 text-amber-600 rounded-xl">
              <BookOpen className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-default-900">
              {totalSubscriptions.toLocaleString()}
            </span>
            <span className="text-xs text-muted-foreground">اشتراك</span>
          </div>
          <p className="text-xs font-semibold text-amber-600 dark:text-amber-400 mt-2">
            إجمالي الإيرادات: {totalRevenue.toLocaleString()} د.ك
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

