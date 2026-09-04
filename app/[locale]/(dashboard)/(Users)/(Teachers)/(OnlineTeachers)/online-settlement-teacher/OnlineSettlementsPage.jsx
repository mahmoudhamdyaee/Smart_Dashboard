"use client";

import { useEffect, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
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
import PaginationSection from "./PaginationSection";
import { ToastContainer } from "react-toastify";

export default function OnlineSettlementsPage({ hook, session }) {
  const t = useTranslations();
  const locale = useLocale();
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
  const {
    settlements,
    fetchSettlementAccounts,
    settleAllAccounts,
    loading,
    settlementsPage,
    setSettlementsPage,
    settlementsPagination,
    settlementOptions,
    settleOneAccount,
  } = hook;

  const allowedRoles = ["super_admin"];
  const userHasAccess = session?.roles?.some((role) =>
    allowedRoles.includes(role.name),
  );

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
    setSettlementsPage,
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

  return (
    <section className="py-6">
      {/* Title */}
      <div className="pb-6">
        <h2 className="text-2xl font-medium text-default-800">
          {t("settlements.title")}
        </h2>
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

        {/* Settle Button & Dialog - Restricted */}
        {userHasAccess && (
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

      {/* Table - Always visible */}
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
              <TableHead>{t("settlements.table.date")}</TableHead>
              {/* <TableHead>{t("settlements.table.time")}</TableHead> */}
              <TableHead>{t("settlements.table.hours")}</TableHead>
              <TableHead>{t("settlements.table.grade")}</TableHead>
              <TableHead>{t("settlements.table.course")}</TableHead>
              <TableHead>{t("settlements.table.type")}</TableHead>
              <TableHead>{t("settlements.table.teacherName")}</TableHead>
              <TableHead>{t("settlements.table.userName")}</TableHead>
              <TableHead>{t("settlements.table.salary")}</TableHead>
              {/* <TableHead>{t("settlements.table.actions")}</TableHead> */}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center h-[200px]">
                  <CircularProgress
                    loading
                    size="xs"
                    className="w-6 h-6 mx-auto"
                  />
                </TableCell>
              </TableRow>
            ) : settlements?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center">
                  <div className="flex justify-center items-center h-[200px] text-muted-foreground">
                    {t("settlements.noData")}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              settlements?.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{item.date}</TableCell>
                  {/* <TableCell>{item.start_time}</TableCell> */}
                  <TableCell>{item.hours}</TableCell>
                  <TableCell>{item.grade}</TableCell>
                  <TableCell>{item.course}</TableCell>
                  <TableCell>{item.type}</TableCell>
                  <TableCell>{item.teacher}</TableCell>
                  <TableCell>{item.user}</TableCell>
                  <TableCell>{item.salary}</TableCell>
                  {/* <TableCell>
                    <Button
                      onClick={() => {
                        setSettlementId(item.id);
                        setoneopen(true);
                      }}
                    >
                      {t("settlements.table.settle")}
                    </Button>
                  </TableCell> */}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      <PaginationSection
        totalPages={settlementsPagination?.last_page}
        currentPage={settlementsPage}
        onPageChange={(val) => setSettlementsPage(val)}
      />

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
      <ToastContainer />
    </section>
  );
}
