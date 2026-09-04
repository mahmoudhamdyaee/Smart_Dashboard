"use client";

import { useEffect, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import DeleteConfirmationDialog from "@/components/delete-confirmation-dialog";
import { CircularProgress } from "@/components/ui/progress";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
// import { Calendar } from "@/components/ui/calendar";
// import {
//   Popover,
//   PopoverContent,
//   PopoverTrigger,
// } from "@/components/ui/popover";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
// import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import PaginationSection from "../online-settlement-teacher/PaginationSection";
import { ToastContainer } from "react-toastify";
import AdvanceModal from "./AdvanceModal";

export default function SettlementsTable({
  title,
  isArchive = false,
  loading,
  settlements,
  settlementOptions,
  pagination,
  fetchSettlementAccounts,
  settleAllAccounts,
  settleOneAccount,
}) {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  // const [fromDate, setFromDate] = useState(null);
  // const [toDate, setToDate] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  // const [debouncedFromDate, setDebouncedFromDate] = useState("");
  // const [debouncedToDate, setDebouncedToDate] = useState("");
  const [selectedMonth, setSelectedMonth] = useState(
    format(new Date(), "yyyy-MM"),
  );
  const [oneopen, setoneopen] = useState(false);
  const [settlementId, setSettlementId] = useState(null);
  const [settlementsPage, setSettlementsPage] = useState(1);

  // Advance Modal State
  const [isAdvanceOpen, setIsAdvanceOpen] = useState(false);
  const [advanceTeacher, setAdvanceTeacher] = useState(null);

  // Debounced search for name
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Debounced search for from date
  // useEffect(() => {
  //   const timer = setTimeout(() => {
  //     if (fromDate) {
  //       const formattedDate = format(fromDate, "yyyy-MM-dd");
  //       setDebouncedFromDate(formattedDate);
  //     } else {
  //       setDebouncedFromDate("");
  //     }
  //   }, 500);
  //   return () => clearTimeout(timer);
  // }, [fromDate]);

  // Debounced search for to date
  // useEffect(() => {
  //   const timer = setTimeout(() => {
  //     if (toDate) {
  //       const formattedDate = format(toDate, "yyyy-MM-dd");
  //       setDebouncedToDate(formattedDate);
  //     } else {
  //       setDebouncedToDate("");
  //     }
  //   }, 500);
  //   return () => clearTimeout(timer);
  // }, [toDate]);

  // Reset page to 1 on search or month change
  useEffect(() => {
    setSettlementsPage(1);
  }, [
    debouncedSearch,
    // debouncedFromDate,
    // debouncedToDate,
    selectedMonth,
  ]);

  useEffect(() => {
    if (fetchSettlementAccounts) {
      fetchSettlementAccounts(
        settlementsPage,
        debouncedSearch,
        // debouncedFromDate,
        // debouncedToDate,
        selectedMonth,
      );
    }
  }, [
    settlementsPage,
    debouncedSearch,
    // debouncedFromDate,
    // debouncedToDate,
    selectedMonth,
  ]);

  const refreshData = () => {
    if (fetchSettlementAccounts) {
      fetchSettlementAccounts(
        settlementsPage,
        debouncedSearch,
        // debouncedFromDate,
        // debouncedToDate,
        selectedMonth,
      );
    }
  };

  return (
    <section className="py-6">
      {/* Title */}
      <div className="pb-6">
        <h2 className="text-2xl font-medium text-default-800">{title}</h2>
      </div>

      {/* Percentages / Overview - Always visible */}
      {!isArchive && (
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between pb-6">
          <div>
            <div className="mt-2 space-y-1 text-sm text-muted-foreground">
              <p>
                {t("settlements.platformAccount")}:{" "}
                <span className="font-medium text-black dark:text-white">
                  {settlementOptions?.percentage_55 || 0}
                </span>
              </p>
              <p>
                {t("settlements.academyAccount")}:{" "}
                <span className="font-medium text-black dark:text-white">
                  {settlementOptions?.percentage_45 || 0}
                </span>
              </p>
              {/* <p>
              {t("settlements.teachingProfit")}:{" "}
              <span className="font-medium text-black dark:text-white">
                {settlementOptions?.teaching_profit ?? settlementOptions?.total_teaching_profit ?? 0}
              </span>
            </p>
            <p>
              {t("settlements.supervisorProfit")}:{" "}
              <span className="font-medium text-black dark:text-white">
                {settlementOptions?.supervisor_profit ?? settlementOptions?.total_supervisor_profit ?? 0}
              </span>
            </p> */}
              <p>
                {t("settlements.totalPrice")}:{" "}
                <span className="font-medium text-black dark:text-white">
                  {settlementOptions?.total_price || 0}
                </span>
              </p>
            </div>
          </div>

          {/* Settle Button - Hidden in archive */}
          {!isArchive && (
            <div className="flex flex-col items-end gap-1">
              <Button
                color="primary"
                onClick={() => {
                  setSettlementId("all");
                  setoneopen(true);
                }}
              >
                {t("settlements.settleAll")}
              </Button>
              <span className="text-xs text-muted-foreground">
                {t("settlements.monthWarning", { month: selectedMonth }) ||
                  `سيتم تسوية بيانات شهر [${selectedMonth}] فقط`}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Table */}
      <Card>
        {/* Search Filters */}
        <div className="p-4 space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Name Search */}
            <div className="flex-1">
              <label className="text-sm font-medium mb-2 block">
                {t("settlements.filters.name")}
              </label>
              <Input
                type="text"
                placeholder={t("settlements.filters.searchByName")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full"
              />
            </div>
            {/* Month Filter */}
            {!isArchive && (
              <div>
                <label className="text-sm font-medium mb-2 block">
                  {t("settlements.filters.month")}
                </label>
                <Input
                  type="month"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="w-full min-w-[200px]"
                />
              </div>
            )}

            {/* From Date Picker */}
            {/* <div>
              <label className="text-sm font-medium mb-2 block">
                {t("settlements.filters.fromDate")}
              </label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !fromDate && "text-muted-foreground",
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {fromDate ? (
                      format(fromDate, "PPP")
                    ) : (
                      <span>{t("settlements.filters.selectFromDate")}</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={fromDate}
                    onSelect={setFromDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div> */}

            {/* To Date Picker */}
            {/* <div>
              <label className="text-sm font-medium mb-2 block">
                {t("settlements.filters.toDate")}
              </label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !toDate && "text-muted-foreground",
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {toDate ? (
                      format(toDate, "PPP")
                    ) : (
                      <span>{t("settlements.filters.selectToDate")}</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={toDate}
                    onSelect={setToDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div> */}
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead
                rowSpan={2}
                className="border font-semibold align-middle border-e-2 border-e-slate-300 dark:border-e-slate-700"
              >
                {t("settlements.table.teacherName")}
              </TableHead>
              <TableHead
                colSpan={2}
                className="rtl:text-center border font-semibold border-e-2 border-e-slate-300 dark:border-e-slate-700"
              >
                {t("settlements.table.elementary")}
              </TableHead>
              <TableHead
                colSpan={2}
                className="rtl:text-center border font-semibold border-e-2 border-e-slate-300 dark:border-e-slate-700"
              >
                {t("settlements.table.middle")}
              </TableHead>
              <TableHead
                colSpan={2}
                className="rtl:text-center border font-semibold border-e-2 border-e-slate-300 dark:border-e-slate-700"
              >
                {t("settlements.table.high")}
              </TableHead>

              {/* Teaching & Supervision Profit */}
              <TableHead
                rowSpan={2}
                className="rtl:text-center border font-semibold align-middle border-e-2 border-e-slate-300 dark:border-e-slate-700"
              >
                {t("settlements.table.teachingProfit") || "ربح التدريس"}
              </TableHead>

              <TableHead
                rowSpan={2}
                className="rtl:text-center border font-semibold align-middle border-e-2 border-e-slate-300 dark:border-e-slate-700"
              >
                {t("settlements.table.supervisorProfit") || "الإشراف"}
              </TableHead>

              {/* Financial Totals */}
              <TableHead
                rowSpan={2}
                className="rtl:text-center border font-semibold align-middle border-e-2 border-e-slate-300 dark:border-e-slate-700"
              >
                {t("settlements.table.totalDue") || "المستحق الكلي"}
              </TableHead>

              <TableHead
                rowSpan={2}
                className="rtl:text-center border font-semibold align-middle border-e-2 border-e-slate-300 dark:border-e-slate-700"
              >
                {t("settlements.table.advancePaid") || "السلفة"}
              </TableHead>

              <TableHead
                rowSpan={2}
                className="rtl:text-center border font-semibold align-middle border-e-2 border-e-slate-300 dark:border-e-slate-700"
              >
                {t("settlements.table.netDue") || "الصافي"}
              </TableHead>

              {!isArchive && (
                <TableHead
                  rowSpan={2}
                  className="rtl:text-center border font-semibold align-middle"
                >
                  <span className="block text-center">
                    {t("settlements.table.actions")}
                  </span>
                </TableHead>
              )}
            </TableRow>
            <TableRow>
              <TableHead className="rtl:text-center border">
                {t("settlements.table.hours")}
              </TableHead>
              <TableHead className="rtl:text-center border border-e-2 border-e-slate-300 dark:border-e-slate-700">
                {t("settlements.table.price")}
              </TableHead>
              <TableHead className="rtl:text-center border">
                {t("settlements.table.hours")}
              </TableHead>
              <TableHead className="rtl:text-center border border-e-2 border-e-slate-300 dark:border-e-slate-700">
                {t("settlements.table.price")}
              </TableHead>
              <TableHead className="rtl:text-center border">
                {t("settlements.table.hours")}
              </TableHead>
              <TableHead className="rtl:text-center border border-e-2 border-e-slate-300 dark:border-e-slate-700">
                <span className="block text-center">
                  {t("settlements.table.price")}
                </span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell
                  colSpan={isArchive ? 12 : 13}
                  className="text-center h-[200px]"
                >
                  <CircularProgress
                    loading
                    size="xs"
                    className="w-6 h-6 mx-auto"
                  />
                </TableCell>
              </TableRow>
            ) : settlements?.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={isArchive ? 12 : 13}
                  className="text-center"
                >
                  <div className="flex justify-center items-center h-[200px] text-muted-foreground">
                    {t("settlements.noData")}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              settlements?.map((item) => {
                const teachingProfit =
                  item.total?.teaching_profit ??
                  item.teaching_profit ??
                  item.total?.price ??
                  0;
                const supervisorProfit =
                  item.total?.supervisor_profit ?? item.supervisor_profit ?? 0;
                const totalDue =
                  item.total?.total_due ??
                  item.total?.grand_total_profit ??
                  item.total_due ??
                  Number(teachingProfit) + Number(supervisorProfit);
                const advancePaid =
                  item.total?.advance_paid ?? item.advance_paid ?? 0;
                const netDue =
                  item.total?.net_due ??
                  item.net_due ??
                  Number(totalDue) - Number(advancePaid);
                const isSupervisor =
                  Number(supervisorProfit) > 0 ||
                  item.is_supervisor ||
                  (item.supervised_teachers &&
                    item.supervised_teachers.length > 0);

                return (
                  <TableRow
                    key={item.teacher_id}
                    onClick={() =>
                      router.push(
                        isArchive
                          ? `/${locale}/archived-settlements/${item.teacher_id}`
                          : `/${locale}/online-settlements/${item.teacher_id}`,
                      )
                    }
                    className="cursor-pointer"
                  >
                    {/* Teacher Name & Badge */}
                    <TableCell className="rtl:text-center border border-e-2 border-e-slate-300 dark:border-e-slate-700">
                      <div className="flex items-center justify-center gap-2">
                        <span>{item.teacher_name}</span>
                        {isSupervisor && (
                          <span className="bg-primary/10 text-primary text-xs font-semibold px-2 py-0.5 rounded-full">
                            {t("settlements.supervisorBadge") || "مشرف"}
                          </span>
                        )}
                      </div>
                    </TableCell>

                    {/* Elementary */}
                    <TableCell
                      className={cn(
                        "rtl:text-center border",
                        !item.elementary && "bg-gray-100",
                      )}
                    >
                      {item.elementary?.hours ?? "-"}
                    </TableCell>
                    <TableCell
                      className={cn(
                        "rtl:text-center border border-e-2 border-e-slate-300 dark:border-e-slate-700",
                        !item.elementary && "bg-gray-100",
                      )}
                    >
                      {item.elementary?.price ?? "-"}
                    </TableCell>

                    {/* Middle */}
                    <TableCell
                      className={cn(
                        "rtl:text-center border",
                        !item.middle && "bg-gray-100",
                      )}
                    >
                      {item.middle?.hours ?? "-"}
                    </TableCell>
                    <TableCell
                      className={cn(
                        "rtl:text-center border border-e-2 border-e-slate-300 dark:border-e-slate-700",
                        !item.middle && "bg-gray-100",
                      )}
                    >
                      {item.middle?.price ?? "-"}
                    </TableCell>

                    {/* High */}
                    <TableCell
                      className={cn(
                        "rtl:text-center border",
                        !item.high && "bg-gray-100",
                      )}
                    >
                      {item.high?.hours ?? "-"}
                    </TableCell>
                    <TableCell
                      className={cn(
                        "rtl:text-center border border-e-2 border-e-slate-300 dark:border-e-slate-700",
                        !item.high && "bg-gray-100",
                      )}
                    >
                      {item.high?.price ?? "-"}
                    </TableCell>

                    {/* Teaching Profit */}
                    <TableCell className="rtl:text-center border border-e-2 border-e-slate-300 dark:border-e-slate-700">
                      {teachingProfit}
                    </TableCell>

                    {/* Supervision Column (Clickable for supervisors) */}
                    <TableCell
                      className="rtl:text-center border border-e-2 border-e-slate-300 dark:border-e-slate-700"
                      onClick={(e) => {
                        if (isSupervisor) {
                          e.stopPropagation();
                          router.push(
                            `/${locale}/show-online-teachers?supervisor_id=${item.teacher_id}`,
                          );
                        }
                      }}
                    >
                      {isSupervisor ? (
                        <span className="underline font-semibold cursor-pointer">
                          {supervisorProfit}
                        </span>
                      ) : (
                        <span>0</span>
                      )}
                    </TableCell>

                    {/* Total Due */}
                    <TableCell className="rtl:text-center border border-e-2 border-e-slate-300 dark:border-e-slate-700 font-semibold">
                      {totalDue}
                    </TableCell>

                    {/* Advance Paid */}
                    <TableCell className="rtl:text-center border border-e-2 border-e-slate-300 dark:border-e-slate-700">
                      {advancePaid}
                    </TableCell>

                    {/* Net Due */}
                    <TableCell className="rtl:text-center border border-e-2 border-e-slate-300 dark:border-e-slate-700 font-semibold">
                      {netDue}
                    </TableCell>

                    {/* Actions */}
                    {!isArchive && (
                      <TableCell
                        className="rtl:text-center border"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={(e) => {
                              e.stopPropagation();
                              setAdvanceTeacher(item);
                              setIsAdvanceOpen(true);
                            }}
                          >
                            {t("settlements.table.addAdvance") || "سلفة"}
                          </Button>
                          <Button
                            size="sm"
                            color="primary"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSettlementId(item.teacher_id);
                              setoneopen(true);
                            }}
                          >
                            {t("settlements.table.settle")}
                          </Button>
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </Card>

      <PaginationSection
        totalPages={pagination?.last_page}
        currentPage={settlementsPage}
        onPageChange={(val) => setSettlementsPage(val)}
      />

      {/* Settle Dialog */}
      {!isArchive && (
        <DeleteConfirmationDialog
          open={oneopen}
          onClose={() => {
            setoneopen(false);
            setSettlementId(null);
          }}
          onConfirm={async () => {
            if (settlementId === "all") {
              if (settleAllAccounts) {
                await settleAllAccounts(
                  settlementsPage,
                  debouncedSearch,
                  // debouncedFromDate,
                  // debouncedToDate,
                  selectedMonth,
                );
              }
            } else if (settlementId) {
              if (settleOneAccount) {
                await settleOneAccount(
                  settlementId,
                  settlementsPage,
                  debouncedSearch,
                  // debouncedFromDate,
                  // debouncedToDate,
                  selectedMonth,
                );
              }
            }
          }}
          title={t("settlements.confirmTitle")}
          description={
            settlementId === "all"
              ? `${t("settlements.confirmMessageAll")} (${t("settlements.monthWarning", { month: selectedMonth })})`
              : `${t("settlements.confirmMessage")} (${t("settlements.monthWarning", { month: selectedMonth })})`
          }
          cancelText={t("settlements.cancel")}
          actionText={t("settlements.confirm")}
          loadingText={t("settlements.confirm")}
          defaultToast={false}
          dir={locale === "ar" ? "rtl" : "ltr"}
        />
      )}

      {/* Advance Modal */}
      <AdvanceModal
        isOpen={isAdvanceOpen}
        onClose={() => {
          setIsAdvanceOpen(false);
          setAdvanceTeacher(null);
        }}
        teacher={advanceTeacher}
        selectedMonth={selectedMonth}
        onSuccess={refreshData}
      />

      <ToastContainer />
    </section>
  );
}
