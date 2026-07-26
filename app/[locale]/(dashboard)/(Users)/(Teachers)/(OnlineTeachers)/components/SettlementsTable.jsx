"use client";

import { useEffect, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import DeleteConfirmationDialog from "@/components/delete-confirmation-dialog";
import { CircularProgress } from "@/components/ui/progress";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import PaginationSection from "../online-settlement-teacher/PaginationSection";
import { ToastContainer } from "react-toastify";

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
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [debouncedFromDate, setDebouncedFromDate] = useState("");
  const [debouncedToDate, setDebouncedToDate] = useState("");
  const [oneopen, setoneopen] = useState(false);
  const [settlementId, setSettlementId] = useState(null);
  const [settlementsPage, setSettlementsPage] = useState(1);

  // Debounced search for name
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Debounced search for from date
  useEffect(() => {
    const timer = setTimeout(() => {
      if (fromDate) {
        const formattedDate = format(fromDate, "yyyy-MM-dd");
        setDebouncedFromDate(formattedDate);
      } else {
        setDebouncedFromDate("");
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [fromDate]);

  // Debounced search for to date
  useEffect(() => {
    const timer = setTimeout(() => {
      if (toDate) {
        const formattedDate = format(toDate, "yyyy-MM-dd");
        setDebouncedToDate(formattedDate);
      } else {
        setDebouncedToDate("");
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [toDate]);

  // Reset page to 1 on search
  useEffect(() => {
    if (
      debouncedSearch !== "" ||
      debouncedFromDate !== "" ||
      debouncedToDate !== ""
    ) {
      setSettlementsPage(1);
    }
  }, [debouncedSearch, debouncedFromDate, debouncedToDate, setSettlementsPage]);

  useEffect(() => {
    fetchSettlementAccounts(
      settlementsPage,
      debouncedSearch,
      debouncedFromDate,
      debouncedToDate,
    );
  }, [settlementsPage, debouncedSearch, debouncedFromDate, debouncedToDate]);

  return (
    <section className="py-6">
      {/* Title */}
      <div className="pb-6">
        <h2 className="text-2xl font-medium text-default-800">{title}</h2>
      </div>

      {/* Percentages - Always visible */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between pb-6">
        <div>
          <div className="mt-2 space-y-1 text-sm text-muted-foreground">
            <p>
              {t("settlements.platformAccount")}:{" "}
              <span className="font-medium text-black">
                {settlementOptions?.percentage_55 || 0}
              </span>
            </p>
            <p>
              {t("settlements.academyAccount")}:{" "}
              <span className="font-medium text-black">
                {settlementOptions?.percentage_45 || 0}
              </span>
            </p>
            <p>
              {t("settlements.totalPrice")}:{" "}
              <span className="font-medium text-black">
                {settlementOptions?.total_price || 0}
              </span>
            </p>
          </div>
        </div>

        {/* Settle Button - Hidden in archive */}
        {!isArchive && (
          <Button
            color="primary"
            onClick={() => {
              setSettlementId("all");
              setoneopen(true);
            }}
          >
            {t("settlements.settleAll")}
          </Button>
        )}
      </div>

      {/* Table */}
      <Card>
        {/* Search Filters */}
        <div className="p-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Name Search */}
            <div>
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

            {/* From Date Picker */}
            <div>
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
            </div>

            {/* To Date Picker */}
            <div>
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
            </div>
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
              <TableHead
                rowSpan={2}
                className="rtl:text-center border font-semibold align-middle border-e-2 border-e-slate-300 dark:border-e-slate-700"
              >
                {t("settlements.table.total")}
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
                  colSpan={isArchive ? 8 : 9}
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
                <TableCell colSpan={isArchive ? 8 : 9} className="text-center">
                  <div className="flex justify-center items-center h-[200px] text-muted-foreground">
                    {t("settlements.noData")}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              settlements?.map((item) => (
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
                  <TableCell className="rtl:text-center border border-e-2 border-e-slate-300 dark:border-e-slate-700">
                    {item.teacher_name}
                  </TableCell>
                  <TableCell
                    className={cn(
                      "rtl:text-center border",
                      !item.elementary && "opacity-40 text-muted-foreground",
                    )}
                  >
                    {item.elementary?.hours ?? "-"}
                  </TableCell>
                  <TableCell
                    className={cn(
                      "rtl:text-center border border-e-2 border-e-slate-300 dark:border-e-slate-700",
                      !item.elementary && "opacity-40 text-muted-foreground",
                    )}
                  >
                    {item.elementary?.price ?? "-"}
                  </TableCell>
                  <TableCell
                    className={cn(
                      "rtl:text-center border",
                      !item.middle && "opacity-40 text-muted-foreground",
                    )}
                  >
                    {item.middle?.hours ?? "-"}
                  </TableCell>
                  <TableCell
                    className={cn(
                      "rtl:text-center border border-e-2 border-e-slate-300 dark:border-e-slate-700",
                      !item.middle && "opacity-40 text-muted-foreground",
                    )}
                  >
                    {item.middle?.price ?? "-"}
                  </TableCell>
                  <TableCell
                    className={cn(
                      "rtl:text-center border",
                      !item.high && "opacity-40 text-muted-foreground",
                    )}
                  >
                    {item.high?.hours ?? "-"}
                  </TableCell>
                  <TableCell
                    className={cn(
                      "rtl:text-center border border-e-2 border-e-slate-300 dark:border-e-slate-700",
                      !item.high && "opacity-40 text-muted-foreground",
                    )}
                  >
                    {item.high?.price ?? "-"}
                  </TableCell>
                  <TableCell
                    className={cn(
                      "rtl:text-center font-semibold border",
                      !isArchive &&
                        "border-e-2 border-e-slate-300 dark:border-e-slate-700",
                    )}
                  >
                    {item.total?.price ?? 0}
                  </TableCell>
                  {!isArchive && (
                    <TableCell
                      className="rtl:text-center border"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSettlementId(item.teacher_id);
                          setoneopen(true);
                        }}
                        className="mx-auto block"
                      >
                        {t("settlements.table.settle")}
                      </Button>
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      <PaginationSection
        totalPages={pagination?.last_page}
        currentPage={settlementsPage}
        onPageChange={(val) => setSettlementsPage(val)}
      />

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
                  debouncedFromDate,
                  debouncedToDate,
                );
              }
            } else if (settlementId) {
              if (settleOneAccount) {
                await settleOneAccount(
                  settlementId,
                  settlementsPage,
                  debouncedSearch,
                  debouncedFromDate,
                  debouncedToDate,
                );
              }
            }
          }}
          title={t("settlements.confirmTitle")}
          description={
            settlementId === "all"
              ? t("settlements.confirmMessageAll")
              : t("settlements.confirmMessage")
          }
          cancelText={t("settlements.cancel")}
          actionText={t("settlements.confirm")}
          loadingText={t("settlements.confirm")}
          defaultToast={false}
          dir={locale === "ar" ? "rtl" : "ltr"}
        />
      )}
      <ToastContainer />
    </section>
  );
}
