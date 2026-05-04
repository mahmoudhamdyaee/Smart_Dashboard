"use client";
import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useSuperTeacherDetailsHook } from "../../hooks/useSuperTeacherDetailsHook";
import { CircularProgress } from "@/components/ui/progress";
import { useTranslations } from "next-intl";
import { Tabs } from "@/components/ui/tabs";
import TeacherProfile from "./components/TeacherProfile";
import CoursesTabsList from "./components/CoursesTabsList";
import CoursesTabsContent from "./components/CoursesTabsContent";

export default function SuperTeacherDetails() {
  const { teacherId } = useParams();
  const { teacherDetails, getTeacherDetails, loading } = useSuperTeacherDetailsHook();
  const t = useTranslations();
  const [activeCourseId, setActiveCourseId] = useState(null);

  useEffect(() => {
    if (teacherId) {
      getTeacherDetails(teacherId);
    }
  }, [teacherId]);

  useEffect(() => {
    if (teacherDetails?.courses?.length > 0 && !activeCourseId) {
      setActiveCourseId(teacherDetails.courses[0].id.toString());
    }
  }, [teacherDetails]);

  if (loading && !teacherDetails) {
    return (
      <div className="flex justify-center items-center h-[50vh]">
        <CircularProgress value={16} loading size="lg" />
      </div>
    );
  }

  if (!teacherDetails) {
    return (
      <div className="text-center py-20 text-default-500 text-lg">
        {t("SuperTeachers.ShowSuperTeachers.noDataFound")}
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-20">
      <TeacherProfile teacherDetails={teacherDetails} />

      <div className="space-y-6">
        <h2 className="text-2xl px-1 font-bold">
          {t("SuperTeachers.ShowSuperTeachers.coursesTitle")}
        </h2>
        
        <Tabs value={activeCourseId} onValueChange={setActiveCourseId} className="w-full">
          <div className="flex items-center justify-between mb-6">
            <CoursesTabsList courses={teacherDetails?.courses} />
          </div>

          <CoursesTabsContent courses={teacherDetails?.courses} />
        </Tabs>
      </div>
    </div>
  );
}
