"use client";
import React from "react";
import { useTranslations } from "next-intl";
import { CircularProgress } from "@/components/ui/progress";
import ExamsTable from "./ExamsTable";
import { useExamsHook } from "../hooks/useExamsHook";

export default function ShowExams() {
  const t = useTranslations();
  const { loading } = useExamsHook();

  return (
    <section className="py-6">
      <div className="text-2xl font-medium text-default-800 py-8">
        {t("Exams.title")}
      </div>
      <ExamsTable />
    </section>
  );
}
