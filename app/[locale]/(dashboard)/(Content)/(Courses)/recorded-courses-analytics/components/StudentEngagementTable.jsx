"use client";

import React from "react";
import { useTranslations } from "next-intl";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Users, UserCheck, UserX, Activity, EyeOff } from "lucide-react";

export const StudentEngagementTable = ({ engagementData, onOpenInactiveDrawer }) => {
  const t = useTranslations("SmartAnalytics");

  const courses = engagementData?.courses || [];
  const totalSubscribers = Number(engagementData?.total_subscribers || 0);
  const activeViewers = Number(engagementData?.active_viewers || 0);
  const inactiveSubscribers = Number(engagementData?.inactive_subscribers || 0);
  const overallRate = engagementData?.overall_engagement_rate ?? 0;

  return (
    <Card className="shadow-sm mb-6 overflow-hidden">
      <CardHeader className="border-b border-border pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <CardTitle className="text-base font-bold text-default-900">
              {t("recorded.engagementTableTitle")}
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-1">
              {t("recorded.engagementTableSub")}
            </p>
          </div>

          {/* Quick summary chips */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-default-100 text-default-700">
              <Users className="w-3.5 h-3.5" />
              {t("recorded.totalEnrolled")}: <b>{totalSubscribers.toLocaleString()}</b>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-success/10 text-success">
              <UserCheck className="w-3.5 h-3.5" />
              {t("recorded.watchedVideos")}: <b>{activeViewers.toLocaleString()}</b>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-destructive/10 text-destructive">
              <UserX className="w-3.5 h-3.5" />
              {t("recorded.inactiveLearners")}: <b>{inactiveSubscribers.toLocaleString()}</b>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary">
              <Activity className="w-3.5 h-3.5" />
              {t("recorded.engagementRate")}: <b>{overallRate}%</b>
            </span>
          </div>
        </div>
      </CardHeader>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-default-50">
            <TableRow>
              <TableHead className="py-3.5 px-6 text-start">{t("recorded.courseAndStage")}</TableHead>
              <TableHead className="py-3.5 px-4 text-center">{t("recorded.totalEnrolled")}</TableHead>
              <TableHead className="py-3.5 px-4 text-center">{t("recorded.watchedVideos")}</TableHead>
              <TableHead className="py-3.5 px-4 text-center">{t("recorded.inactiveLearners")}</TableHead>
              <TableHead className="py-3.5 px-6 text-center min-w-[180px]">{t("recorded.engagementRate")}</TableHead>
              <TableHead className="py-3.5 px-4 text-center">{t("recorded.courseRating")}</TableHead>
              <TableHead className="py-3.5 px-6 text-center">{t("recorded.followUpAction")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-border">
            {courses.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  {t("common.noData")}
                </TableCell>
              </TableRow>
            ) : (
              courses.map((course) => {
                const isGood = course.status_color === "green";
                const inactiveCount = Number(course.inactive_subscribers_count || 0);

                return (
                  <TableRow
                    key={course.course_id}
                    className="hover:bg-muted/50 transition-colors"
                  >
                    <TableCell className="py-4 px-6">
                      <div className="font-semibold text-default-900">
                        {course.course_name}
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        {course.stage_name}
                      </div>
                    </TableCell>
                    <TableCell className="py-4 px-4 text-center font-bold text-default-800">
                      {Number(course.subscribers_count || 0).toLocaleString()}
                    </TableCell>
                    <TableCell className="py-4 px-4 text-center font-bold text-success">
                      {Number(course.active_viewers_count || 0).toLocaleString()}
                    </TableCell>
                    <TableCell className="py-4 px-4 text-center font-bold text-destructive">
                      {inactiveCount.toLocaleString()}
                    </TableCell>
                    <TableCell className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <Progress
                          value={Number(course.engagement_rate || 0)}
                          color={isGood ? "success" : "destructive"}
                          size="sm"
                          className="flex-1"
                        />
                        <span
                          className={`text-xs font-bold ${
                            isGood ? "text-success" : "text-destructive"
                          }`}
                        >
                          {course.engagement_rate ?? 0}%
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="py-4 px-4 text-center">
                      <Badge
                        variant="soft"
                        color={isGood ? "success" : "destructive"}
                        className="text-xs whitespace-nowrap font-medium"
                      >
                        {course.status_badge}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-4 px-6 text-center">
                      <Button
                        size="sm"
                        variant={inactiveCount > 0 ? "outline" : "ghost"}
                        color={inactiveCount > 0 ? "destructive" : "secondary"}
                        disabled={inactiveCount === 0}
                        onClick={() =>
                          onOpenInactiveDrawer(course.course_id, course.course_name)
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-medium"
                      >
                        <EyeOff className="w-3.5 h-3.5" />
                        {t("recorded.revealInactive")} ({inactiveCount})
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
};
