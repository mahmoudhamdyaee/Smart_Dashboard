"use client";
import React from "react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import StoreOnlineCourseForm from "./StoreOnlineCourseForm";

export default function StoreOnlineCoursePage() {
  const t = useTranslations();
  const searchParams = useSearchParams();
  const title = searchParams.get("title");
  const type = searchParams.get("type");

  let typeLabel = "";
  if (type) {
    const normalized = type.toLowerCase();
    if (normalized === "scientific") {
      typeLabel = t("Courses.StoreCourses.scientific");
    } else if (normalized === "literary") {
      typeLabel = t("Courses.StoreCourses.literary");
    } else if (normalized === "arabic") {
      typeLabel = t("Courses.StoreCourses.arabic");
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
        <StoreOnlineCourseForm title={title} />
      </div>
    </section>
  );
}
