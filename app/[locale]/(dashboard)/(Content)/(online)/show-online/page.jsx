"use client";
import { useTranslations } from "next-intl";
import OnlineTable from "./OnlineTable";

export default function ShowOnline() {
  const t = useTranslations();

  return (
    <section className="py-6">
      <div className="text-2xl font-medium text-default-800 py-8">
        {t("Packages.onlinePackages.title")}
      </div>
      <OnlineTable />
    </section>
  );
}
