import React from "react";
import { useTranslations } from "next-intl";
import EditExamForm from "./EditExamForm";

export default function EditExam() {
  const t = useTranslations();
  return (
    <section className="py-6">
      <div className="text-2xl font-medium text-default-800 py-8">
        {t("Exams.EditExams.title")}
      </div>
      <div className="form_container w-[90%] md:w-[50%] mx-auto min-h-[50vh]">
        <EditExamForm />
      </div>
    </section>
  );
}
