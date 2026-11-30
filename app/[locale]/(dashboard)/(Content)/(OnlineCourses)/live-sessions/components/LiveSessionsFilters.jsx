"use client";
import React, { useState } from "react";
import { useTranslations } from "next-intl";
import Select from "react-select";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Icon } from "@iconify/react";

export default function LiveSessionsFilters({
  filters,
  updateFilter,
  resetFilters,
  refreshAll,
  filterOptions,
}) {
  const t = useTranslations("LiveSessions");
  const rootT = useTranslations("SmartAnalytics");
  const [showAdvanced, setShowAdvanced] = useState(false);

  const sessionTypeOptions = [
    { value: "all", label: t("filters.sessionTypes.all") },
    { value: "online", label: t("filters.sessionTypes.online") },
    { value: "online_package", label: t("filters.sessionTypes.online_package") },
    { value: "online_booking", label: t("filters.sessionTypes.online_booking") },
    { value: "home_tutoring", label: t("filters.sessionTypes.home_tutoring") },
  ];

  const stageOptions = [
    { value: 1, label: rootT("common.elementaryStage") },
    { value: 2, label: rootT("common.middleStage") },
    { value: 3, label: rootT("common.highStage") },
  ];

  const packageTypeOptions = [
    { value: "single", label: t("filters.packageTypes.single") },
    { value: "multiple", label: t("filters.packageTypes.multiple") },
    { value: "group", label: t("filters.packageTypes.group") },
  ];

  const paymentStatusOptions = [
    { value: "all", label: t("filters.paymentStatuses.all") },
    { value: "paid", label: t("filters.paymentStatuses.paid") },
    { value: "unpaid", label: t("filters.paymentStatuses.unpaid") },
  ];

  const hasTeacherOptions = [
    { value: "", label: t("filters.hasTeacherOptions.all") },
    { value: "true", label: t("filters.hasTeacherOptions.true") },
    { value: "false", label: t("filters.hasTeacherOptions.false") },
  ];

  const sortDirOptions = [
    { value: "asc", label: t("filters.sortOptions.asc") },
    { value: "desc", label: t("filters.sortOptions.desc") },
  ];

  const timeTabs = [
    { value: "all", label: t("tabs.all") },
    { value: "live", label: t("tabs.live") },
    { value: "today", label: t("tabs.today") },
    { value: "upcoming", label: t("tabs.upcoming") },
    { value: "past", label: t("tabs.past") },
  ];

  return (
    <Card className="p-4 space-y-4">
      {/* Quick Time Scope Tabs + Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {timeTabs.map((tab) => {
            const isActive = filters.time_scope === tab.value;
            return (
              <Button
                key={tab.value}
                type="button"
                size="sm"
                variant={isActive ? "default" : "outline"}
                onClick={() => updateFilter("time_scope", tab.value)}
                className="text-xs h-8"
              >
                {tab.label}
              </Button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setShowAdvanced((prev) => !prev)}
            className="text-xs h-8 gap-1.5"
          >
            <Icon icon="heroicons:adjustments-horizontal" className="w-4 h-4" />
            {t("advancedFilters")}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={refreshAll}
            className="text-xs h-8 gap-1.5"
          >
            <Icon icon="heroicons:arrow-path" className="w-4 h-4" />
            {t("refresh")}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={resetFilters}
            className="text-xs h-8 text-muted-foreground"
          >
            {t("resetFilters")}
          </Button>
        </div>
      </div>

      {/* Primary Filters Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Global Search */}
        <div className="relative">
          <Icon
            icon="heroicons:magnifying-glass"
            className="w-4 h-4 text-muted-foreground absolute start-3 top-1/2 -translate-y-1/2"
          />
          <Input
            type="text"
            value={filters.search}
            onChange={(e) => updateFilter("search", e.target.value)}
            placeholder={t("filters.searchPlaceholder")}
            className="ps-9 h-[38px] bg-background"
          />
        </div>

        {/* Session Type */}
        <Select
          isSearchable={false}
          className="react-select"
          classNamePrefix="select"
          placeholder={t("filters.sessionType")}
          options={sessionTypeOptions}
          value={
            sessionTypeOptions.find((o) => o.value === filters.session_type) ||
            sessionTypeOptions[0]
          }
          onChange={(opt) =>
            updateFilter("session_type", opt ? opt.value : "all")
          }
        />

        {/* Specific Date */}
        <div className="relative flex items-center">
          <Input
            type="date"
            value={filters.date}
            onChange={(e) => updateFilter("date", e.target.value)}
            title={t("filters.date")}
            aria-label={t("filters.date")}
            className="h-[38px] bg-background pe-8"
          />
          {filters.date && (
            <button
              type="button"
              onClick={() => updateFilter("date", "")}
              className="absolute end-2 text-muted-foreground hover:text-destructive p-1"
            >
              <Icon icon="heroicons:x-mark" className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Sort Order */}
        <Select
          isSearchable={false}
          className="react-select"
          classNamePrefix="select"
          placeholder={t("filters.sortDir")}
          options={sortDirOptions}
          value={
            sortDirOptions.find((o) => o.value === filters.sort_dir) ||
            sortDirOptions[0]
          }
          onChange={(opt) => updateFilter("sort_dir", opt ? opt.value : "asc")}
        />
      </div>

      {/* Advanced Filters */}
      {showAdvanced && (
        <div className="pt-3 border-t border-border grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* From Date */}
          <div className="flex flex-col gap-1">
            <span className="text-[11px] text-muted-foreground">
              {t("filters.from")}
            </span>
            <Input
              type="date"
              value={filters.from}
              onChange={(e) => updateFilter("from", e.target.value)}
              className="h-[38px] bg-background"
            />
          </div>

          {/* To Date */}
          <div className="flex flex-col gap-1">
            <span className="text-[11px] text-muted-foreground">
              {t("filters.to")}
            </span>
            <Input
              type="date"
              value={filters.to}
              onChange={(e) => updateFilter("to", e.target.value)}
              className="h-[38px] bg-background"
            />
          </div>

          {/* Stage */}
          <div className="flex flex-col gap-1">
            <span className="text-[11px] text-muted-foreground">
              {t("filters.stage")}
            </span>
            <Select
              isClearable
              isSearchable={false}
              className="react-select"
              classNamePrefix="select"
              placeholder={t("filters.stage")}
              options={stageOptions}
              value={
                stageOptions.find((o) => o.value === filters.stage_id) || null
              }
              onChange={(opt) => updateFilter("stage_id", opt ? opt.value : "")}
            />
          </div>

          {/* Grade */}
          <div className="flex flex-col gap-1">
            <span className="text-[11px] text-muted-foreground">
              {t("filters.grade")}
            </span>
            <Select
              isClearable
              className="react-select"
              classNamePrefix="select"
              placeholder={t("filters.grade")}
              options={filterOptions.grades}
              value={
                filterOptions.grades.find(
                  (o) => o.value === filters.grade_id
                ) || null
              }
              onChange={(opt) => updateFilter("grade_id", opt ? opt.value : "")}
            />
          </div>

          {/* Online Teacher */}
          <div className="flex flex-col gap-1">
            <span className="text-[11px] text-muted-foreground">
              {t("filters.onlineTeacher")}
            </span>
            <Select
              isClearable
              className="react-select"
              classNamePrefix="select"
              placeholder={t("filters.onlineTeacher")}
              options={filterOptions.onlineTeachers}
              value={
                filterOptions.onlineTeachers.find(
                  (o) => o.value === filters.teacher_id
                ) || null
              }
              onChange={(opt) =>
                updateFilter("teacher_id", opt ? opt.value : "")
              }
            />
          </div>

          {/* Home Teacher */}
          <div className="flex flex-col gap-1">
            <span className="text-[11px] text-muted-foreground">
              {t("filters.homeTeacher")}
            </span>
            <Select
              isClearable
              className="react-select"
              classNamePrefix="select"
              placeholder={t("filters.homeTeacher")}
              options={filterOptions.homeTeachers}
              value={
                filterOptions.homeTeachers.find(
                  (o) => o.value === filters.home_teacher_id
                ) || null
              }
              onChange={(opt) =>
                updateFilter("home_teacher_id", opt ? opt.value : "")
              }
            />
          </div>

          {/* Online Course */}
          <div className="flex flex-col gap-1">
            <span className="text-[11px] text-muted-foreground">
              {t("filters.onlineCourse")}
            </span>
            <Select
              isClearable
              className="react-select"
              classNamePrefix="select"
              placeholder={t("filters.onlineCourse")}
              options={filterOptions.onlineCourses}
              value={
                filterOptions.onlineCourses.find(
                  (o) => o.value === filters.course_id
                ) || null
              }
              onChange={(opt) =>
                updateFilter("course_id", opt ? opt.value : "")
              }
            />
          </div>

          {/* Private Subject */}
          <div className="flex flex-col gap-1">
            <span className="text-[11px] text-muted-foreground">
              {t("filters.privateSubject")}
            </span>
            <Select
              isClearable
              className="react-select"
              classNamePrefix="select"
              placeholder={t("filters.privateSubject")}
              options={filterOptions.privateSubjects}
              value={
                filterOptions.privateSubjects.find(
                  (o) => o.value === filters.private_subject_id
                ) || null
              }
              onChange={(opt) =>
                updateFilter("private_subject_id", opt ? opt.value : "")
              }
            />
          </div>

          {/* Package Type */}
          <div className="flex flex-col gap-1">
            <span className="text-[11px] text-muted-foreground">
              {t("filters.packageType")}
            </span>
            <Select
              isClearable
              isSearchable={false}
              className="react-select"
              classNamePrefix="select"
              placeholder={t("filters.packageType")}
              options={packageTypeOptions}
              value={
                packageTypeOptions.find(
                  (o) => o.value === filters.package_type
                ) || null
              }
              onChange={(opt) =>
                updateFilter("package_type", opt ? opt.value : "")
              }
            />
          </div>

          {/* Payment Status */}
          <div className="flex flex-col gap-1">
            <span className="text-[11px] text-muted-foreground">
              {t("filters.paymentStatus")}
            </span>
            <Select
              isSearchable={false}
              className="react-select"
              classNamePrefix="select"
              placeholder={t("filters.paymentStatus")}
              options={paymentStatusOptions}
              value={
                paymentStatusOptions.find(
                  (o) => o.value === filters.payment_status
                ) || paymentStatusOptions[0]
              }
              onChange={(opt) =>
                updateFilter("payment_status", opt ? opt.value : "all")
              }
            />
          </div>

          {/* Has Teacher */}
          <div className="flex flex-col gap-1">
            <span className="text-[11px] text-muted-foreground">
              {t("filters.hasTeacher")}
            </span>
            <Select
              isSearchable={false}
              className="react-select"
              classNamePrefix="select"
              placeholder={t("filters.hasTeacher")}
              options={hasTeacherOptions}
              value={
                hasTeacherOptions.find(
                  (o) => o.value === filters.has_teacher
                ) || hasTeacherOptions[0]
              }
              onChange={(opt) =>
                updateFilter("has_teacher", opt ? opt.value : "")
              }
            />
          </div>

          {/* Student ID */}
          <div className="flex flex-col gap-1">
            <span className="text-[11px] text-muted-foreground">
              {t("filters.studentId")}
            </span>
            <Input
              type="number"
              min="1"
              value={filters.student_id}
              onChange={(e) => updateFilter("student_id", e.target.value)}
              placeholder={t("filters.studentId")}
              className="h-[38px] bg-background"
            />
          </div>
        </div>
      )}
    </Card>
  );
}
