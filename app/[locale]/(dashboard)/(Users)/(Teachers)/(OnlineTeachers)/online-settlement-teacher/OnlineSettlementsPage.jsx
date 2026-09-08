"use client";

import { useEffect, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Button } from "@/components/ui/button";
import DeleteConfirmationDialog from "@/components/delete-confirmation-dialog";
import { CircularProgress } from "@/components/ui/progress";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import Select from "react-select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { format } from "date-fns";
import PaginationSection from "./PaginationSection";
import { ToastContainer } from "react-toastify";
import { getDateRangeForMonth } from "@/lib/utils";

export default function OnlineSettlementsPage({ hook, session }) {
  const t = useTranslations();
  const locale = useLocale();

  // Date Filter Mode: "month" or "range"
  const [filterMode, setFilterMode] = useState("month");
  const [selectedMonth, setSelectedMonth] = useState(() =>
    format(new Date(), "yyyy-MM"),
  );
  const [fromDate, setFromDate] = useState(() =>
    getDateRangeForMonth(format(new Date(), "yyyy-MM")).from,
  );
  const [toDate, setToDate] = useState(() =>
    getDateRangeForMonth(format(new Date(), "yyyy-MM")).to,
  );

  // Sync fromDate and toDate when selectedMonth changes
  useEffect(() => {
    if (selectedMonth) {
      const { from, to } = getDateRangeForMonth(selectedMonth);
      setFromDate(from);
      setToDate(to);
    }
  }, [selectedMonth]);

  // Teacher Filter
  const [selectedTeacher, setSelectedTeacher] = useState(null);

  // Selected package_ids for unfinished rows
  const [selectedPackageIds, setSelectedPackageIds] = useState([]);

  // Modal dialog states
  const [oneopen, setoneopen] = useState(false);
  const [singleItemOpen, setSingleItemOpen] = useState(false);
  const [itemToSettle, setItemToSettle] = useState(null);

  // Commented out search state as requested
  // const [searchQuery, setSearchQuery] = useState("");
  // const [debouncedSearch, setDebouncedSearch] = useState("");

  const {
    settlements,
    fetchSettlementAccounts,
    settleAllAccounts,
    settleSettlementItem,
    teachersList,
    loading,
    settlementsPage,
    setSettlementsPage,
    settlementsPagination,
    settlementOptions,
    // settleOneAccount,
  } = hook;

  const allowedRoles = ["super_admin"];
  const userHasAccess = session?.roles?.some((role) =>
    allowedRoles.includes(role.name),
  );

  // Debounced search for name - Commented out as requested
  // useEffect(() => {
  //   const timer = setTimeout(() => {
  //     setDebouncedSearch(searchQuery);
  //   }, 500);
  //   return () => clearTimeout(timer);
  // }, [searchQuery]);

  // Reset page and selections on filter changes
  useEffect(() => {
    setSettlementsPage(1);
    setSelectedPackageIds([]);
  }, [
    filterMode,
    selectedMonth,
    fromDate,
    toDate,
    selectedTeacher,
    setSettlementsPage,
  ]);

  // Fetch settlements when page or any filter changes
  useEffect(() => {
    if (fetchSettlementAccounts) {
      fetchSettlementAccounts({
        page: settlementsPage,
        month: filterMode === "month" ? selectedMonth : "",
        fromDate: filterMode === "range" ? fromDate : "",
        toDate: filterMode === "range" ? toDate : "",
        teacherId: selectedTeacher || "",
      });
    }
  }, [
    settlementsPage,
    filterMode,
    selectedMonth,
    fromDate,
    toDate,
    selectedTeacher,
  ]);

  // Options for Teacher Select Dropdown
  const teacherOptions = (teachersList || []).map((teacher) => ({
    value: teacher.id,
    label: teacher.name,
  }));

  const selectedTeacherObj = teacherOptions.find(
    (opt) => opt.value === selectedTeacher,
  );
  const selectedTeacherName = selectedTeacherObj?.label || "";

  // Dynamic warning label based on date mode and teacher
  let periodWarning = "";
  if (filterMode === "month") {
    periodWarning = selectedMonth
      ? `${t("settlements.monthWarning", { month: selectedMonth })}${
          selectedTeacherName
            ? t("settlements.forTeacher", { teacher: selectedTeacherName })
            : ""
        }`
      : t("settlements.pleaseSelectMonth");
  } else {
    periodWarning =
      fromDate && toDate
        ? `${t("settlements.rangeWarning", { from: fromDate, to: toDate })}${
            selectedTeacherName
              ? t("settlements.forTeacher", { teacher: selectedTeacherName })
              : ""
          }`
        : t("settlements.pleaseSelectDateRange");
  }

  const isSettleDisabled =
    filterMode === "month" ? !selectedMonth : !fromDate || !toDate;
  const handleToggleItem = (id) => {
    setSelectedPackageIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  // Helper to determine single settlement item type ("package" or "booking")
  const getItemType = (item) => {
    if (item?.settlement_type) return item.settlement_type;
    if (item?.item_type) return item.item_type;
    const typeStr = String(item?.type || "").toLowerCase();
    if (typeStr.includes("package") || typeStr.includes("باق"))
      return "package";
    return "booking";
  };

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
              disabled={isSettleDisabled}
              onClick={() => {
                setoneopen(true);
              }}
            >
              {t("settlements.settleAll")}
            </Button>
            <span className="text-xs text-muted-foreground">
              {periodWarning}
            </span>
          </div>
        )}
      </div>

      {/* Table - Always visible */}
      <Card>
        {/* Search Filters */}
        <div className="p-4 space-y-4">
          <div className="flex flex-col lg:flex-row gap-4 justify-between items-start lg:items-end">
            {/* Name Search - Commented out as requested */}
            {/* <div className="flex-1">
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
            </div> */}

            {/* Teacher Select Filter */}
            <div className="w-full sm:w-64">
              <label className="text-sm font-medium mb-2 block">
                {t("settlements.filters.teacher")}
              </label>
              <Select
                isClearable
                isSearchable={true}
                name="teacher_id"
                className="react-select"
                classNamePrefix="select"
                placeholder={t("settlements.filters.allTeachers")}
                options={teacherOptions}
                onChange={(selectedOption) => {
                  setSelectedTeacher(
                    selectedOption ? selectedOption.value : null,
                  );
                }}
                value={
                  teacherOptions.find(
                    (option) => option.value === selectedTeacher,
                  ) || null
                }
              />
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-4">
              {/* Date Filter Mode Selector */}
              <div>
                <label className="text-sm font-medium mb-2 block">
                  {t("settlements.filters.filterType")}
                </label>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant={filterMode === "month" ? "default" : "outline"}
                    size="sm"
                    onClick={() => {
                      setFilterMode("month");
                      if (!selectedMonth) {
                        setSelectedMonth(format(new Date(), "yyyy-MM"));
                      }
                    }}
                  >
                    {t("settlements.filters.byMonth")}
                  </Button>
                  <Button
                    type="button"
                    variant={filterMode === "range" ? "default" : "outline"}
                    size="sm"
                    onClick={() => {
                      setFilterMode("range");
                      if (!fromDate || !toDate) {
                        const { from, to } = getDateRangeForMonth(
                          selectedMonth || format(new Date(), "yyyy-MM"),
                        );
                        setFromDate(from);
                        setToDate(to);
                      }
                    }}
                  >
                    {t("settlements.filters.byRange")}
                  </Button>
                </div>
              </div>

              {/* Date Inputs depending on filterMode */}
              {filterMode === "month" ? (
                <div className="w-full sm:w-56">
                  <label className="text-sm font-medium mb-2 block">
                    {t("settlements.filters.month")}
                  </label>
                  <Input
                    type="month"
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className="w-full"
                  />
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
                  <div className="w-full sm:w-44">
                    <label className="text-sm font-medium mb-2 block">
                      {t("settlements.filters.fromDate")}
                    </label>
                    <Input
                      type="date"
                      value={fromDate}
                      onChange={(e) => setFromDate(e.target.value)}
                      className="w-full"
                    />
                  </div>
                  <div className="w-full sm:w-44">
                    <label className="text-sm font-medium mb-2 block">
                      {t("settlements.filters.toDate")}
                    </label>
                    <Input
                      type="date"
                      value={toDate}
                      onChange={(e) => setToDate(e.target.value)}
                      className="w-full"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[50px] text-center"></TableHead>
              <TableHead>{t("settlements.table.date")}</TableHead>
              {/* <TableHead>{t("settlements.table.time")}</TableHead> */}
              <TableHead>{t("settlements.table.hours")}</TableHead>
              <TableHead>{t("settlements.table.grade")}</TableHead>
              <TableHead>{t("settlements.table.course")}</TableHead>
              <TableHead>{t("settlements.table.type")}</TableHead>
              <TableHead>{t("settlements.table.teacherName")}</TableHead>
              <TableHead>{t("settlements.table.userName")}</TableHead>
              <TableHead>{t("settlements.table.salary")}</TableHead>
              <TableHead className="text-center">
                {t("settlements.table.actions")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={10} className="text-center h-[200px]">
                  <CircularProgress
                    loading
                    size="xs"
                    className="w-6 h-6 mx-auto"
                  />
                </TableCell>
              </TableRow>
            ) : settlements?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10} className="text-center">
                  <div className="flex justify-center items-center h-[200px] text-muted-foreground">
                    {t("settlements.noData")}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              settlements?.map((item) => (
                <TableRow
                  key={item.id}
                  className={!item.is_finished ? "bg-muted/40 opacity-75" : ""}
                >
                  <TableCell className="text-center">
                    {!item.is_finished && (
                      <Checkbox
                        checked={selectedPackageIds.includes(item.id)}
                        onCheckedChange={() => handleToggleItem(item.id)}
                        title={t("settlements.selectForSettlement")}
                      />
                    )}
                  </TableCell>
                  <TableCell className="relative">
                    <div
                      className={`w-1.5 h-1.5 rounded-full absolute top-1/2 start-1 -translate-y-1/2 ${
                        item.is_finished ? "bg-green-500" : "bg-red-500"
                      }`}
                    ></div>
                    {item.date}
                  </TableCell>
                  {/* <TableCell>{item.start_time}</TableCell> */}
                  <TableCell>{item.hours}</TableCell>
                  <TableCell>{item.grade}</TableCell>
                  <TableCell>{item.course}</TableCell>
                  <TableCell>{item.type}</TableCell>
                  <TableCell>{item.teacher}</TableCell>
                  <TableCell>{item.user}</TableCell>
                  <TableCell>{item.salary}</TableCell>
                  <TableCell className="text-center">
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 px-3 text-xs"
                      onClick={() => {
                        setItemToSettle(item);
                        setSingleItemOpen(true);
                      }}
                    >
                      {t("settlements.table.settle")}
                    </Button>
                  </TableCell>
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

      {/* Bulk Settlement Confirmation Dialog */}
      <DeleteConfirmationDialog
        open={oneopen}
        onClose={() => {
          setoneopen(false);
        }}
        onConfirm={async () => {
          if (settleAllAccounts) {
            const success = await settleAllAccounts({
              page: settlementsPage,
              month: filterMode === "month" ? selectedMonth : "",
              fromDate: filterMode === "range" ? fromDate : "",
              toDate: filterMode === "range" ? toDate : "",
              teacherId: selectedTeacher || "",
              packageIds: selectedPackageIds,
            });
            if (success) {
              setSelectedPackageIds([]);
            }
          }
        }}
        title={t("settlements.confirmTitle")}
        description={`${t("settlements.confirmMessageAll")} (${periodWarning}). ${
          selectedPackageIds.length > 0
            ? t("settlements.completedWithUnfinished", {
                count: selectedPackageIds.length,
              })
            : t("settlements.completedOnly")
        }`}
        cancelText={t("settlements.cancel")}
        actionText={t("settlements.confirm")}
        loadingText={t("settlements.confirm")}
        defaultToast={false}
        dir={locale === "ar" ? "rtl" : "ltr"}
      />

      {/* Single Item Settlement Confirmation Dialog */}
      <DeleteConfirmationDialog
        open={singleItemOpen}
        onClose={() => {
          setSingleItemOpen(false);
          setItemToSettle(null);
        }}
        onConfirm={async () => {
          if (itemToSettle && settleSettlementItem) {
            const itemType = getItemType(itemToSettle);
            const success = await settleSettlementItem({
              type: itemType,
              id: itemToSettle.id,
            });
            if (success && fetchSettlementAccounts) {
              fetchSettlementAccounts({
                page: settlementsPage,
                month: filterMode === "month" ? selectedMonth : "",
                fromDate: filterMode === "range" ? fromDate : "",
                toDate: filterMode === "range" ? toDate : "",
                teacherId: selectedTeacher || "",
              });
            }
          }
        }}
        title={t("settlements.confirmTitle")}
        description={t("settlements.confirmSingleItem", {
          details: `${itemToSettle?.teacher || ""} - ${itemToSettle?.course || ""} - ${itemToSettle?.salary || 0}`,
        })}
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
