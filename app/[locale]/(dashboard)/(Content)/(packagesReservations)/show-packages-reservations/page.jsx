"use client";
import { useTranslations } from "next-intl";
import PackagesReservationsTable from "./PackagesReservationsTable";

export default function ShowPackagesReservations() {
  const t = useTranslations();
  return (
    <section className="py-6">
      <div className="flex items-center justify-between">
        <div className="text-2xl font-medium text-default-800 py-8">
          {t("PackagesReservations.title")}
        </div>
      </div>
      <PackagesReservationsTable />
    </section>
  );
}

