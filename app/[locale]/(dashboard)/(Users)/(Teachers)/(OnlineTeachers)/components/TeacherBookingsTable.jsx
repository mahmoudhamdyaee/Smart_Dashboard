"use client";

import Select from "react-select";

import { useTranslations } from "next-intl";
import { useRouter, useSearchParams } from "next/navigation";
import { format } from "date-fns";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CircularProgress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function TeacherBookingsTable({
  loading,
  teacher,
  bookings,
  summary,
  isArchive = false,
}) {
  const t = useTranslations();
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedMonth = searchParams.get("month") || "";
  const selectedType = searchParams.get("type") || "";

  const updateParams = (updates) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, val]) => {
      if (val) params.set(key, val);
      else params.delete(key);
    });
    router.replace(`?${params.toString()}`, { scroll: false });
  };

  const isBookingPassed = (item) => {
    if (item?.is_passed !== undefined) return Boolean(item.is_passed);
    if (item?.status === "completed" || item?.status === "finished")
      return true;
    if (!item?.date && !item?.date_value) return false;

    try {
      const rawDate = item.date_value || item.date;
      const rawTime = item.end_time || item.start_time || item.time || "23:59";
      const dateObj = new Date(`${rawDate} ${rawTime}`);
      return !isNaN(dateObj.getTime()) && dateObj < new Date();
    } catch {
      return false;
    }
  };

  const typeOptions = [
    { value: "", label: t("settlements.filters.allTypes") },
    { value: "booking", label: t("settlements.filters.booking") },
    { value: "package", label: t("settlements.filters.package") },
  ];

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
              <span className="font-medium text-black dark:text-white">
                {teacher.name || "---"}
              </span>
            </div>
            {teacher.payment_link && (
              <div>
                <span className="font-semibold text-muted-foreground block mb-1">
                  {t("settlements.table.paymentLink")}
                </span>
                {/^https?:\/\//i.test(teacher.payment_link) || /^[\w.-]+\.[a-z]{2,}(\/.*)?$/i.test(teacher.payment_link) ? (
                  <a
                    href={/^https?:\/\//i.test(teacher.payment_link) ? teacher.payment_link : `https://${teacher.payment_link}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-primary hover:underline inline-flex items-center gap-1 break-all"
                  >
                    <span>{teacher.payment_link}</span>
                    <svg
                      className="w-3.5 h-3.5 inline-block shrink-0"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                      />
                    </svg>
                  </a>
                ) : (
                  <span className="font-medium text-black dark:text-white">
                    {teacher.payment_link}
                  </span>
                )}
              </div>
            )}
            {/* <div>
              <span className="font-semibold text-muted-foreground block mb-1">
                {t("settlements.bookings.email")}
              </span>
              <span className="font-medium text-black dark:text-white">
                {teacher.email || "---"}
              </span>
            </div> */}
            <div>
              <span className="font-semibold text-muted-foreground block mb-1">
                {t("Teachers.table.phone")}
              </span>
              <span className="font-medium text-black dark:text-white">
                {teacher.phone || "---"}
              </span>
            </div>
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

      {/* Financial Summary */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Price / Teaching Profit */}
          <Card className="p-4 flex flex-col justify-between">
            <span className="text-sm font-medium text-muted-foreground">
              {t("settlements.totalPrice")}
            </span>
            <span className="text-2xl font-bold text-foreground mt-2">
              {summary.total_price ?? summary.teaching_profit ?? 0}
            </span>
          </Card>

          {/* Supervisor Profit (if supervisor or > 0) */}
          {(Number(summary.supervisor_profit) > 0 ||
            (summary.supervised_teachers &&
              summary.supervised_teachers.length > 0)) && (
            <Card className="p-4 flex flex-col justify-between">
              <span className="text-sm font-medium text-muted-foreground">
                {t("settlements.table.supervisorProfit") ||
                  t("settlements.supervisorProfit")}
              </span>
              <span className="text-2xl font-bold text-foreground mt-2">
                {summary.supervisor_profit ?? 0}
              </span>
            </Card>
          )}

          {/* Grand Total Profit */}
          {summary.grand_total_profit !== undefined && (
            <Card className="p-4 flex flex-col justify-between">
              <span className="text-sm font-medium text-muted-foreground">
                {t("settlements.grandTotalProfit") || "الإجمالي الكلي"}
              </span>
              <span className="text-2xl font-bold text-foreground mt-2">
                {summary.grand_total_profit ?? 0}
              </span>
            </Card>
          )}

          {/* Advance Paid */}
          {summary.advance_paid !== undefined && (
            <Card className="p-4 flex flex-col justify-between">
              <span className="text-sm font-medium text-muted-foreground">
                {t("settlements.table.advancePaid") || "السلفة"}
              </span>
              <span className="text-2xl font-bold text-destructive mt-2">
                {summary.advance_paid ?? 0}
              </span>
            </Card>
          )}

          {/* Net Due */}
          {summary.net_due !== undefined && (
            <Card className="p-4 flex flex-col justify-between">
              <span className="text-sm font-medium text-muted-foreground">
                {t("settlements.table.netDue") || "الصافي المستحق"}
              </span>
              <span className="text-2xl font-bold text-green-600 mt-2">
                {summary.net_due ?? 0}
              </span>
            </Card>
          )}
        </div>
      )}

      {/* Bookings Card */}
      <Card>
        <div className="p-4 border-b flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h3 className="text-xl font-medium text-default-800">
            {t("settlements.bookings.title")}
          </h3>

          {!isArchive && (
            <div className="flex flex-wrap items-center gap-2">
              <div className="w-44">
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
              </div>
              <div className="relative flex items-center">
                <Input
                  type="month"
                  value={selectedMonth}
                  onChange={(e) => updateParams({ month: e.target.value })}
                  className="w-auto min-w-[180px]"
                />
                {selectedMonth && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 absolute end-1 text-muted-foreground hover:text-foreground"
                    onClick={() => updateParams({ month: "" })}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          )}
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
            ) : bookings?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center">
                  <div className="flex justify-center items-center h-[200px] text-muted-foreground">
                    {t("settlements.noData")}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              bookings.map((item, index) => {
                const passed = isBookingPassed(item);

                return (
                  <TableRow key={item.id || index}>
                    <TableCell>{item.date || "---"}</TableCell>
                    <TableCell>{item.hours || 0}</TableCell>
                    <TableCell>{item.grade || "---"}</TableCell>
                    <TableCell className="font-medium">
                      {item.course || "---"}
                    </TableCell>
                    <TableCell>{item.type || "---"}</TableCell>
                    <TableCell className="font-medium">
                      {item.user || "---"}
                    </TableCell>
                    <TableCell className="font-semibold">
                      {item.salary ?? 0}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </Card>
    </section>
  );
}
