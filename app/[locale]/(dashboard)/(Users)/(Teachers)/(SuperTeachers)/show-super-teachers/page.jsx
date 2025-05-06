"use client";
import React from "react";
import { useTranslations } from "next-intl";
import { CircularProgress } from "@/components/ui/progress";
import SuperTeachersTable from "./SuperTeachersTable";
import { useSuperTeachersHook } from "../hooks/useSuperTeachersHook";
import PaginationSection from "./PaginationSection";

export default function ShowSuperTeachers() {
  const t = useTranslations();
  const superTeacherHook = useSuperTeachersHook();

  return (
    <section className="py-6">
      <div className="flex items-center justify-between">
        <div className="text-2xl font-medium text-default-800 py-8">
          {t("SuperTeachers.title")}
        </div>
        {/* Show total Teachers */}
        <div className="text-2xl font-medium text-default-800 py-8">
          {t("SuperTeachers.total")}: {superTeacherHook.pagination?.total}
        </div>
      </div>
      <SuperTeachersTable superTeacherHook={superTeacherHook} />
      <div className="pagination my-4">
        <PaginationSection superTeacherHook={superTeacherHook} />
      </div>
    </section>
  );
}
