"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import Select from "react-select";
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
import {
  Users,
  UserCheck,
  UserX,
  Activity,
  EyeOff,
  Search,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import CommonPagination from "@/components/CommonPagination";

export const StudentEngagementTable = ({
  engagementData,
  onOpenInactiveDrawer,
  dir,
}) => {
  const t = useTranslations("SmartAnalytics");

  const [page, setPage] = useState(1);
  const [selectedStage, setSelectedStage] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const PER_PAGE = 5;

  const courses = engagementData?.courses || [];

  // Read backend fields with fallback
  const totalCourseSubscriptions = Number(
    engagementData?.total_course_subscriptions ??
      engagementData?.total_subscribers ??
      0,
  );
  const uniqueStudentsCount = Number(
    engagementData?.unique_students_count ?? 0,
  );
  const activeViewers = Number(engagementData?.active_viewers || 0);
  const inactiveSubscribers = Number(engagementData?.inactive_subscribers || 0);
  const overallRate = engagementData?.overall_engagement_rate ?? 0;

  // Reset internal filters and pagination whenever parent engagementData changes (e.g. Header filter changed)
  useEffect(() => {
    setSelectedStage(null);
    setSearchQuery("");
    setPage(1);
  }, [engagementData]);

  // Extract distinct stages from courses dynamically for React-Select
  const stageOptions = useMemo(() => {
    const stages = new Set();
    courses.forEach((c) => {
      if (c.stage_name) stages.add(c.stage_name);
    });
    return Array.from(stages).map((stage) => ({
      value: stage,
      label: stage,
    }));
  }, [courses]);

  // Filter courses by stage and search query
  const filteredCourses = useMemo(() => {
    let result = courses;
    if (selectedStage) {
      result = result.filter((c) => c.stage_name === selectedStage);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      result = result.filter(
        (c) =>
          c.course_name?.toLowerCase().includes(q) ||
          c.stage_name?.toLowerCase().includes(q) ||
          c.grade_name?.toLowerCase().includes(q),
      );
    }
    return result;
  }, [courses, selectedStage, searchQuery]);

  // Reset page to 1 whenever local filters change
  useEffect(() => {
    setPage(1);
  }, [selectedStage, searchQuery]);

  const totalFiltered = filteredCourses.length;
  const totalPages = Math.ceil(totalFiltered / PER_PAGE) || 1;

  useEffect(() => {
    if (page > totalPages) {
      setPage(1);
    }
  }, [page, totalPages]);

  const paginatedCourses = useMemo(() => {
    const start = (page - 1) * PER_PAGE;
    return filteredCourses.slice(start, start + PER_PAGE);
  }, [filteredCourses, page]);

  const paginationConfig = {
    current_page: page,
    per_page: PER_PAGE,
    total: totalFiltered,
    last_page: totalPages,
  };

  return (
    <Card className="shadow-sm mb-6 overflow-hidden">
      <CardHeader className="border-b border-border pb-4 mb-2">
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
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-default-100 text-default-700"
              title={t("recorded.courseSubscriptionsExplainer")}
            >
              <Users className="w-3.5 h-3.5 text-primary" />
              <span>
                {t("recorded.totalCourseSubscriptions")}:{" "}
                <b className="font-bold text-default-900">
                  {totalCourseSubscriptions.toLocaleString()}
                </b>
                {uniqueStudentsCount > 0 && (
                  <span className="text-muted-foreground font-normal">
                    {" "}
                    (
                    {t("recorded.forStudentsCount", {
                      count: uniqueStudentsCount.toLocaleString(),
                    })}
                    )
                  </span>
                )}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-success/10 text-success">
              <UserCheck className="w-3.5 h-3.5" />
              {t("recorded.watchedVideos")}:{" "}
              <b>{activeViewers.toLocaleString()}</b>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-destructive/10 text-destructive">
              <UserX className="w-3.5 h-3.5" />
              {t("recorded.inactiveLearners")}:{" "}
              <b>{inactiveSubscribers.toLocaleString()}</b>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary">
              <Activity className="w-3.5 h-3.5" />
              {t("recorded.engagementRate")}: <b>{overallRate}%</b>
            </span>
          </div>
        </div>
      </CardHeader>

      {/* Search and Stage Filter Toolbar */}
      <div className="p-4 bg-muted/20 border-b border-border flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto flex-1">
          {/* Search by course name */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-muted-foreground absolute start-3 top-1/2 -translate-y-1/2" />
            <Input
              type="text"
              placeholder={t("recorded.searchPlaceholder")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="ps-9 h-9 text-xs bg-background"
            />
          </div>

          {/* Optional Stage dropdown if multiple stages exist in the current dataset */}
          {stageOptions.length > 1 && (
            <div className="w-full sm:w-60">
              <Select
                isClearable
                isSearchable={false}
                name="stage"
                className="react-select"
                classNamePrefix="select"
                placeholder={t("common.allStages")}
                options={stageOptions}
                onChange={(selectedOption) => {
                  setSelectedStage(
                    selectedOption ? selectedOption.value : null,
                  );
                }}
                value={
                  stageOptions.find(
                    (option) => option.value === selectedStage,
                  ) || null
                }
              />
            </div>
          )}
        </div>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-default-50">
            <TableRow>
              <TableHead>{t("recorded.courseAndStage")}</TableHead>
              <TableHead>{t("recorded.grade")}</TableHead>
              <TableHead>{t("recorded.totalEnrolled")}</TableHead>
              <TableHead>{t("recorded.watchedVideos")}</TableHead>
              <TableHead>{t("recorded.inactiveLearners")}</TableHead>
              <TableHead className="min-w-[180px]">
                {t("recorded.engagementRate")}
              </TableHead>
              <TableHead>{t("recorded.courseRating")}</TableHead>
              <TableHead>
                <div className="w-full flex justify-start">
                  {t("recorded.followUpAction")}
                </div>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-border">
            {paginatedCourses.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="text-center py-10 text-muted-foreground"
                >
                  <div className="flex flex-col items-center justify-center gap-2">
                    <p className="text-sm font-medium">
                      {selectedStage || searchQuery
                        ? t("recorded.noFilteredResults")
                        : t("common.noData")}
                    </p>
                    {(selectedStage || searchQuery) && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedStage(null);
                          setSearchQuery("");
                        }}
                        className="text-xs mt-1"
                      >
                        {t("common.resetFilters")}
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              paginatedCourses.map((course) => {
                const isGood = course.status_color === "green";
                const inactiveCount = Number(
                  course.inactive_subscribers_count || 0,
                );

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
                    <TableCell className="py-4 px-6 font-medium text-default-800">
                      {course.grade_name || "-"}
                    </TableCell>
                    <TableCell className="font-bold text-default-800">
                      {Number(course.subscribers_count || 0).toLocaleString()}
                    </TableCell>
                    <TableCell className="font-bold text-success">
                      {Number(
                        course.active_viewers_count || 0,
                      ).toLocaleString()}
                    </TableCell>
                    <TableCell className="font-bold text-destructive">
                      {inactiveCount.toLocaleString()}
                    </TableCell>
                    <TableCell className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <Progress
                          value={Number(course.engagement_rate || 0)}
                          color={isGood ? "success" : "destructive"}
                          size="sm"
                          className="flex-1"
                          dir={dir}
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
                    <TableCell>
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
                          onOpenInactiveDrawer(
                            course.course_id,
                            course.course_name,
                          )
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

      <div className="pagination my-4">
        <CommonPagination
          pagination={paginationConfig}
          page={page}
          setPage={setPage}
        />
      </div>
    </Card>
  );
};
