"use client";

import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Award, AlertTriangle, HelpCircle, CheckCircle2 } from "lucide-react";

export const AcademicOutcomesSection = ({ outcomesData }) => {
  const t = useTranslations("SmartAnalytics");
  const locale =useLocale()
  const dir = locale==="ar"?"rtl":"ltr"

  const passRates = outcomesData?.subjects_pass_rates || [];
  const toughestQuestions = outcomesData?.toughest_questions_top5 || [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
      {/* 1. نسب النجاح في المواد */}
      <Card className="shadow-sm">
        <CardHeader className="border-b border-border pb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-success/10 text-success rounded-lg">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-base font-bold text-default-900">
                {t("recorded.academicOutcomesTitle")}
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                {t("recorded.academicOutcomesSub")}
              </p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-5 space-y-4">
          {passRates.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">
              {t("common.noData")}
            </div>
          ) : (
            passRates.map((item, idx) => {
              const passRate = Number(item.pass_rate || 0);
              const avgScore = Number(item.average_score || 0);
              const isHigh = passRate >= 60;

              return (
                <div
                  key={item.course_id || idx}
                  className="p-3.5 rounded-xl border border-border bg-card/60 hover:bg-muted/30 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div>
                      <span className="font-bold text-sm text-default-900">
                        {item.subject_name}
                      </span>
                      <span className="text-xs text-muted-foreground mr-2">
                        ({item.stage_name})
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Badge
                        variant="soft"
                        color={isHigh ? "success" : "warning"}
                        className="text-xs font-semibold"
                      >
                        {t("recorded.passRate")} {passRate}%
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {item.total_attempts} {t("recorded.attempts")}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{t("recorded.avgAchievedScore")}</span>
                      <span className="font-semibold text-default-800">{avgScore}%</span>
                    </div>
                    <Progress
                      value={passRate}
                      color={isHigh ? "success" : "warning"}
                      size="sm"
                      dir={dir}
                    />
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* 2. أصعب 5 أسئلة في الكورسات */}
      <Card className="shadow-sm">
        <CardHeader className="border-b border-border pb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-destructive/10 text-destructive rounded-lg">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-base font-bold text-default-900">
                {t("recorded.toughestQuestionsTitle")}
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                {t("recorded.toughestQuestionsSub")}
              </p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-5 space-y-4">
          {toughestQuestions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">
              {t("common.noData")}
            </div>
          ) : (
            toughestQuestions.map((q, idx) => (
              <div
                key={q.question_id || idx}
                className="p-3.5 rounded-xl border border-destructive/20 bg-destructive/5 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-default-800">
                    <span className="w-5 h-5 rounded-full bg-destructive/10 text-destructive flex items-center justify-center text-xs font-bold shrink-0">
                      #{idx + 1}
                    </span>
                    <span>{q.subject}</span>
                    <span className="text-muted-foreground font-normal">
                      — {q.lesson_name}
                    </span>
                  </div>

                  <Badge color="destructive" variant="soft" className="text-xs font-bold shrink-0">
                    {t("recorded.errorRate")} {q.error_percentage}%
                  </Badge>
                </div>

                {/* نص السؤال */}
                <div className="p-2.5 rounded-lg bg-card border border-border text-xs text-default-900 font-medium flex items-start gap-2">
                  <HelpCircle className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                  <span>{q.question_text}</span>
                </div>

                {/* التوصية الأكاديمية والمحاولات */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-1.5 text-muted-foreground">
                  <span className="inline-flex items-center gap-1 text-default-700">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                    <b>{t("recorded.recommendation")}</b> {q.recommendation}
                  </span>
                  <span className="text-xs shrink-0 font-medium">
                    {q.total_attempts} {t("recorded.answerAttempts")}
                  </span>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
};
