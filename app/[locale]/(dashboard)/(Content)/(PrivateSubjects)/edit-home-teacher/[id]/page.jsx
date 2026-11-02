"use client";
import React, { useEffect } from "react";
import { useTranslations } from "next-intl";
import EditHomeTeacherForm from "./EditHomeTeacherForm";
import { useHomeTeachersHook } from "../../hooks/useHomeTeachersHook";
import { useParams } from "next/navigation";
import { CircularProgress } from "@/components/ui/progress";

export default function EditHomeTeacherPage() {
  const t = useTranslations();
  const { id } = useParams();
  const { currentTeacher, getTeacherById, loading } = useHomeTeachersHook();

  useEffect(() => {
    if (id) {
      getTeacherById(id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  return (
    <section className="py-6">
      {loading ? (
        <div className="flex justify-center items-center h-[200px]">
          <CircularProgress
            value="50"
            color="primary"
            loading
            size="xs"
            className="w-8 h-8"
          />
        </div>
      ) : (
        <>
          <div className="text-2xl font-medium text-default-800 py-8">
            {t("HomeTeachers.editTeacher")}: {currentTeacher?.name}
          </div>
          <div className="form_container w-[90%] md:w-[60%] mx-auto min-h-[50vh]">
            <EditHomeTeacherForm initialData={currentTeacher} />
          </div>
        </>
      )}
    </section>
  );
}

