"use client";

import { useEffect, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { useRouter, useSearchParams } from "next/navigation";
import { useDebounce } from "@/hooks/useDebounce";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import DeleteConfirmationDialog from "@/components/delete-confirmation-dialog";
import { CircularProgress } from "@/components/ui/progress";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import Select from "react-select";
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
import TableEmptyRow from "@/components/TableEmptyRow";
import PaginationSection from "../online-settlement-teacher/PaginationSection";
import { ToastContainer } from "react-toastify";
import AdvanceModal from "./AdvanceModal";
import Can, { useCan } from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function SettlementsTable({
  title,
  isArchive = false,
  loading,
  settlements,
  settlementOptions,
  availableMonths = [],
  pagination,
  fetchSettlementAccounts,
  settleAllAccounts,
  settleOneAccount,
}) {
  const { canAny } = useCan();
  const hasActions =
    !isArchive &&
    canAny([
      permissions.teachersSettlement.advance,
      permissions.teachersSettlement.settlePayout,
    ]);
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlSearch = searchParams.get("search") || "";
  const selectedMonth = searchParams.get("month") || "";
  const selectedType = searchParams.get("type") || "";

  const [searchQuery, setSearchQuery] = useState(urlSearch);
  const debouncedSearch = useDebounce(searchQuery, 500);

  const [oneopen, setoneopen] = useState(false);
  const [settlementId, setSettlementId] = useState(null);
  const [settlementsPage, setSettlementsPage] = useState(1);

  // Advance Modal State
  const [isAdvanceOpen, setIsAdvanceOpen] = useState(false);
  const [advanceTeacher, setAdvanceTeacher] = useState(null);

  // Helper to update URL searchParams
  const updateParams = (updates) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, val]) => {
      if (val) params.set(key, val);
      else params.delete(key);
    });
    router.replace(`?${params.toString()}`, { scroll: false });
  };

  useEffect(() => {
    if (urlSearch !== searchQuery) {
      setSearchQuery(urlSearch);
    }
  }, [urlSearch]);

  // Sync debounced search to URL searchParams
  useEffect(() => {
    if (debouncedSearch !== urlSearch) {
      updateParams({ search: debouncedSearch });
    }
  }, [debouncedSearch]);

  // Reset page to 1 on search or month change
  useEffect(() => {
    setSettlementsPage(1);
  }, [urlSearch, selectedMonth, selectedType]);

  useEffect(() => {
    if (fetchSettlementAccounts) {
      fetchSettlementAccounts(
        settlementsPage,
        urlSearch,
        selectedMonth,
        selectedType,
      );
    }
  }, [settlementsPage, urlSearch, selectedMonth, selectedType]);

  const refreshData = () => {
    if (fetchSettlementAccounts) {
      fetchSettlementAccounts(
        settlementsPage,
        urlSearch,
        selectedMonth,
        selectedType,
      );
    }
  };

  const typeOptions = [
    { value: "booking", label: t("settlements.filters.booking") },
    { value: "package", label: t("settlements.filters.package") },
  ];

  return (
    <section className="py-6">
      {/* Title */}
      <div className="pb-6">
        <h2 className="text-2xl font-medium text-default-800">{title}</h2>
      </div>

      {/* Percentages / Overview - Always visible */}
      {!isArchive && (
        <div className="space-y-4 pb-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <p className="text-2xl font-bold text-foreground">
              {t("settlements.totalPrice")}:{" "}
              <span>
                {settlementOptions?.total_price || 0}{" "}
                {t("settlements.currencyEgp")}
              </span>
            </p>

            {/* Settle Button - Hidden in archive & guarded with settle_payout */}
            <Can permission={permissions.teachersSettlement.settlePayout}>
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
                {selectedMonth && (
                  <span className="text-xs text-muted-foreground">
                    {t("settlements.monthWarning", { month: selectedMonth }) ||
                      `سيتم تسوية بيانات شهر [${selectedMonth}] فقط`}
                  </span>
                )}
              </div>
            </Can>
          </div>

          {(settlementOptions?.elementary ||
            settlementOptions?.middle ||
            settlementOptions?.high) && (
            <div className="flex flex-wrap items-center justify-around gap-4 p-3 rounded-lg border border-default-200 dark:border-default-800 bg-default-50/60 dark:bg-default-900/30 text-sm">
              {settlementOptions?.elementary && (
                <div className="flex items-center gap-1.5">
                  <span className="font-medium text-muted-foreground">
                    {t("settlements.table.elementary")}:
                  </span>
                  <span className="font-semibold text-foreground">
                    {settlementOptions.elementary?.hours || 0}{" "}
                    {t("settlements.table.hours")}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    ({t("settlements.table.price")}{" "}
                    {settlementOptions.elementary?.price || 0}{" "}
                    {t("settlements.currencyEgp")})
                  </span>
                </div>
              )}

              {settlementOptions?.elementary &&
                (settlementOptions?.middle || settlementOptions?.high) && (
                  <div className="hidden sm:block h-4 w-px bg-default-200 dark:bg-default-700" />
                )}

              {settlementOptions?.middle && (
                <div className="flex items-center gap-1.5">
                  <span className="font-medium text-muted-foreground">
                    {t("settlements.table.middle")}:
                  </span>
                  <span className="font-semibold text-foreground">
                    {settlementOptions.middle?.hours || 0}{" "}
                    {t("settlements.table.hours")}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    ({t("settlements.table.price")}{" "}
                    {settlementOptions.middle?.price || 0}{" "}
                    {t("settlements.currencyEgp")})
                  </span>
                </div>
              )}

              {settlementOptions?.middle && settlementOptions?.high && (
                <div className="hidden sm:block h-4 w-px bg-default-200 dark:bg-default-700" />
              )}

              {settlementOptions?.high && (
                <div className="flex items-center gap-1.5">
                  <span className="font-medium text-muted-foreground">
                    {t("settlements.table.high")}:
                  </span>
                  <span className="font-semibold text-foreground">
                    {settlementOptions.high?.hours || 0}{" "}
                    {t("settlements.table.hours")}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    ({t("settlements.table.price")}{" "}
                    {settlementOptions.high?.price || 0}{" "}
                    {t("settlements.currencyEgp")})
                  </span>
                </div>
              )}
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
            {/* Type Filter */}
            {!isArchive && (
              <div className="w-full sm:w-56">
                <label className="text-sm font-medium mb-2 block">
                  {t("settlements.filters.settlementType")}
                </label>
                <Select
                  name="type"
                  className="react-select"
                  classNamePrefix="select"
                  placeholder={t("settlements.filters.settlementType")}
                  options={typeOptions}
                  value={typeOptions.find((opt) => opt.value === selectedType)}
                  onChange={(val) =>
                    updateParams({ type: val ? val.value : "" })
                  }
                  isClearable
                />
              </div>
            )}

            {/* Month Filter */}
            <div>
              <label className="text-sm font-medium mb-2 block">
                {t("settlements.filters.month")}
              </label>
              <div className="relative flex items-center">
                <Input
                  type="month"
                  value={selectedMonth}
                  onChange={(e) => updateParams({ month: e.target.value })}
                  className="w-full min-w-[200px]"
                />
              </div>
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

          {isArchive && availableMonths?.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Button
                type="button"
                size="sm"
                variant={!selectedMonth ? "default" : "outline"}
                onClick={() => updateParams({ month: "" })}
              >
                {t("settlements.filters.allTypes")}
              </Button>
              {availableMonths.map((m) => (
                <Button
                  key={m}
                  type="button"
                  size="sm"
                  variant={selectedMonth === m ? "default" : "outline"}
                  onClick={() => updateParams({ month: m })}
                >
                  {m}
                </Button>
              ))}
            </div>
          )}
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead
                rowSpan={2}
                className="font-semibold align-middle table-group-divider"
              >
                {t("settlements.table.teacherName")}
              </TableHead>
              {/* <TableHead
                colSpan={2}
                className="text-center font-semibold table-group-divider"
              >
                {t("settlements.table.elementary")}
              </TableHead>
              <TableHead
                colSpan={2}
                className="text-center font-semibold table-group-divider"
              >
                {t("settlements.table.middle")}
              </TableHead>
              <TableHead
                colSpan={2}
                className="text-center font-semibold table-group-divider"
              >
                {t("settlements.table.high")}
              </TableHead> */}

              {/* Teaching & Supervision Profit */}
              <TableHead
                rowSpan={2}
                className="text-center font-semibold align-middle table-group-divider"
              >
                {t("settlements.table.teachingProfit")}
              </TableHead>

              <TableHead
                rowSpan={2}
                className="text-center font-semibold align-middle table-group-divider"
              >
                {t("settlements.table.supervisorProfit")}
              </TableHead>

              {/* Financial Totals */}
              <TableHead
                rowSpan={2}
                className="text-center font-semibold align-middle table-group-divider"
              >
                {t("settlements.table.totalDue")}
              </TableHead>

              <TableHead
                rowSpan={2}
                className="text-center font-semibold align-middle table-group-divider"
              >
                {t("settlements.table.advancePaid")}
              </TableHead>

              <TableHead
                rowSpan={2}
                className="text-center font-semibold align-middle table-group-divider"
              >
                {t("settlements.table.netDue")}
              </TableHead>

              {hasActions && (
                <TableHead
                  rowSpan={2}
                  className="text-center font-semibold align-middle"
                >
                  <span className="block text-center">
                    {t("settlements.table.actions")}
                  </span>
                </TableHead>
              )}
            </TableRow>
            {/* <TableRow>
              <TableHead className="text-center">
                {t("settlements.table.hours")}
              </TableHead>
              <TableHead className="text-center table-group-divider">
                {t("settlements.table.price")}
              </TableHead>
              <TableHead className="text-center">
                {t("settlements.table.hours")}
              </TableHead>
              <TableHead className="text-center table-group-divider">
                {t("settlements.table.price")}
              </TableHead>
              <TableHead className="text-center">
                {t("settlements.table.hours")}
              </TableHead>
              <TableHead className="text-center table-group-divider">
                <span className="block text-center">
                  {t("settlements.table.price")}
                </span>
              </TableHead>
            </TableRow> */}
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell
                  colSpan={hasActions ? 13 : 12}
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
              <TableEmptyRow
                colSpan={hasActions ? 13 : 12}
                text={t("settlements.noData")}
                className="h-[200px] py-0"
              />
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
                        `${
                          isArchive
                            ? `/${locale}/archived-settlements/${item.teacher_id}${selectedMonth ? `?month=${encodeURIComponent(selectedMonth)}` : ""}`
                            : `/${locale}/online-settlements/${item.teacher_id}${selectedMonth ? `?month=${encodeURIComponent(selectedMonth)}` : ""}`
                        }`,
                      )
                    }
                    className="cursor-pointer"
                  >
                    {/* Teacher Name & Badge */}
                    <TableCell className="text-center table-group-divider">
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        <span>{item.teacher_name}</span>
                        {(item.is_deleted || item.teacher_is_deleted || item.deleted_at) && (
                          <Badge
                            color="destructive"
                            variant="soft"
                            className="text-[11px] whitespace-nowrap"
                          >
                            {t("Teachers.deletedBadge")}
                          </Badge>
                        )}
                        {isSupervisor && (
                          <span className="bg-primary/10 text-primary text-xs font-semibold px-2 py-0.5 rounded-full">
                            {t("settlements.supervisorBadge") || "مشرف"}
                          </span>
                        )}
                      </div>
                    </TableCell>

                    {/* Elementary */}
                    {/* <TableCell
                      className={cn(
                        "text-center",
                        !item.elementary && "bg-muted/40 text-muted-foreground",
                      )}
                    >
                      {item.elementary?.hours ?? "-"}
                    </TableCell>
                    <TableCell
                      className={cn(
                        "text-center table-group-divider",
                        !item.elementary && "bg-muted/40 text-muted-foreground",
                      )}
                    >
                      {item.elementary?.price ?? "-"}
                    </TableCell> */}

                    {/* Middle */}
                    {/* <TableCell
                      className={cn(
                        "text-center",
                        !item.middle && "bg-muted/40 text-muted-foreground",
                      )}
                    >
                      {item.middle?.hours ?? "-"}
                    </TableCell>
                    <TableCell
                      className={cn(
                        "text-center table-group-divider",
                        !item.middle && "bg-muted/40 text-muted-foreground",
                      )}
                    >
                      {item.middle?.price ?? "-"}
                    </TableCell> */}

                    {/* High */}
                    {/* <TableCell
                      className={cn(
                        "text-center",
                        !item.high && "bg-muted/40 text-muted-foreground",
                      )}
                    >
                      {item.high?.hours ?? "-"}
                    </TableCell>
                    <TableCell
                      className={cn(
                        "text-center table-group-divider",
                        !item.high && "bg-muted/40 text-muted-foreground",
                      )}
                    >
                      {item.high?.price ?? "-"}
                    </TableCell> */}

                    {/* Teaching Profit */}
                    <TableCell className="text-center table-group-divider">
                      {teachingProfit} {t("settlements.currencyEgp")}
                    </TableCell>

                    {/* Supervision Column (Clickable for supervisors) */}
                    <TableCell
                      className="text-center table-group-divider"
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
                          {supervisorProfit} {t("settlements.currencyEgp")}
                        </span>
                      ) : (
                        <span>0 {t("settlements.currencyEgp")}</span>
                      )}
                    </TableCell>

                    {/* Total Due */}
                    <TableCell className="text-center table-group-divider font-semibold">
                      {totalDue} {t("settlements.currencyEgp")}
                    </TableCell>

                    {/* Advance Paid */}
                    <TableCell className="text-center table-group-divider">
                      {advancePaid} {t("settlements.currencyEgp")}
                    </TableCell>

                    {/* Net Due */}
                    <TableCell className="text-center table-group-divider font-semibold">
                      {netDue} {t("settlements.currencyEgp")}
                    </TableCell>

                    {/* Actions */}
                    {hasActions && (
                      <TableCell
                        className="text-center"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-center gap-2">
                          <Can
                            permission={permissions.teachersSettlement.advance}
                          >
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
                          </Can>

                          <Can
                            permission={
                              permissions.teachersSettlement.settlePayout
                            }
                          >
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
                          </Can>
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
                  urlSearch,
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
                  urlSearch,
                  // debouncedFromDate,
                  // debouncedToDate,
                  selectedMonth,
                );
              }
            }
          }}
          title={t("settlements.confirmTitle")}
          description={
            selectedMonth
              ? settlementId === "all"
                ? `${t("settlements.confirmMessageAll")} (${t("settlements.monthWarning", { month: selectedMonth })})`
                : `${t("settlements.confirmMessage")} (${t("settlements.monthWarning", { month: selectedMonth })})`
              : settlementId === "all"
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
