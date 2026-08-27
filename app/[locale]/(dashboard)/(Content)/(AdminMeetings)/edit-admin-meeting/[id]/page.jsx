"use client";
import React from "react";
import { useTranslations } from "next-intl";
import AdminMeetingForm from "../../components/AdminMeetingForm";

export default function EditAdminMeetingPage({ params }) {
  const { id } = params;
  const t = useTranslations();

  return (
    <section className="py-6">
      <div className="flex items-center gap-4 mb-8">
        <h3 className="text-2xl font-medium text-default-800">
          {t("AdminMeetings.editMeeting")}
        </h3>
      </div>
      <AdminMeetingForm meetingId={id} />
    </section>
  );
}
