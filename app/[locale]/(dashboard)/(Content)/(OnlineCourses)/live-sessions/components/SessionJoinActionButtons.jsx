"use client";
import React from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Icon } from "@iconify/react";
import { toast } from "react-toastify";

export default function SessionJoinActionButtons({ row }) {
  const t = useTranslations("LiveClassActions");

  const hasAnyLink =
    Boolean(row?.admin_join_url) ||
    Boolean(row?.teacher_join_url) ||
    Boolean(row?.student_join_url);

  if (!hasAnyLink) return null;

  const handleCopy = async (url, successMessage) => {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      toast.success(successMessage);
    } catch {
      toast.error(t("errorGenerating"));
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {row?.admin_join_url && (
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() =>
            window.open(row.admin_join_url, "_blank", "noopener,noreferrer")
          }
          className="h-8 px-2.5 text-xs border-primary/40 text-primary hover:bg-primary/10 gap-1.5"
        >
          <Icon icon="heroicons:video-camera" className="w-3.5 h-3.5" />
          <span>{t("joinAsAdmin")}</span>
        </Button>
      )}

      {row?.teacher_join_url && (
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() =>
            handleCopy(row.teacher_join_url, t("copyTeacherSuccess"))
          }
          className="h-8 px-2.5 text-xs border-amber-500/40 text-amber-700 dark:text-amber-400 hover:bg-amber-500/10 gap-1.5"
        >
          <Icon icon="heroicons:clipboard-document" className="w-3.5 h-3.5" />
          <span>{t("copyTeacherLink")}</span>
        </Button>
      )}

      {row?.student_join_url && (
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() =>
            handleCopy(row.student_join_url, t("copyStudentSuccess"))
          }
          className="h-8 px-2.5 text-xs border-indigo-500/40 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/10 gap-1.5"
        >
          <Icon icon="heroicons:clipboard-document" className="w-3.5 h-3.5" />
          <span>{t("copyStudentLink")}</span>
        </Button>
      )}
    </div>
  );
}
