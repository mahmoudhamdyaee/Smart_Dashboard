"use client";
import React from "react";
import { useTranslations } from "next-intl";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CircularProgress } from "@/components/ui/progress";
import { Icon } from "@iconify/react";
import WhatsAppActionButtons from "./WhatsAppActionButtons";
import SessionJoinActionButtons from "./SessionJoinActionButtons";
import SessionAttendanceButton from "@/components/live-class/SessionAttendanceButton";

export default function LiveNowSection({
  liveSessions = [],
  liveCount = 0,
  loading = false,
}) {
  const t = useTranslations("LiveSessions");
  const tAttendance = useTranslations("attendance");
  const tTeachers = useTranslations("Teachers");

  return (
    <Card className="border-emerald-500/30 bg-emerald-500/[0.02] shadow-sm">
      <CardHeader className="border-b border-border pb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
            </span>
            <CardTitle className="text-base sm:text-lg font-bold text-default-900">
              {t("liveSection.title")}
            </CardTitle>
            <Badge color="success" variant="soft" className="font-bold">
              {liveCount}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-5">
        {loading ? (
          <div className="flex justify-center items-center h-32">
            <CircularProgress
              value="50"
              color="primary"
              loading
              size="xs"
              className="w-7 h-7"
            />
          </div>
        ) : liveSessions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-muted-foreground gap-2">
            <Icon
              icon="heroicons:video-camera-slash"
              className="w-9 h-9 opacity-50"
            />
            <p className="text-sm font-medium">{t("liveSection.empty")}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {liveSessions.map((row) => (
              <div
                key={row.uid || `${row.session_type}_${row.id}`}
                className="rounded-xl border border-emerald-500/30 bg-card p-4 flex flex-col justify-between gap-3 shadow-xs hover:shadow-md transition-shadow"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge color="success" variant="soft" className="text-[11px]">
                        {t("status.live")}
                      </Badge>
                      <Badge variant="outline" className="text-[11px]">
                        {row.session_type_label || row.session_type}
                      </Badge>
                    </div>
                    <span className="text-xs font-semibold text-primary whitespace-nowrap">
                      {row.start_time_formatted} - {row.end_time_formatted}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-bold text-sm text-default-900 line-clamp-1">
                      {row.subject_name || row.package_name || "---"}
                    </h4>
                    {(row.package_name || row.grade_name || row.stage_name) && (
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                        {[row.package_name, row.grade_name, row.stage_name]
                          .filter(Boolean)
                          .join(" • ")}
                      </p>
                    )}
                  </div>

                  <div className="text-xs space-y-1 pt-1 border-t border-border/60">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-muted-foreground">
                        {t("table.teacher")}:
                      </span>
                      <span className="flex items-center gap-1.5 font-medium text-default-800 min-w-0">
                        <span className="truncate">
                          {row.teacher_name || t("table.noTeacher")}
                        </span>
                        {(row.is_deleted || row.teacher_is_deleted || row.deleted_at) && (
                          <Badge
                            color="destructive"
                            variant="soft"
                            className="text-[10px] shrink-0 whitespace-nowrap"
                          >
                            {tTeachers("deletedBadge")}
                          </Badge>
                        )}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-muted-foreground">
                        {t("table.students")}:
                      </span>
                      <span className="font-medium text-default-800 truncate">
                        {row.student_name || "---"}
                        {Number(row.students_count || 0) > 1
                          ? ` (${row.students_count})`
                          : ""}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <span className="text-muted-foreground">
                        {tAttendance("column")}:
                      </span>
                      <SessionAttendanceButton
                        attendance={row.attendance}
                        sessionTitle={[
                          row.subject_name || row.package_name,
                          row.start_time_formatted && row.end_time_formatted
                            ? `${row.start_time_formatted} - ${row.end_time_formatted}`
                            : null,
                        ]
                          .filter(Boolean)
                          .join(" • ")}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2 pt-2 border-t border-border/60">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <WhatsAppActionButtons row={row} />
                    {row.meeting_url && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          window.open(
                            row.meeting_url,
                            "_blank",
                            "noopener,noreferrer"
                          )
                        }
                        className="h-8 px-2.5 text-xs gap-1"
                      >
                        <Icon icon="heroicons:video-camera" className="w-3.5 h-3.5" />
                        {t("liveSection.joinMeeting")}
                      </Button>
                    )}
                  </div>
                  <SessionJoinActionButtons row={row} />
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
