"use client";
import React from "react";
import { useTranslations } from "next-intl";
import EditCourseForm from "./EditCourseForm";

export default function EditCoursePage({ searchParams }) {
  const t = useTranslations();
  return (
    <section className="py-6 space-y-6">
      <div className="text-2xl font-semibold text-default-900">
        {t("Courses.EditCourses.title")}
        {searchParams?.course ? ` - ${searchParams.course}` : ""}
      </div>
      <div className="bg-card p-6 rounded-lg border border-default-200 shadow-sm max-w-4xl">
        <EditCourseForm />
      </div>
    </section>
  );
}
