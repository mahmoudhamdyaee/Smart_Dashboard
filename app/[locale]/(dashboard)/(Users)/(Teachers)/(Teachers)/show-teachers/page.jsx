"use client";
import React from "react";
import { useTranslations } from "next-intl";
import { CircularProgress } from "@/components/ui/progress";
import TeachersTable from "./TeachersTable";
import { useTeachersHook } from "../hooks/useTeachersHook";

export default function ShowTeachers() {
  const t = useTranslations();
  const { loading } = useTeachersHook();

  return (
    <section className="py-6">
      <div className="text-2xl font-medium text-default-800 py-8">
        {t("Teachers.title")}
      </div>
      <TeachersTable />
    </section>
  );
}
