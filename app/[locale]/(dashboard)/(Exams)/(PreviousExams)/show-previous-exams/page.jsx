"use client";
import React from "react";
import { useTranslations } from "next-intl";
import { CircularProgress } from "@/components/ui/progress";
import PreviousExamsTable from "./PreviousExamsTable";
import { usePreviousExamsHook } from "../hooks/usePreviousExamsHook";

export default function ShowExams() {
  const t = useTranslations();
  const { loading } = usePreviousExamsHook();

  return (
    <section className="py-6">
      <div className="text-2xl font-medium text-default-800 py-8">
        {t("PreviousExams.title")}
      </div>
      <PreviousExamsTable />
    </section>
  );
}
