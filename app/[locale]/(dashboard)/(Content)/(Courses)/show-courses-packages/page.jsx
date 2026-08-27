"use client";
import React from "react";
import { useTranslations } from "next-intl";
import { CircularProgress } from "@/components/ui/progress";
import PackagesTable from "./PackagesTable";
import { usePackagesHook } from "../../(Packages)/hooks/usePackagesHook";
import CurrentTerm from "@/components/CurrentTerm";

export default function ShowSliders() {
  const t = useTranslations();
  const { loading } = usePackagesHook();

  return (
    <section className="py-6">
      <div className="flex justify-between items-center py-8">
        <div className="text-2xl font-medium text-default-800">
          {t("Packages.options.coursePackage")}
        </div>
        <CurrentTerm />
      </div>
      <PackagesTable />
    </section>
  );
}
