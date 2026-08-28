"use client";
import React from "react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import EditCourseForm from "./EditCourseForm";

export default function EditCoursePage({ searchParams: pageSearchParams }) {
  const t = useTranslations();
  const searchParams = useSearchParams();
  const course = searchParams.get("course") || pageSearchParams?.course;
  const title = searchParams.get("title") || pageSearchParams?.title;
  const type = searchParams.get("type") || pageSearchParams?.type;

  let typeLabel = "";
  if (type) {
    if (type.toLowerCase() === "scientific") {
      typeLabel = t("Courses.EditCourses.scientific");
    } else if (type.toLowerCase() === "literary") {
      typeLabel = t("Courses.EditCourses.literary");
    } else {
      typeLabel = type;
    }
  }

  let fullTitle = t("Courses.EditCourses.title");
  if (course) {
    fullTitle += `: ${course}`;
  }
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
        <EditCourseForm />
      </div>
    </section>
  );
}
