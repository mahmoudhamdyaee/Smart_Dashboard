"use client";
import { useTranslations } from "next-intl";
import VipPackagesTable from "./VipPackagesTable";

export default function ShowSliders() {
  const t = useTranslations();

  return (
    <section className="py-6">
      <div className="text-2xl font-medium text-default-800 py-8">
        {t("Packages.vipPackages.title")}
      </div>
      <VipPackagesTable />
    </section>
  );
}
