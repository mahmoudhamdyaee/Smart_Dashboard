"use client";
import React from "react";
import { useTranslations } from "next-intl";
import TeacherStatsTable from "./TeacherStatsTable";
import { useTeacherStatsHook } from "../hooks/useTeacherStatsHook";
import PaginationSection from "./PaginationSection";

export default function ShowTeacherStatistics() {
  const t = useTranslations();
  const teacherStatsHook = useTeacherStatsHook();

  return (
    <section className="py-6">
      <div className="flex items-center justify-between">
        <div className="text-2xl font-medium text-default-800 py-8">
          {t("sideLinks.ShowTeacherStatistics")}
        </div>
        {/* Show total teachers */}
        <div className="text-2xl font-medium text-default-800 py-8">
          {t("TeacherStats.total")}: {teacherStatsHook.pagination?.total || 0}
        </div>
      </div>
      <TeacherStatsTable teacherStatsHook={teacherStatsHook} />
      <div className="pagination my-4">
        <PaginationSection teacherStatsHook={teacherStatsHook} />
      </div>
    </section>
  );
}
