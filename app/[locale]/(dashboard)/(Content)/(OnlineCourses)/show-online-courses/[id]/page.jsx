"use client";
import React from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Icon } from "@iconify/react";
import { useRouter } from "next/navigation";
import CoursesTable from "./CoursesTable";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function ShowOnlineCourses({ params, searchParams }) {
  const t = useTranslations();
  const router = useRouter();
  const locale = params.locale;
  const onlineGradeId = params.id;
  const type = searchParams?.type;
  const title = searchParams?.title || "";

  return (
    <section className="py-6">
      <div className="flex items-center justify-between py-8">
        <div className="text-2xl font-medium text-default-800">{title}</div>
        <Can permission={permissions.onlineCourses.create}>
          <Button
            onClick={() =>
              router.push(
                `/${locale}/store-online-course?online_grade_id=${onlineGradeId}&title=${encodeURIComponent(
                  title
                )}${type ? `&type=${encodeURIComponent(type)}` : ""}${
                  searchParams?.stage_id
                    ? `&stage_id=${encodeURIComponent(searchParams.stage_id)}`
                    : ""
                }`
              )
            }
            className="flex items-center gap-2"
          >
            <Icon icon="heroicons:plus" className="h-5 w-5" />
            {t("Courses.table.addCourse")}
          </Button>
        </Can>
      </div>
      <CoursesTable locale={locale} />
    </section>
  );
}
