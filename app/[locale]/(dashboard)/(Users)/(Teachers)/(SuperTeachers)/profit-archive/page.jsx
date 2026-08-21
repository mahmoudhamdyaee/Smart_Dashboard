"use client";
import React from "react";
import { useTranslations } from "next-intl";
import ProfitArchiveTable from "./ProfitArchiveTable";
import { useProfitArchiveHook } from "../hooks/useProfitArchiveHook";
import PaginationSection from "./PaginationSection";

export default function ProfitArchivePage() {
  const t = useTranslations();
  const profitArchiveHook = useProfitArchiveHook();

  return (
    <section className="py-6">
      <div className="flex items-center justify-between">
        <div className="text-2xl font-medium text-default-800 py-8">
          {t("ProfitArchive.title")}
        </div>
      </div>
      <ProfitArchiveTable profitArchiveHook={profitArchiveHook} />
      <div className="pagination my-4">
        <PaginationSection profitArchiveHook={profitArchiveHook} />
      </div>
    </section>
  );
}
