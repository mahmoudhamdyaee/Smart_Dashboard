"use client";
import React from "react";
import { useTranslations } from "next-intl";
import StoreHomeTeacherForm from "./StoreHomeTeacherForm";

export default function StoreHomeTeacherPage() {
  const t = useTranslations();
  return (
    <section className="py-6">
      <div className="text-2xl font-medium text-default-800 py-8">
        {t("HomeTeachers.addTeacher")}
      </div>
      <div className="form_container w-[90%] md:w-[60%] mx-auto min-h-[50vh]">
        <StoreHomeTeacherForm />
      </div>
    </section>
  );
}

