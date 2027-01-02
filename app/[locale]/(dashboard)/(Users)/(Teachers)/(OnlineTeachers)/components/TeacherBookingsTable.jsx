"use client";

import { useState } from "react";
// import Select from "react-select";
import { useTranslations } from "next-intl";
import { useRouter, useSearchParams } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CircularProgress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import TableEmptyRow from "@/components/TableEmptyRow";
import SessionAttendanceButton from "@/components/live-class/SessionAttendanceButton";
import PackageSessionsModal from "./PackageSessionsModal";

export default function TeacherBookingsTable({
  loading,
  data,
  isArchive = false,
}) {
  const t = useTranslations();
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedMonth = searchParams.get("month") || "";
  // const selectedType = searchParams.get("type") || "";

  const [activePackageModal, setActivePackageModal] = useState(null);

  const updateParams = (updates) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, val]) => {
      if (val) params.set(key, val);
      else params.delete(key);
    });
    router.replace(`?${params.toString()}`, { scroll: false });
  };
  const teacher = data?.teacher || {};
  const singleBookings = data?.single_bookings || [];
  const packageBookings = data?.package_bookings || [];
  const supervisedBookings = data?.supervised_bookings || [];
  const bookings = data?.bookings || [];
  const stages = data?.stages;
  const hasStages = Boolean(
    stages && (stages.elementary || stages.middle || stages.high),
  );
  const monthlySummary = Array.isArray(data?.monthly_summary)
    ? data.monthly_summary
    : [];
  const summaryTotals = monthlySummary.reduce(
    (acc, item) => ({
      hours: acc.hours + Number(item.hours || 0),
      netDue: acc.netDue + Number(item.net_due || 0),
    }),
    { hours: 0, netDue: 0 },
  );

  // const typeOptions = [
  //   { value: "", label: t("settlements.filters.allTypes") },
  //   { value: "booking", label: t("settlements.filters.booking") },
  //   { value: "package", label: t("settlements.filters.package") },
  // ];

  // Stage profits data
  const elementary = {
    name: stages?.elementary?.name || t("settlements.table.elementary"),
    hours: stages?.elementary?.hours ?? 0,
    profit: stages?.elementary?.profit ?? 0,
  };
  const middle = {
    name: stages?.middle?.name || t("settlements.table.middle"),
    hours: stages?.middle?.hours ?? 0,
    profit: stages?.middle?.profit ?? 0,
  };
  const high = {
    name: stages?.high?.name || t("settlements.table.high"),
    hours: stages?.high?.hours ?? 0,
    profit: stages?.high?.profit ?? 0,
  };

  return (
    <section className="py-6 space-y-6">
      {/* Teacher Details Card */}
      {loading ? (
        <Card className="p-6 flex justify-center items-center h-[120px]">
          <CircularProgress loading size="xs" className="w-6 h-6 mx-auto" />
        </Card>
      ) : teacher ? (
        <Card className="p-6">
          <h3 className="text-xl font-medium text-default-800 mb-4 border-b pb-2">
            {t("settlements.bookings.teacherDetails")}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="font-semibold text-muted-foreground block mb-1">
                {t("settlements.table.teacherName")}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-medium text-black dark:text-white">
                  {teacher.name || "---"}
                </span>
                {(teacher.is_deleted || teacher.teacher_is_deleted || teacher.deleted_at) && (
                  <Badge
                    color="destructive"
                    variant="soft"
                    className="text-[11px] whitespace-nowrap"
                  >
                    {t("Teachers.deletedBadge")}
                  </Badge>
                )}
              </div>
            </div>
            <div>
              <span className="font-semibold text-muted-foreground block mb-1">
                {t("Teachers.table.phone")}
              </span>
              <span className="font-medium text-black dark:text-white">
                {teacher.phone || "---"}
              </span>
            </div>
            {(teacher.payment_link || teacher.payment_method) && (
              <div>
                <span className="font-semibold text-muted-foreground block mb-1">
                  {t("settlements.table.paymentLink")}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {teacher.payment_link &&
                    (/^https?:\/\//i.test(teacher.payment_link) ||
                    /^[\w.-]+\.[a-z]{2,}(\/.*)?$/i.test(teacher.payment_link) ? (
                      <a
                        href={
                          /^https?:\/\//i.test(teacher.payment_link)
                            ? teacher.payment_link
                            : `https://${teacher.payment_link}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium hover:underline inline-flex items-center gap-1 break-all"
                      >
                        <span>{teacher.payment_link}</span>
                      </a>
                    ) : (
                      <span className="font-medium text-black dark:text-white">
                        {teacher.payment_link}
                      </span>
                    ))}
                  {teacher.payment_method && (
                    <Badge variant="soft" color="info" className="text-xs">
                      {teacher.payment_method}
                    </Badge>
                  )}
                </div>
              </div>
            )}
            <div>
              <span className="font-semibold text-muted-foreground block mb-1">
                {t("settlements.bookings.gender")}
              </span>
              <span className="font-medium text-black dark:text-white">
                {teacher.gender
                  ? t(`settlements.bookings.${teacher.gender.toLowerCase()}`)
                  : "---"}
              </span>
            </div>
          </div>
        </Card>
      ) : null}

      {/* Monthly Archive Strip */}
      {isArchive && monthlySummary.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-default-700">
            {t("settlements.monthlyArchive")}
          </h3>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => updateParams({ month: "" })}
              className={`min-w-[140px] rounded-lg border px-4 py-2.5 text-start transition-colors ${
                !selectedMonth
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-default-200 dark:border-default-800 bg-card hover:bg-default-50 dark:hover:bg-default-900/40"
              }`}
            >
              <div className="text-sm font-bold">
                {t("settlements.filters.allTypes")}
              </div>
              <div className="mt-1 flex items-center justify-between gap-3 text-xs text-muted-foreground">
                <span>
                  {summaryTotals.hours} {t("settlements.hoursShort")}
                </span>
                <span className="font-semibold text-foreground">
                  {summaryTotals.netDue} {t("settlements.currencyEgp")}
                </span>
              </div>
            </button>

            {monthlySummary.map((item) => {
              const isActive = selectedMonth === item.month;
              return (
                <button
                  key={item.month}
                  type="button"
                  onClick={() => updateParams({ month: item.month })}
                  className={`min-w-[140px] rounded-lg border px-4 py-2.5 text-start transition-colors ${
                    isActive
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-default-200 dark:border-default-800 bg-card hover:bg-default-50 dark:hover:bg-default-900/40"
                  }`}
                >
                  <div className="text-sm font-bold">{item.month}</div>
                  <div className="mt-1 flex items-center justify-between gap-3 text-xs text-muted-foreground">
                    <span>
                      {item.hours ?? 0} {t("settlements.hoursShort")}
                    </span>
                    <span className="font-semibold text-foreground">
                      {item.net_due ?? 0} {t("settlements.currencyEgp")}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Financial Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Price / Teaching Profit */}
        <Card className="p-4 flex flex-col justify-between">
          <span className="text-sm font-medium text-muted-foreground">
            {t("settlements.teacher_profit")}
          </span>
          <span className="text-2xl font-bold text-foreground mt-2">
            {data?.teaching_profit ?? 0} {t("settlements.currencyEgp")}
          </span>
        </Card>

        {/* Supervisor Profit (if supervisor or > 0) */}
        {(Number(data?.supervisor_profit) > 0 ||
          (data?.supervised_teachers && data?.supervised_teachers.length > 0) ||
          supervisedBookings.length > 0) && (
          <Card className="p-4 flex flex-col justify-between">
            <span className="text-sm font-medium text-muted-foreground">
              {t("settlements.table.supervisorProfit")}
            </span>
            <span className="text-2xl font-bold text-foreground mt-2">
              {data?.supervisor_profit ?? 0} {t("settlements.currencyEgp")}
            </span>
          </Card>
        )}

        {/* Grand Total Profit */}
        {data?.grand_total_profit !== undefined && (
          <Card className="p-4 flex flex-col justify-between">
            <span className="text-sm font-medium text-muted-foreground">
              {t("settlements.grandTotalProfit")}
            </span>
            <span className="text-2xl font-bold text-foreground mt-2">
              {data.grand_total_profit ?? 0} {t("settlements.currencyEgp")}
            </span>
          </Card>
        )}

        {/* Advance Paid */}
        {data?.advance_paid !== undefined && (
          <Card className="p-4 flex flex-col justify-between">
            <span className="text-sm font-medium text-muted-foreground">
              {t("settlements.table.advancePaid")}
            </span>
            <span className="text-2xl font-bold text-destructive mt-2">
              {data.advance_paid ?? 0} {t("settlements.currencyEgp")}
            </span>
          </Card>
        )}

        {/* Net Due */}
        {data?.net_due !== undefined && (
          <Card className="p-4 flex flex-col justify-between">
            <span className="text-sm font-medium text-muted-foreground">
              {t("settlements.table.netDue")}
            </span>
            <span className="text-2xl font-bold text-green-600 mt-2">
              {data.net_due ?? 0} {t("settlements.currencyEgp")}
            </span>
          </Card>
        )}
      </div>

      {/* Stage Profits Summary (أرباح المراحل الدراسية) */}
      {hasStages && (
        <div className="flex flex-wrap items-center justify-around gap-4 py-3 rounded-lg border border-default-200 dark:border-default-800 bg-default-50/60 dark:bg-default-900/30 text-sm">
          <div className="flex items-center gap-2">
            <span className="font-medium text-muted-foreground">
              {elementary.name}:
            </span>
            <span className="font-bold text-foreground text-base">
              {elementary.profit} {t("settlements.currencyEgp")}
            </span>
          </div>

          <div className="hidden sm:block h-4 w-px bg-default-200 dark:bg-default-700" />

          <div className="flex items-center gap-2">
            <span className="font-medium text-muted-foreground">
              {middle.name}:
            </span>
            <span className="font-bold text-foreground text-base">
              {middle.profit} {t("settlements.currencyEgp")}
            </span>
          </div>

          <div className="hidden sm:block h-4 w-px bg-default-200 dark:bg-default-700" />

          <div className="flex items-center gap-2">
            <span className="font-medium text-muted-foreground">
              {high.name}:
            </span>
            <span className="font-bold text-foreground text-base">
              {high.profit} {t("settlements.currencyEgp")}
            </span>
          </div>
        </div>
      )}

      {/* ================== الجدول الأول: جدول الحجوزات الفردية ================== */}
      {!isArchive && (
        <Card>
          <div className="p-4 border-b flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h3 className="text-xl font-medium text-default-800">
              {t("settlements.singleBookingsTitle")}
            </h3>

            <div className="flex flex-wrap items-center gap-2">
              {/* <div className="w-44">
                  <Select
                    name="type"
                    className="react-select"
                    classNamePrefix="select"
                    placeholder={t("settlements.filters.settlementType")}
                    options={typeOptions}
                    value={
                      typeOptions.find((opt) => opt.value === selectedType) ||
                      typeOptions[0]
                    }
                    onChange={(val) =>
                      updateParams({ type: val ? val.value : "" })
                    }
                  />
                </div> */}
              <div className="relative flex items-center">
                <Input
                  type="month"
                  value={selectedMonth}
                  onChange={(e) => updateParams({ month: e.target.value })}
                  className="w-auto min-w-[180px]"
                />
              </div>
            </div>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("settlements.table.userName")}</TableHead>
                <TableHead>{t("Teachers.table.phone")}</TableHead>
                <TableHead>{t("settlements.table.date")}</TableHead>
                <TableHead>{t("settlements.table.time")}</TableHead>
                <TableHead>{t("settlements.table.hours")}</TableHead>
                <TableHead>{t("settlements.table.grade")}</TableHead>
                <TableHead>{t("settlements.table.course")}</TableHead>
                <TableHead>{t("settlements.table.salary")}</TableHead>
                <TableHead>{t("attendance.column")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center h-[200px]">
                    <CircularProgress
                      loading
                      size="xs"
                      className="w-6 h-6 mx-auto"
                    />
                  </TableCell>
                </TableRow>
              ) : singleBookings.length === 0 ? (
                <TableEmptyRow
                  colSpan={9}
                  text={t("settlements.noBookings")}
                  className="h-[150px] py-0"
                />
              ) : (
                singleBookings.map((item, index) => (
                  <TableRow key={item.id || index}>
                    <TableCell className="font-medium">
                      {item.student_name || item.user || "---"}
                    </TableCell>
                    <TableCell>
                      {item.student_phone || item.phone || "---"}
                    </TableCell>
                    <TableCell>{item.date || "---"}</TableCell>
                    <TableCell>
                      {item.time ||
                        (item.from_time && item.to_time
                          ? `${item.from_time} - ${item.to_time}`
                          : item.start_time || "---")}
                    </TableCell>
                    <TableCell>{item.hours ?? 1}</TableCell>
                    <TableCell>{item.grade || "---"}</TableCell>
                    <TableCell className="font-medium">
                      {item.course_name || item.course || item.subject || "---"}
                    </TableCell>
                    <TableCell className="font-semibold">
                      {item.teacher_profit ?? item.salary ?? 0}{" "}
                      {t("settlements.currencyEgp")}
                      {item.paid_amount_kwd !== undefined &&
                        item.paid_amount_kwd !== null && (
                          <span className="block text-xs font-normal text-muted-foreground">
                            {item.paid_amount_kwd} {t("settlements.currencyKwd")}
                          </span>
                        )}
                    </TableCell>
                    <TableCell>
                      <SessionAttendanceButton
                        attendance={item.attendance}
                        sessionTitle={[
                          item.course_name || item.course || item.subject,
                          item.date,
                        ]
                          .filter(Boolean)
                          .join(" • ")}
                      />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* ================== الجدول الثاني: جدول الباقات ================== */}
      {!isArchive && (
        <Card>
          <div className="p-4 border-b flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h3 className="text-xl font-medium text-default-800">
              {t("settlements.packageBookingsTitle")}
            </h3>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("settlements.table.userName")}</TableHead>
                <TableHead>{t("Teachers.table.phone")}</TableHead>
                <TableHead>{t("settlements.table.grade")}</TableHead>
                <TableHead>{t("settlements.table.course")}</TableHead>
                <TableHead>{t("settlements.table.executedSessions")}</TableHead>
                <TableHead>{t("settlements.table.futureSessions")}</TableHead>
                <TableHead>{t("settlements.table.salary")}</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center h-[200px]">
                    <CircularProgress
                      loading
                      size="xs"
                      className="w-6 h-6 mx-auto"
                    />
                  </TableCell>
                </TableRow>
              ) : packageBookings.length === 0 ? (
                <TableEmptyRow
                  colSpan={8}
                  text={t("settlements.noBookings")}
                  className="h-[150px] py-0"
                />
              ) : (
                packageBookings.map((item, index) => (
                  <TableRow key={item.id || index}>
                    <TableCell className="font-medium">
                      {item.student_name || item.user || "---"}
                    </TableCell>
                    <TableCell>
                      {item.student_phone || item.phone || "---"}
                    </TableCell>
                    <TableCell>{item.grade || "---"}</TableCell>
                    <TableCell className="font-medium">
                      {item.course_name || item.course || item.subject || "---"}
                    </TableCell>
                    <TableCell>
                      {item.executed_sessions_count ??
                        (item.executed_sessions
                          ? item.executed_sessions.length
                          : 0)}
                    </TableCell>
                    <TableCell>
                      {item.future_sessions_count ??
                        (item.future_sessions
                          ? item.future_sessions.length
                          : 0)}
                    </TableCell>
                    <TableCell className="font-semibold">
                      {item.teacher_profit ?? item.salary ?? 0}{" "}
                      {t("settlements.currencyEgp")}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setActivePackageModal(item)}
                      >
                        {t("settlements.table.viewSessions")}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* ================== الجدول الثالث: جدول الإشراف ================== */}
      {!isArchive && supervisedBookings.length > 0 && (
        <Card>
          <div className="p-4 border-b flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h3 className="text-xl font-medium text-default-800">
              {t("settlements.supervisedBookingsTitle")}
            </h3>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("settlements.table.teacherName")}</TableHead>
                <TableHead>{t("settlements.table.userName")}</TableHead>
                <TableHead>{t("Teachers.table.phone")}</TableHead>
                <TableHead>{t("settlements.table.grade")}</TableHead>
                <TableHead>{t("settlements.table.course")}</TableHead>
                <TableHead>{t("settlements.table.executedSessions")}</TableHead>
                <TableHead>{t("settlements.table.futureSessions")}</TableHead>
                <TableHead>{t("settlements.table.supervisorProfit")}</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center h-[200px]">
                    <CircularProgress
                      loading
                      size="xs"
                      className="w-6 h-6 mx-auto"
                    />
                  </TableCell>
                </TableRow>
              ) : (
                supervisedBookings.map((item, index) => {
                  const hasSessions =
                    (item.executed_sessions &&
                      item.executed_sessions.length > 0) ||
                    (item.future_sessions && item.future_sessions.length > 0);

                  return (
                    <TableRow key={item.id || index}>
                      <TableCell className="font-medium">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span>{item.teacher || "---"}</span>
                          {(item.is_deleted || item.teacher_is_deleted || item.deleted_at) && (
                            <Badge
                              color="destructive"
                              variant="soft"
                              className="text-[11px] whitespace-nowrap"
                            >
                              {t("Teachers.deletedBadge")}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {item.student_name || item.user || "---"}
                      </TableCell>
                      <TableCell>
                        {item.student_phone || item.phone || "---"}
                      </TableCell>
                      <TableCell>{item.grade || "---"}</TableCell>
                      <TableCell className="font-medium">
                        {item.course_name || item.course || item.subject || "---"}
                      </TableCell>
                      <TableCell>
                        {item.executed_sessions_count ??
                          (item.executed_sessions
                            ? item.executed_sessions.length
                            : 0)}
                      </TableCell>
                      <TableCell>
                        {item.future_sessions_count ??
                          (item.future_sessions
                            ? item.future_sessions.length
                            : 0)}
                      </TableCell>
                      <TableCell className="font-semibold">
                        {item.paid_amount_kwd ?? 0} {t("settlements.currencyKwd")}
                      </TableCell>
                      <TableCell>
                        {hasSessions && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setActivePackageModal(item)}
                          >
                            {t("settlements.table.viewSessions")}
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </Card>
      )}
      {isArchive && (
        <Card>
          <div className="p-4 border-b flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h3 className="text-xl font-medium text-default-800">
              {t("settlements.bookings.title")}
            </h3>
            <div className="relative flex items-center">
              <Input
                type="month"
                value={selectedMonth}
                onChange={(e) => updateParams({ month: e.target.value })}
                className="w-auto min-w-[180px]"
              />
            </div>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("settlements.table.date")}</TableHead>
                <TableHead>{t("settlements.table.hours")}</TableHead>
                <TableHead>{t("settlements.table.grade")}</TableHead>
                <TableHead>{t("settlements.table.course")}</TableHead>
                <TableHead>{t("settlements.table.type")}</TableHead>
                <TableHead>{t("settlements.table.userName")}</TableHead>
                <TableHead>{t("settlements.table.salary")}</TableHead>
                <TableHead>{t("attendance.column")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center h-[200px]">
                    <CircularProgress
                      loading
                      size="xs"
                      className="w-6 h-6 mx-auto"
                    />
                  </TableCell>
                </TableRow>
              ) : bookings?.length === 0 ? (
                <TableEmptyRow
                  colSpan={9}
                  text={t("settlements.noData")}
                  className="h-[200px] py-0"
                />
              ) : (
                bookings.map((item, index) => {
                  const hasPackageSessions =
                    (Array.isArray(item.executed_sessions) &&
                      item.executed_sessions.length > 0) ||
                    (Array.isArray(item.future_sessions) &&
                      item.future_sessions.length > 0);
                  const isPackageRow =
                    item.booking_type === "package" || hasPackageSessions;

                  return (
                    <TableRow key={item.id || index}>
                      <TableCell>{item.date || "---"}</TableCell>
                      <TableCell>{item.hours || 0}</TableCell>
                      <TableCell>{item.grade || "---"}</TableCell>
                      <TableCell className="font-medium">
                        {item.course_name || item.course || "---"}
                      </TableCell>
                      <TableCell>{item.type || "---"}</TableCell>
                      <TableCell className="font-medium">
                        {item.user || "---"}
                      </TableCell>
                      <TableCell className="font-semibold">
                        {item.salary ?? 0} {t("settlements.currencyEgp")}
                      </TableCell>
                      <TableCell>
                        {isPackageRow ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setActivePackageModal(item)}
                          >
                            {t("settlements.table.viewSessions")}
                          </Button>
                        ) : (
                          <SessionAttendanceButton
                            attendance={item.attendance}
                            sessionTitle={[
                              item.course_name || item.course,
                              item.date,
                            ]
                              .filter(Boolean)
                              .join(" • ")}
                          />
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* Package & Supervised Sessions Modal */}
      <PackageSessionsModal
        isOpen={Boolean(activePackageModal)}
        onClose={() => setActivePackageModal(null)}
        packageData={activePackageModal}
      />
    </section>
  );
}
