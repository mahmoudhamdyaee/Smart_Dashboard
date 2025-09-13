"use client";
import React from "react";
import { useTranslations } from "next-intl";
import { CircularProgress } from "@/components/ui/progress";
import GradesTable from "./GradesTable";
import { useGradesHook } from "../hooks/useGradesHook";

export default function ShowGrades() {
  const t = useTranslations();
  const { loading } = useGradesHook();

  return (
    <section className="py-6">
      <div className="text-2xl font-medium text-default-800 py-8">
        {t("Grades.title")}
      </div>
      <GradesTable />
    </section>
  );
}
