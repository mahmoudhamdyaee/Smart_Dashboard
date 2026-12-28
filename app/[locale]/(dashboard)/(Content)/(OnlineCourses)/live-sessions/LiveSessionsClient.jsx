"use client";
import React from "react";
import { useTranslations } from "next-intl";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CircularProgress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import CommonPagination from "@/components/CommonPagination";
import TableEmptyRow from "@/components/TableEmptyRow";
import { Icon } from "@iconify/react";
import { useLiveSessionsHook } from "./hooks/useLiveSessionsHook";
import LiveNowSection from "./components/LiveNowSection";
import LiveSessionsFilters from "./components/LiveSessionsFilters";
import WhatsAppActionButtons from "./components/WhatsAppActionButtons";
import SessionJoinActionButtons from "./components/SessionJoinActionButtons";
import SessionAttendanceButton from "@/components/live-class/SessionAttendanceButton";

export default function LiveSessionsClient() {
  const t = useTranslations("LiveSessions");
  const tAttendance = useTranslations("attendance");
  const tTeachers = useTranslations("Teachers");
  const {
    filters,
    updateFilter,
    resetFilters,
    refreshAll,
    page,
    setPage,
    liveSessions,
    sessions,
    summary,
    pagination,
    loadingLive,
    loading,
    filterOptions,
  } = useLiveSessionsHook();

  // const renderLiveStatusBadge = (row) => {
  //   if (row.is_live || row.live_status === "live") {
  //     return (
  //       <Badge color="success" variant="soft" className="text-[11px]">
  //         {t("status.live")}
  //       </Badge>
  //     );
  //   }
  //   if (row.live_status === "past") {
  //     return (
  //       <Badge color="secondary" variant="soft" className="text-[11px]">
  //         {t("status.past")}
  //       </Badge>
  //     );
  //   }
  //   if (row.live_status === "today") {
  //     return (
  //       <Badge color="warning" variant="soft" className="text-[11px]">
  //         {t("status.today")}
  //       </Badge>
  //     );
  //   }
  //   return (
  //     <Badge color="info" variant="soft" className="text-[11px]">
  //       {t("status.upcoming")}
  //     </Badge>
  //   );
  // };

  return (
    <section className="py-6 space-y-6">
      {/* Page Header & Summary KPIs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <h2 className="text-2xl font-bold text-default-900">{t("title")}</h2>
          <p className="text-sm text-muted-foreground mt-1">{t("subtitle")}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            <span className="text-xs text-muted-foreground">
              {t("summary.liveNow")}:
            </span>
            <b className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
              {summary?.live_count ?? 0}
            </b>
          </div>

          <div className="px-3.5 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center gap-2">
            <Icon
              icon="heroicons:calendar-days"
              className="w-4 h-4 text-amber-600"
            />
            <span className="text-xs text-muted-foreground">
              {t("summary.today")}:
            </span>
            <b className="text-sm font-bold text-amber-600 dark:text-amber-400">
              {summary?.today_count ?? 0}
            </b>
          </div>

          <div className="px-3.5 py-2 rounded-xl bg-primary/10 border border-primary/20 flex items-center gap-2">
            <Icon
              icon="heroicons:queue-list"
              className="w-4 h-4 text-primary"
            />
            <span className="text-xs text-muted-foreground">
              {t("summary.totalMatching")}:
            </span>
            <b className="text-sm font-bold text-primary">
              {summary?.total_matching ?? pagination?.total ?? 0}
            </b>
          </div>
        </div>
      </div>

      {/* Section 1: Currently Live Now */}
      <LiveNowSection
        liveSessions={liveSessions}
        liveCount={summary?.live_count ?? liveSessions.length}
        loading={loadingLive}
      />

      {/* Filters Bar */}
      <LiveSessionsFilters
        filters={filters}
        updateFilter={updateFilter}
        resetFilters={resetFilters}
        refreshAll={refreshAll}
        filterOptions={filterOptions}
      />

      {/* Section 2: All Sessions Paginated Table */}
      <Card>
        <CardHeader className="border-b border-border pb-4">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-base font-bold text-default-900">
              {t("allSection.title")}
            </CardTitle>
            <Badge variant="outline" className="font-mono text-xs">
              {pagination?.total ?? 0}
            </Badge>
          </div>
        </CardHeader>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("table.session")}</TableHead>
                <TableHead>{t("table.subjectAndGrade")}</TableHead>
                <TableHead>{t("table.teacher")}</TableHead>
                <TableHead>{t("table.students")}</TableHead>
                <TableHead>{t("table.dateTime")}</TableHead>
                <TableHead>{tAttendance("column")}</TableHead>
                {/* <TableHead>{t("table.status")}</TableHead> */}
                <TableHead>{t("table.whatsapp")}</TableHead>
                <TableHead>{t("table.joinLinks")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center">
                    <div className="flex justify-center items-center h-[260px]">
                      <CircularProgress
                        value="50"
                        color="primary"
                        loading
                        size="xs"
                        className="w-8 h-8"
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ) : sessions.length === 0 ? (
                <TableEmptyRow colSpan={8} text={t("table.noData")} />
              ) : (
                sessions.map((row) => (
                  <TableRow
                    key={row.uid || `${row.session_type}_${row.id}`}
                    className={row.is_live ? "bg-emerald-500/[0.03]" : ""}
                  >
                    {/* Session & Type */}
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant="outline" className="text-[11px]">
                            {row.session_type_label || row.session_type}
                          </Badge>
                          {row.package_type && (
                            <Badge
                              variant="soft"
                              color="secondary"
                              className="text-[10px]"
                            >
                              {row.package_type}
                            </Badge>
                          )}
                        </div>
                        {row.package_name && (
                          <div className="text-xs font-medium text-default-800">
                            {row.package_name}
                          </div>
                        )}
                        {row.meeting_url && (
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() =>
                              window.open(
                                row.meeting_url,
                                "_blank",
                                "noopener,noreferrer",
                              )
                            }
                            className="h-6 px-1.5 text-[11px] text-primary gap-1"
                          >
                            <Icon
                              icon="heroicons:video-camera"
                              className="w-3.5 h-3.5"
                            />
                            {t("liveSection.joinMeeting")}
                          </Button>
                        )}
                      </div>
                    </TableCell>

                    {/* Subject & Grade */}
                    <TableCell>
                      <div className="font-semibold text-default-900">
                        {row.subject_name || "---"}
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        {[row.grade_name, row.stage_name]
                          .filter(Boolean)
                          .join(" • ") || "---"}
                      </div>
                      {(row.governorate || row.address) && (
                        <div className="text-[11px] text-muted-foreground mt-0.5">
                          {[row.governorate, row.address]
                            .filter(Boolean)
                            .join(" - ")}
                        </div>
                      )}
                    </TableCell>

                    {/* Teacher */}
                    <TableCell>
                      {row.teacher_name ? (
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5 font-medium text-default-800">
                            <span>{row.teacher_name}</span>
                            {(row.is_deleted || row.teacher_is_deleted || row.deleted_at) && (
                              <Badge
                                color="destructive"
                                variant="soft"
                                className="text-[11px] whitespace-nowrap"
                              >
                                {tTeachers("deletedBadge")}
                              </Badge>
                            )}
                          </div>
                          {row.teacher_phone && (
                            <div className="text-xs text-muted-foreground">
                              {row.teacher_phone}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-amber-600 font-medium">
                          {t("table.noTeacher")}
                        </span>
                      )}
                    </TableCell>

                    {/* Student(s) */}
                    <TableCell>
                      <div className="font-medium text-default-800 max-w-[200px] truncate">
                        {row.student_name || "---"}
                      </div>
                      <div className="text-xs text-muted-foreground flex items-center gap-2">
                        {row.student_phone && <span>{row.student_phone}</span>}
                        {Number(row.students_count || 0) > 1 && (
                          <Badge variant="soft" className="text-[10px]">
                            {row.students_count} {t("table.studentsCount")}
                          </Badge>
                        )}
                      </div>
                    </TableCell>

                    {/* Date & Time */}
                    <TableCell className="whitespace-nowrap">
                      <div className="text-xs font-semibold text-default-800">
                        {row.date_formatted || row.date_value || "---"}
                      </div>
                      <div className="text-xs text-primary font-medium mt-0.5">
                        {row.start_time_formatted} - {row.end_time_formatted}
                        {row.hours ? ` (${row.hours} ${t("table.hours")})` : ""}
                      </div>
                    </TableCell>

                    {/* Attendance */}
                    <TableCell>
                      <SessionAttendanceButton
                        attendance={row.attendance}
                        sessionTitle={[
                          row.subject_name || row.package_name,
                          row.date_formatted || row.date_value,
                        ]
                          .filter(Boolean)
                          .join(" • ")}
                      />
                    </TableCell>

                    {/* Status & Payment */}
                    {/* <TableCell>
                      <div className="flex flex-col gap-1 items-start">
                        {renderLiveStatusBadge(row)}
                        {row.payment_status && (
                          <Badge
                            color={
                              row.payment_status === "paid"
                                ? "success"
                                : "destructive"
                            }
                            variant="outline"
                            className="text-[10px]"
                          >
                            {row.payment_status === "paid"
                              ? t("status.paid")
                              : t("status.unpaid")}
                          </Badge>
                        )}
                      </div>
                    </TableCell> */}

                    {/* WhatsApp Actions */}
                    <TableCell>
                      <WhatsAppActionButtons row={row} />
                    </TableCell>

                    {/* Join & Copy Link Actions */}
                    <TableCell>
                      <SessionJoinActionButtons row={row} />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        <div className="pagination my-4">
          <CommonPagination
            pagination={pagination}
            page={page}
            setPage={setPage}
          />
        </div>
      </Card>

      <ToastContainer />
    </section>
  );
}
