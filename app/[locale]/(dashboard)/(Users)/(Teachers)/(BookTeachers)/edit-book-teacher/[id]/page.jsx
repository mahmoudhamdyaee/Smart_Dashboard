import React from "react";
import { useTranslations } from "next-intl";
import EditBookTeacherForm from "./EditBookTeacherForm";

export default function EditBookTeacher() {
  const t = useTranslations();
  return (
    <section className="py-6">
      <div className="text-2xl font-medium text-default-800 py-8">
        {t("BookTeachers.EditBookTeachers.title")}
      </div>
      <div className="form_container w-[90%] md:w-[50%] mx-auto min-h-[50vh]">
        <EditBookTeacherForm />
      </div>
    </section>
  );
}
