"use client";
import React from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Icon } from "@iconify/react";

export default function WhatsAppActionButtons({ row, compact = false }) {
  const t = useTranslations("LiveSessions");

  const openWhatsApp = (url) => {
    if (!url) return;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const students = Array.isArray(row?.students) ? row.students : [];
  const isGroup = Number(row?.students_count || 0) > 1 && students.length > 1;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Teacher WhatsApp */}
      {row?.teacher_whatsapp_url ? (
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => openWhatsApp(row.teacher_whatsapp_url)}
          className="h-8 px-2.5 text-xs border-emerald-500/40 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/10 gap-1.5 hover:text-black/80"
        >
          <Icon icon="logos:whatsapp-icon" className="w-3.5 h-3.5" />
          {!compact && <span>{t("whatsapp.messageTeacher")}</span>}
        </Button>
      ) : (
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled
          className="h-8 px-2.5 text-xs opacity-40 gap-1.5"
        >
          <Icon icon="logos:whatsapp-icon" className="w-3.5 h-3.5" />
          {!compact && <span>{t("whatsapp.messageTeacher")}</span>}
        </Button>
      )}

      {/* Student WhatsApp (Single vs Group Dropdown) */}
      {isGroup ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-8 px-2.5 text-xs border-sky-500/40 text-sky-700 dark:text-sky-400 hover:bg-sky-500/10 gap-1.5"
            >
              <Icon icon="logos:whatsapp-icon" className="w-3.5 h-3.5" />
              <span>
                {t("whatsapp.messageStudent")} ({students.length})
              </span>
              <Icon icon="heroicons:chevron-down" className="w-3.5 h-3.5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            <DropdownMenuLabel className="text-xs">
              {t("whatsapp.selectStudent")}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {students.map((student, idx) => (
              <DropdownMenuItem
                key={student.id || idx}
                disabled={!student.whatsapp_url}
                onClick={() => openWhatsApp(student.whatsapp_url)}
                className="cursor-pointer flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-xs font-medium truncate">
                    {student.name || "---"}
                  </div>
                  {student.phone && (
                    <div className="text-[11px] text-muted-foreground">
                      {student.phone}
                    </div>
                  )}
                </div>
                <Icon
                  icon="logos:whatsapp-icon"
                  className="w-4 h-4 shrink-0"
                />
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : row?.student_whatsapp_url ? (
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => openWhatsApp(row.student_whatsapp_url)}
          className="h-8 px-2.5 text-xs border-sky-500/40 text-sky-700 dark:text-sky-400 hover:bg-sky-500/10 gap-1.5 hover:text-black/80"
        >
          <Icon icon="logos:whatsapp-icon" className="w-3.5 h-3.5" />
          {!compact && <span>{t("whatsapp.messageStudent")}</span>}
        </Button>
      ) : (
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled
          className="h-8 px-2.5 text-xs opacity-40 gap-1.5"
        >
          <Icon icon="logos:whatsapp-icon" className="w-3.5 h-3.5" />
          {!compact && <span>{t("whatsapp.messageStudent")}</span>}
        </Button>
      )}
    </div>
  );
}
