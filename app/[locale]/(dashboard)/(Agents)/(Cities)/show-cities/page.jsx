"use client";
import React from "react";
import { useTranslations } from "next-intl";
import { CircularProgress } from "@/components/ui/progress";
import ShowCitiesTable from "./ShowCitiesTable";

export default function ShowCity() {
  const t = useTranslations();

  return (
    <section className="py-6">
      <div className="text-2xl font-medium text-default-800 py-8">
        {t("Cities.title")}
      </div>
      <ShowCitiesTable />
    </section>
  );
}
