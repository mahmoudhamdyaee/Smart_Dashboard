import React from "react";
import { useTranslations } from "next-intl";
import StoreBookTeacherForm from "./StoreBookTeacherForm";

export default function StoreBookTeacher() {
  const t = useTranslations();
  return (
    <section className="py-6">
      <div className="text-2xl font-medium text-default-800 py-8">
        {t("BookTeachers.StoreBookTeachers.title")}
      </div>
      <div className="form_container w-[90%] md:w-[50%] mx-auto min-h-[50vh]">
        <StoreBookTeacherForm />
      </div>
    </section>
  );
}
