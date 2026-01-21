"use client";
import { useTranslations } from "next-intl";
import DahehPackagesTable from "./DahehPackagesTable";

export default function ShowSliders() {
  const t = useTranslations();

  return (
    <section className="py-6">
      <div className="text-2xl font-medium text-default-800 py-8">
        {t("Packages.dahehPackages.title")}
      </div>
      <DahehPackagesTable />
    </section>
  );
}
