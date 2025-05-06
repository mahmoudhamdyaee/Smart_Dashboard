"use client";
import React from "react";
import { useTranslations } from "next-intl";
import { CircularProgress } from "@/components/ui/progress";
import ExamBanksTable from "./ExamBanksTable";
import { useExamBanksHook } from "../hooks/useExamBanksHook";

export default function ShowExams() {
  const t = useTranslations();
  const { loading } = useExamBanksHook();

  return (
    <section className="py-6">
      <div className="text-2xl font-medium text-default-800 py-8">
        {t("ExamBanks.title")}
      </div>
      <ExamBanksTable />
    </section>
  );
}
