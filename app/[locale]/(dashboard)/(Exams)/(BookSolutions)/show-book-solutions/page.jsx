"use client";
import React from "react";
import { useTranslations } from "next-intl";
import { CircularProgress } from "@/components/ui/progress";
import ShowBookSolutionsTable from "./ShowBookSolutionsTable";
import { useBookSolutionHook } from "../hooks/useBookSolutionHook";

export default function ShowExams() {
  const t = useTranslations();
  const { loading } = useBookSolutionHook();

  return (
    <section className="py-6">
      <div className="text-2xl font-medium text-default-800 py-8">
        {t("BookSolutions.title")}
      </div>
      <ShowBookSolutionsTable />
    </section>
  );
}
