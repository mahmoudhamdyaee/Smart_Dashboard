"use client";
import React from "react";
import { useTranslations } from "next-intl";
import { CircularProgress } from "@/components/ui/progress";
import BooksTable from "./BooksTable";
import { useBooksHook } from "../../hooks/useBooksHook";

export default function ShowGrades({ params, searchParams }) {
  const t = useTranslations();
  const { loading } = useBooksHook();

  return (
    <section className="py-6">
      <div className="text-2xl font-medium text-default-800 py-8">
        {searchParams?.title}
      </div>
      <BooksTable locale={params.locale} />
    </section>
  );
}
