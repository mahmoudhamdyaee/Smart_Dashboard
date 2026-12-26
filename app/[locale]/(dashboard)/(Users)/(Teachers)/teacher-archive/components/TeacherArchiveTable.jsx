"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import Pagination from "@mui/material/Pagination";
import { Box } from "@mui/material";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Eye,
  TrendingUp,
  TrendingDown,
  Minus,
} from "lucide-react";
import {
  formatCurrency,
  formatSignedDiff,
  getTeacherTypeMeta,
} from "../utils";

function CurrencyDiffChip({ metric, currency, locale, t }) {
  const unit =
    currency === "egp"
      ? locale === "ar"
        ? "ج.م"
        : "EGP"
      : locale === "ar"
        ? "د.ك"
        : "KWD";
  const decimals = currency === "kwd" ? 3 : 2;
  const trend = metric?.trend || "stable";
  const diff = Number(metric?.diff ?? 0);
  const percent = metric?.percent;

  if (trend === "no_baseline") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-300">
        {unit}: {t("trends.no_baseline")}
      </span>
    );
  }

  const cls =
    trend === "up"
      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
      : trend === "down"
        ? "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300"
        : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${cls}`}
    >
      {trend === "up" ? (
        <TrendingUp className="w-3 h-3 shrink-0" />
      ) : trend === "down" ? (
        <TrendingDown className="w-3 h-3 shrink-0" />
      ) : (
        <Minus className="w-3 h-3 shrink-0" />
      )}
      <span className="inline-flex items-center gap-1">
        <span dir="ltr">{formatSignedDiff(diff, decimals)}</span>
        <span>{unit}</span>
        {percent !== null && percent !== undefined && trend !== "stable" ? (
          <span dir="ltr" className="opacity-90">
            ({percent > 0 ? "+" : ""}
            {Number(percent).toFixed(1)}%)
          </span>
        ) : null}
      </span>
    </span>
  );
}

function getMetricVal(row, metric, periodKey = "b") {
  return Number(row?.delta?.[metric]?.[periodKey] ?? 0);
}

export default function TeacherArchiveTable({
  teachers = [],
  periodALabel,
  periodBLabel,
  onSelectTeacher,
}) {
  const t = useTranslations("TeacherArchive");
  const locale = useLocale();
  const collatorLocale = locale === "ar" ? "ar" : "en";
  const [sorting, setSorting] = useState([]);
  const [sortKey, setSortKey] = useState("egp_b_desc");
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 15,
  });

  useEffect(() => {
    setPagination((prev) =>
      prev.pageIndex === 0 ? prev : { ...prev, pageIndex: 0 }
    );
  }, [teachers, sortKey, sorting]);

  const sortedTeachers = useMemo(() => {
    const list = [...teachers];
    const compareNames = (a, b) =>
      String(a?.teacher_name ?? "").localeCompare(
        String(b?.teacher_name ?? ""),
        collatorLocale
      );
    const tieBreak = (a, b) =>
      getMetricVal(b, "egp", "b") - getMetricVal(a, "egp", "b") ||
      getMetricVal(b, "kwd", "b") - getMetricVal(a, "kwd", "b") ||
      getMetricVal(b, "hours", "b") - getMetricVal(a, "hours", "b") ||
      getMetricVal(b, "books_qty", "b") - getMetricVal(a, "books_qty", "b") ||
      compareNames(a, b);

    list.sort((a, b) => {
      switch (sortKey) {
        case "egp_diff_desc":
          return (
            Number(b?.delta?.egp?.diff ?? 0) -
              Number(a?.delta?.egp?.diff ?? 0) || tieBreak(a, b)
          );
        case "egp_diff_asc":
          return (
            Number(a?.delta?.egp?.diff ?? 0) -
              Number(b?.delta?.egp?.diff ?? 0) || tieBreak(a, b)
          );
        case "kwd_b_desc":
          return (
            getMetricVal(b, "kwd", "b") - getMetricVal(a, "kwd", "b") ||
            tieBreak(a, b)
          );
        case "hours_b_desc":
          return (
            getMetricVal(b, "hours", "b") - getMetricVal(a, "hours", "b") ||
            tieBreak(a, b)
          );
        case "books_b_desc":
          return (
            getMetricVal(b, "books_qty", "b") -
              getMetricVal(a, "books_qty", "b") || tieBreak(a, b)
          );
        case "name_asc":
          return compareNames(a, b);
        case "egp_b_desc":
        default:
          return tieBreak(a, b);
      }
    });

    return list;
  }, [teachers, sortKey, collatorLocale]);

  const arabicSortFn = (rowA, rowB, id) =>
    String(rowA.getValue(id) ?? "").localeCompare(
      String(rowB.getValue(id) ?? ""),
      collatorLocale
    );

  const columns = useMemo(
    () => [
      {
        id: "teacher_name",
        accessorKey: "teacher_name",
        header: t("table.teacher"),
        sortingFn: arabicSortFn,
        cell: ({ row }) => (
          <div className="font-semibold text-default-900 text-sm">
            {row.original.teacher_name || "—"}
          </div>
        ),
      },
      {
        id: "teacher_type",
        accessorKey: "teacher_type",
        header: t("table.type"),
        sortingFn: arabicSortFn,
        cell: ({ row }) => {
          const meta = getTeacherTypeMeta(row.original.teacher_type, t);
          return (
            <Badge variant="soft" color={meta.color} className="whitespace-nowrap">
              {meta.label}
            </Badge>
          );
        },
      },
      {
        id: "period_a",
        accessorFn: (row) => Number(row.delta?.egp?.a ?? row.period_a?.total_egp ?? 0),
        header: () => (
          <span className="truncate block max-w-[180px]" title={periodALabel}>
            {t("table.periodA")}
          </span>
        ),
        cell: ({ row }) => {
          const egpA = row.original.delta?.egp?.a ?? row.original.period_a?.total_egp ?? 0;
          const kwdA = row.original.delta?.kwd?.a ?? row.original.period_a?.total_kwd ?? 0;
          return (
            <div className="flex flex-col gap-0.5 text-xs tabular-nums whitespace-nowrap">
              <span className="font-semibold text-sky-700 dark:text-sky-400">
                {formatCurrency(egpA, "egp", locale)}
              </span>
              <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                {formatCurrency(kwdA, "kwd", locale)}
              </span>
            </div>
          );
        },
      },
      {
        id: "period_b",
        accessorFn: (row) => Number(row.delta?.egp?.b ?? row.period_b?.total_egp ?? 0),
        header: () => (
          <span className="truncate block max-w-[180px]" title={periodBLabel}>
            {t("table.periodB")}
          </span>
        ),
        cell: ({ row }) => {
          const egpB = row.original.delta?.egp?.b ?? row.original.period_b?.total_egp ?? 0;
          const kwdB = row.original.delta?.kwd?.b ?? row.original.period_b?.total_kwd ?? 0;
          return (
            <div className="flex flex-col gap-0.5 text-xs tabular-nums whitespace-nowrap">
              <span className="font-semibold text-sky-700 dark:text-sky-400">
                {formatCurrency(egpB, "egp", locale)}
              </span>
              <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                {formatCurrency(kwdB, "kwd", locale)}
              </span>
            </div>
          );
        },
      },
      {
        id: "change",
        accessorFn: (row) => Number(row.delta?.egp?.diff ?? 0),
        header: t("table.change"),
        cell: ({ row }) => {
          const d = row.original.delta;
          const showHours =
            Number(d?.hours?.a ?? 0) !== 0 || Number(d?.hours?.b ?? 0) !== 0;
          const showBooks =
            Number(d?.books_qty?.a ?? 0) !== 0 ||
            Number(d?.books_qty?.b ?? 0) !== 0;
          const showBookings =
            Number(d?.bookings_count?.a ?? 0) !== 0 ||
            Number(d?.bookings_count?.b ?? 0) !== 0;
          return (
            <div className="flex flex-col items-start gap-1">
              <CurrencyDiffChip
                metric={d?.egp}
                currency="egp"
                locale={locale}
                t={t}
              />
              <CurrencyDiffChip
                metric={d?.kwd}
                currency="kwd"
                locale={locale}
                t={t}
              />
              {(showHours || showBooks || showBookings) && (
                <div className="text-[11px] text-muted-foreground tabular-nums">
                  {showHours && (
                    <span className="me-2">
                      {t("units.hoursShort")}: {d?.hours?.a ?? 0} →{" "}
                      {d?.hours?.b ?? 0}
                    </span>
                  )}
                  {showBooks && (
                    <span className="me-2">
                      {t("units.booksShort")}: {d?.books_qty?.a ?? 0} →{" "}
                      {d?.books_qty?.b ?? 0}
                    </span>
                  )}
                  {showBookings && (
                    <span>
                      {locale === "ar" ? "حجوزات" : "Bookings"}:{" "}
                      {d?.bookings_count?.a ?? 0} → {d?.bookings_count?.b ?? 0}
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        },
      },
      {
        id: "actions",
        enableSorting: false,
        header: t("table.details"),
        cell: ({ row }) => (
          <Button
            size="sm"
            variant="outline"
            className="gap-1.5 text-xs whitespace-nowrap"
            onClick={(e) => {
              e.stopPropagation();
              onSelectTeacher?.(row.original);
            }}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{t("table.viewDetails")}</span>
          </Button>
        ),
      },
    ],
    [locale, onSelectTeacher, periodALabel, periodBLabel, t]
  );

  const table = useReactTable({
    data: sortedTeachers,
    columns,
    state: { sorting, pagination },
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  return (
    <Card className="shadow-sm border-border overflow-hidden">
      <CardHeader className="border-b border-border py-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle className="text-base font-bold text-default-900">
              {t("table.title")}
            </CardTitle>
            <span className="text-xs text-muted-foreground">
              ({t("table.totalCount", { count: teachers.length })})
            </span>
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="teacher-archive-sort"
              className="text-xs font-medium text-muted-foreground whitespace-nowrap"
            >
              {t("sort.label")}:
            </label>
            <select
              id="teacher-archive-sort"
              value={sortKey}
              onChange={(e) => {
                setSortKey(e.target.value);
                setSorting([]);
              }}
              className="h-8 rounded-md border border-input bg-background px-2.5 text-xs text-default-900 shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <option value="egp_b_desc">{t("sort.egp_b_desc")}</option>
              <option value="egp_diff_desc">{t("sort.egp_diff_desc")}</option>
              <option value="egp_diff_asc">{t("sort.egp_diff_asc")}</option>
              <option value="kwd_b_desc">{t("sort.kwd_b_desc")}</option>
              <option value="hours_b_desc">{t("sort.hours_b_desc")}</option>
              <option value="books_b_desc">{t("sort.books_b_desc")}</option>
              <option value="name_asc">{t("sort.name_asc")}</option>
            </select>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {teachers.length === 0 ? (
          <div className="py-16 px-6 text-center text-muted-foreground text-sm">
            {t("table.empty")}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow key={headerGroup.id}>
                      {headerGroup.headers.map((header) => {
                        const canSort = header.column.getCanSort();
                        const sortDir = header.column.getIsSorted();
                        return (
                          <TableHead
                            key={header.id}
                            className="whitespace-nowrap text-start"
                          >
                            {header.isPlaceholder ? null : canSort ? (
                              <button
                                type="button"
                                onClick={header.column.getToggleSortingHandler()}
                                className={`inline-flex items-center gap-1 transition-colors font-semibold ${
                                  sortDir
                                    ? "text-primary"
                                    : "hover:text-default-900"
                                }`}
                              >
                                {flexRender(
                                  header.column.columnDef.header,
                                  header.getContext()
                                )}
                                {sortDir === "asc" ? (
                                  <ArrowUp className="w-3.5 h-3.5 text-primary" />
                                ) : sortDir === "desc" ? (
                                  <ArrowDown className="w-3.5 h-3.5 text-primary" />
                                ) : (
                                  <ArrowUpDown className="w-3.5 h-3.5 opacity-40" />
                                )}
                              </button>
                            ) : (
                              flexRender(
                                header.column.columnDef.header,
                                header.getContext()
                              )
                            )}
                          </TableHead>
                        );
                      })}
                    </TableRow>
                  ))}
                </TableHeader>

                <TableBody>
                  {table.getRowModel().rows.map((row) => (
                    <TableRow
                      key={row.id}
                      onClick={() => onSelectTeacher?.(row.original)}
                      className="cursor-pointer hover:bg-muted/50 transition-colors"
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id} className="align-middle">
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="border-t border-border">
              <div className="flex justify-center pt-3 px-4 text-xs text-muted-foreground">
                {t("table.summaryPageInfo", {
                  count: teachers.length,
                  page: table.getState().pagination.pageIndex + 1,
                  total: Math.max(table.getPageCount(), 1),
                })}
              </div>
              {table.getPageCount() > 1 && (
                <Box dir="ltr" className="flex justify-center mt-2 p-3">
                  <Pagination
                    count={table.getPageCount()}
                    page={table.getState().pagination.pageIndex + 1}
                    onChange={(e, value) => table.setPageIndex(value - 1)}
                    variant="outlined"
                    shape="rounded"
                    sx={{
                      "& .MuiPaginationItem-page.Mui-selected": {
                        backgroundColor: "#2563eb",
                        color: "#fff",
                      },
                      "& .MuiPaginationItem-page": {
                        backgroundColor: "#e0e7ff",
                        color: "#2563eb",
                      },
                    }}
                  />
                </Box>
              )}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
