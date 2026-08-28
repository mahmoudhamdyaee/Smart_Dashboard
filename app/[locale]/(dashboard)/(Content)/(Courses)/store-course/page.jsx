"use client";
import React from "react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import StoreCourseForm from "./StoreCourseForm";

export default function StoreCoursePage() {
  const t = useTranslations();
  const searchParams = useSearchParams();
  const title = searchParams.get("title");
  const type = searchParams.get("type");

  let typeLabel = "";
  if (type) {
    if (type.toLowerCase() === "scientific") {
      typeLabel = t("Courses.StoreCourses.scientific");
    } else if (type.toLowerCase() === "literary") {
      typeLabel = t("Courses.StoreCourses.literary");
    } else {
      typeLabel = type;
    }
  }

  let fullTitle = t("Courses.StoreCourses.title");
  if (title) {
    fullTitle += ` - ${title}`;
    if (typeLabel && !title.includes(typeLabel)) {
      fullTitle += ` (${typeLabel})`;
    }
  } else if (typeLabel) {
    fullTitle += ` (${typeLabel})`;
  }

  return (
    <section className="py-6">
      <div className="text-2xl font-medium text-default-800 py-8">
        {fullTitle}
      </div>
      <div className="form_container w-[90%] md:w-[50%] mx-auto min-h-[50vh]">
        <StoreCourseForm />
      </div>
    </section>
  );
}
