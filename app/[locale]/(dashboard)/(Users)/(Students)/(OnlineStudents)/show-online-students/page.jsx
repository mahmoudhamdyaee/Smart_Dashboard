"use client";
import React from "react";
import { useTranslations } from "next-intl";
import { CircularProgress } from "@/components/ui/progress";
import StudentsTable from "./StudentsTable";
import { useOnlineStudentsHook } from "../hooks/useOnlineStudentsHook";
import PaginationSection from "./PaginationSection";

export default function ShowStudents() {
  const t = useTranslations();
  const studentsHook = useOnlineStudentsHook();

  return (
    <section className="py-6">
      <div className="flex items-center justify-between">
        <div className="text-2xl font-medium text-default-800 py-8">
          {t("Students.title")}
        </div>
        {/* Show total students */}
        <div className="text-2xl font-medium text-default-800 py-8">
          {t("Students.total")}: {studentsHook.pagination?.total}
        </div>
      </div>
      <StudentsTable studentsHook={studentsHook} />
      <div className="pagination my-4">
        <PaginationSection studentsHook={studentsHook} />
      </div>
    </section>
  );
}
