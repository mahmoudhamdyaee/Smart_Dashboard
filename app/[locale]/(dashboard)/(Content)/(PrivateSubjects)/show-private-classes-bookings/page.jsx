"use client";
import React from "react";
import { useTranslations } from "next-intl";
import PrivateClassesTable from "./PrivateClassesTable";

export default function ShowPrivateClassesBookings() {
  const t = useTranslations();
  return (
    <section className="py-6">
      <div className="flex items-center justify-between">
        <div className="text-2xl font-medium text-default-800 py-8">
          {t("PrivateClasses.title")}
        </div>
      </div>
      <PrivateClassesTable />
    </section>
  );
}

