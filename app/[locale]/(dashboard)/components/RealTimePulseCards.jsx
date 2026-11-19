"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  Video,
  Building2,
  Clock,
  MessageSquare,
  AlertCircle,
  Radio,
} from "lucide-react";

export const RealTimePulseCards = ({ pulse = {} }) => {
  const t = useTranslations("SmartAnalytics");

  const activeStudentsToday = pulse?.active_students_today ?? 0;
  const liveOnlineSessions = pulse?.live_online_sessions_now ?? 0;
  const todayBranchSessions = pulse?.today_branch_sessions ?? 0;
  const pendingHomeOrders = pulse?.pending_home_orders ?? 0;
  const unrepliedComments = pulse?.unreplied_comments_count ?? 0;
  const actionRequiredTotal = pulse?.action_required_total ?? 0;

  return (
    <div className="space-y-3 mb-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-success"></span>
          </span>
          <h3 className="text-base font-bold text-default-900">
            {t("dashboard.pulseTitle")}
          </h3>
        </div>

        {actionRequiredTotal > 0 && (
          <Badge
            color="destructive"
            variant="soft"
            className="flex items-center gap-1.5 px-3 py-1 text-xs font-bold animate-pulse"
          >
            <AlertCircle className="w-3.5 h-3.5" />
            <span>{t("dashboard.actionRequiredNow")} {actionRequiredTotal}</span>
          </Badge>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {/* 1. طلاب نشطون اليوم */}
        <Card className="border border-border/80 shadow-xs hover:border-success/50 transition-colors">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground font-medium">
                {t("dashboard.activeStudentsToday")}
              </span>
              <div className="p-1.5 rounded-lg bg-success/10 text-success">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-bold text-default-900">
              {activeStudentsToday}
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">
              {t("dashboard.activeStudentsTodaySub")}
            </p>
          </CardContent>
        </Card>

        {/* 2. حصص زووم جارية الآن */}
        <Card className="border border-border/80 shadow-xs hover:border-primary/50 transition-colors">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground font-medium">
                {t("dashboard.liveOnlineSessions")}
              </span>
              <div className="p-1.5 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                <Radio className="w-4 h-4 animate-pulse text-destructive" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-default-900">
                {liveOnlineSessions}
              </span>
              {liveOnlineSessions > 0 && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-destructive/10 text-destructive animate-pulse">
                  {t("common.live")}
                </span>
              )}
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">
              {t("dashboard.liveOnlineSessionsSub")}
            </p>
          </CardContent>
        </Card>

        {/* 3. حصص الفروع المقررة اليوم */}
        <Card className="border border-border/80 shadow-xs hover:border-info/50 transition-colors">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground font-medium">
                {t("dashboard.todayBranchSessions")}
              </span>
              <div className="p-1.5 rounded-lg bg-info/10 text-info">
                <Building2 className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-bold text-default-900">
              {todayBranchSessions}
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">
              {t("dashboard.todayBranchSessionsSub")}
            </p>
          </CardContent>
        </Card>

        {/* 4. طلبات تدريس منزلي معلقة */}
        <Card className="border border-border/80 shadow-xs hover:border-amber-500/50 transition-colors">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground font-medium">
                {t("dashboard.pendingHomeOrders")}
              </span>
              <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-bold text-amber-600">
              {pendingHomeOrders}
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">
              {t("dashboard.pendingHomeOrdersSub")}
            </p>
          </CardContent>
        </Card>

        {/* 5. تعليقات متأخرة بلا رد */}
        <Card className="border border-border/80 shadow-xs hover:border-destructive/50 transition-colors col-span-2 md:col-span-1">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground font-medium">
                {t("dashboard.unrepliedComments")}
              </span>
              <div className="p-1.5 rounded-lg bg-destructive/10 text-destructive">
                <MessageSquare className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-bold text-destructive">
              {unrepliedComments}
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">
              {t("dashboard.unrepliedCommentsSub")}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
