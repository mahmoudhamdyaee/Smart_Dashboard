"use client";

import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Banknote,
  Coins,
  Clock,
  BookOpen,
  TrendingUp,
  TrendingDown,
  Minus,
} from "lucide-react";
import { formatNumber, formatSignedDiff } from "../utils";

function TrendBadge({ metric, t }) {
  const trend = metric?.trend || "stable";
  const percent = metric?.percent;

  if (trend === "no_baseline" || percent === null || percent === undefined) {
    return (
      <Badge variant="soft" color="secondary" className="text-[11px] font-medium">
        {t("trends.no_baseline")}
      </Badge>
    );
  }

  if (trend === "up") {
    return (
      <Badge
        variant="soft"
        color="success"
        className="inline-flex items-center gap-1 text-[11px] font-semibold"
      >
        <TrendingUp className="w-3.5 h-3.5" />
        <span dir="ltr">+{formatNumber(percent, 1)}%</span>
      </Badge>
    );
  }

  if (trend === "down") {
    return (
      <Badge
        variant="soft"
        color="destructive"
        className="inline-flex items-center gap-1 text-[11px] font-semibold"
      >
        <TrendingDown className="w-3.5 h-3.5" />
        <span dir="ltr">{formatNumber(percent, 1)}%</span>
      </Badge>
    );
  }

  return (
    <Badge
      variant="soft"
      color="secondary"
      className="inline-flex items-center gap-1 text-[11px] font-medium"
    >
      <Minus className="w-3.5 h-3.5" />
      <span dir="ltr">0%</span>
    </Badge>
  );
}

export default function ComparisonSummaryCards({
  summary,
  periodALabel,
  periodBLabel,
}) {
  const t = useTranslations("TeacherArchive");
  const locale = useLocale();

  const cards = [
    {
      key: "egp",
      title: t("kpi.egpTitle"),
      unit: locale === "ar" ? "ج.م" : "EGP",
      decimals: 2,
      metric: summary?.egp,
      icon: Banknote,
      iconBg: "bg-sky-100 text-sky-600 dark:bg-sky-500/20 dark:text-sky-400",
    },
    {
      key: "kwd",
      title: t("kpi.kwdTitle"),
      unit: locale === "ar" ? "د.ك" : "KWD",
      decimals: 3,
      metric: summary?.kwd,
      icon: Coins,
      iconBg:
        "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400",
    },
    {
      key: "hours",
      title: t("kpi.hoursTitle"),
      unit: t("units.hour"),
      decimals: 1,
      metric: summary?.hours,
      icon: Clock,
      iconBg:
        "bg-violet-100 text-violet-600 dark:bg-violet-500/20 dark:text-violet-400",
    },
    {
      key: "books_qty",
      title: t("kpi.booksTitle"),
      unit: t("units.book"),
      decimals: 0,
      metric: summary?.books_qty,
      icon: BookOpen,
      iconBg:
        "bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        const metric = card.metric || { a: 0, b: 0, diff: 0, percent: 0, trend: "stable" };
        const diffColor =
          metric.trend === "up"
            ? "text-emerald-600 dark:text-emerald-400"
            : metric.trend === "down"
              ? "text-rose-600 dark:text-rose-400"
              : "text-muted-foreground";

        return (
          <Card key={card.key} className="shadow-sm border-border">
            <CardContent className="p-5 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    {card.title}
                  </p>
                  <div className="mt-1.5 flex items-baseline gap-1.5">
                    <span className="text-2xl font-bold text-default-900 tabular-nums">
                      {formatNumber(metric.b, card.decimals)}
                    </span>
                    <span className="text-xs font-medium text-muted-foreground">
                      {card.unit}
                    </span>
                  </div>
                </div>
                <div className={`p-2.5 rounded-xl shrink-0 ${card.iconBg}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>

              <div className="pt-3 border-t border-border/70 flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <div className="text-muted-foreground truncate" title={periodALabel}>
                    {t("kpi.periodA")}:{" "}
                    <span className="font-semibold text-default-700 tabular-nums">
                      {formatNumber(metric.a, card.decimals)} {card.unit}
                    </span>
                  </div>
                  <div className={`mt-0.5 font-medium tabular-nums ${diffColor}`}>
                    {t("kpi.diff")}:{" "}
                    <span dir="ltr">
                      {formatSignedDiff(metric.diff, card.decimals)} {card.unit}
                    </span>
                  </div>
                </div>
                <TrendBadge metric={metric} t={t} />
              </div>

              {periodBLabel && (
                <p className="text-[11px] text-muted-foreground/80 truncate" title={periodBLabel}>
                  {t("kpi.periodB")}: {periodBLabel}
                </p>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
