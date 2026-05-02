import React from "react";
import { useTranslations } from "next-intl";
import SuperTeacherDetails from "./SuperTeacherDetails";

export default function Page() {
  const t = useTranslations();
  return (
    <section className="py-6">
      <div className="text-2xl font-medium text-default-800 py-8">
        {t("SuperTeachers.ShowSuperTeachers.detailsTitle")}
      </div>
      <SuperTeacherDetails />
    </section>
  );
}