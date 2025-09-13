"use client";
import React from "react";
import { useTranslations } from "next-intl";
import { CircularProgress } from "@/components/ui/progress";
import CoursesTable from "./CoursesTable";
import { useCoursesHook } from "../../hooks/useCoursesHook";

export default function ShowGrades({ params, searchParams }) {
  console.log("This is search params", searchParams);
  const t = useTranslations();
  const { loading } = useCoursesHook();

  return (
    <section className="py-6">
      <div className="text-2xl font-medium text-default-800 py-8">
        {searchParams.title}
      </div>
      <CoursesTable locale={params.locale} />
    </section>
  );
}
