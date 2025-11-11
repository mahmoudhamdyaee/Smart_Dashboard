"use client";
import React from "react";
import { useTranslations } from "next-intl";
import EditPrivateClassForm from "./EditPrivateClassForm";
import { usePrivateSubjectsHook } from "../../hooks/usePrivateSubjectsHook";
import { useParams } from "next/navigation";
import { useEffect } from "react";
import { CircularProgress } from "@/components/ui/progress";

export default function EditPrivateClass() {
  const t = useTranslations();
  const { id } = useParams();
  const { currentData, getCurrentData, loading } = usePrivateSubjectsHook();

  useEffect(() => {
    getCurrentData(id);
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
            {currentData?.name} - {currentData?.grade_name}
          </div>
          <div className="form_container w-[90%] md:w-[50%] mx-auto min-h-[50vh]">
            <EditPrivateClassForm currentData={currentData} />
          </div>
        </>
      )}
    </section>
  );
}

