"use client";
import React from "react";
import { useTranslations } from "next-intl";
import { CircularProgress } from "@/components/ui/progress";
import BookTeachersTable from "./BookTeachersTable";
import { useBookTeachersHook } from "../hooks/useBookTeachersHook";

export default function ShowBookTeachers() {
  const t = useTranslations();
  const { loading } = useBookTeachersHook();

  return (
    <section className="py-6">
      <div className="text-2xl font-medium text-default-800 py-8">
        {t("BookTeachers.title")}
      </div>
      <BookTeachersTable />
    </section>
  );
}
