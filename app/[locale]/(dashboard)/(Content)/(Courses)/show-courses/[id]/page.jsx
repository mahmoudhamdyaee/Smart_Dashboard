"use client";
import React from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Icon } from "@iconify/react";
import { useRouter } from "next/navigation";
import CoursesTable from "./CoursesTable";

export default function ShowGrades({ params, searchParams }) {
  const t = useTranslations();
  const router = useRouter();
  const locale = params.locale;
  const gradeId = params.id;

  return (
    <section className="py-6">
      <div className="flex items-center justify-between py-8">
        <div className="text-2xl font-medium text-default-800">
          {searchParams.title}
        </div>
        <Button
          onClick={() =>
            router.push(
              `/${locale}/store-course?grade_id=${gradeId}&title=${encodeURIComponent(
                searchParams?.title || ""
              )}`
            )
          }
          className="flex items-center gap-2"
        >
          <Icon icon="heroicons:plus" className="h-5 w-5" />
          {t("Courses.table.addCourse")}
        </Button>
      </div>
      <CoursesTable locale={locale} />
    </section>
  );
}
