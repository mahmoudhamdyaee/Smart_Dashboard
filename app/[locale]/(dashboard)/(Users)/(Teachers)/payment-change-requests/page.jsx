"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Check, X, Search, RefreshCw, Loader2 } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { usePaymentChangeRequestsHook } from "./usePaymentChangeRequestsHook";

const STATUS_BADGE_CLASS = {
  pending:
    "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-700",
  approved:
    "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700",
  rejected:
    "bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-700",
};

function PaymentValueCell({ link, method, emptyLabel }) {
  if (!link && !method) {
    return <span className="text-muted-foreground text-sm">{emptyLabel}</span>;
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span dir="ltr" className="text-sm font-medium break-all">
        {link || emptyLabel}
      </span>
      {method && (
        <Badge variant="outline" className="text-xs font-normal whitespace-nowrap">
          {method}
        </Badge>
      )}
    </div>
  );
}

export default function PaymentChangeRequestsPage() {
  const t = useTranslations("PaymentChangeRequests");
  const locale = useLocale();
  const isRtl = locale === "ar";

  const {
    requests,
    meta,
    pendingCount,
    loading,
    actionLoadingId,
    fetchRequests,
    approveRequest,
    rejectRequest,
  } = usePaymentChangeRequestsHook();

  const [statusFilter, setStatusFilter] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);

  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadData = useCallback(() => {
    fetchRequests({
      page,
      status: statusFilter,
      search: debouncedSearch,
      perPage: 20,
    });
  }, [fetchRequests, page, statusFilter, debouncedSearch]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleStatusChange = (value) => {
    setStatusFilter(value);
    setPage(1);
  };

  const handleApprove = async (id) => {
    const ok = await approveRequest(id);
    if (ok) {
      loadData();
    }
  };

  const openRejectDialog = (row) => {
    setRejectTarget(row);
    setRejectionReason("");
  };

  const closeRejectDialog = () => {
    setRejectTarget(null);
    setRejectionReason("");
  };

  const handleConfirmReject = async () => {
    if (!rejectTarget) return;
    const ok = await rejectRequest(rejectTarget.id, rejectionReason);
    if (ok) {
      closeRejectDialog();
      loadData();
    }
  };

  const formatDate = (value) => {
    if (!value) return t("noData");
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleString(locale === "ar" ? "ar-EG" : "en-GB", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-6 p-1">
      <ToastContainer position={isRtl ? "top-left" : "top-right"} rtl={isRtl} />

      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="text-xl font-bold">{t("title")}</CardTitle>
              <Badge
                variant="outline"
                className={STATUS_BADGE_CLASS.pending}
              >
                {t("pendingCount", { count: pendingCount })}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={loadData}
            disabled={loading}
            className="gap-2 self-start sm:self-auto"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            {t("actions.refresh")}
          </Button>
        </CardHeader>

        <CardContent className="space-y-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <Tabs
              value={statusFilter}
              onValueChange={handleStatusChange}
              className="w-full lg:w-auto"
            >
              <TabsList className="grid w-full grid-cols-4 lg:w-auto">
                <TabsTrigger value="all">{t("tabs.all")}</TabsTrigger>
                <TabsTrigger value="pending">{t("tabs.pending")}</TabsTrigger>
                <TabsTrigger value="approved">{t("tabs.approved")}</TabsTrigger>
                <TabsTrigger value="rejected">{t("tabs.rejected")}</TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="relative w-full lg:w-80">
              <Search className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground start-3" />
              <Input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={t("searchPlaceholder")}
                className="ps-9"
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("columns.teacher")}</TableHead>
                  <TableHead>{t("columns.currentPayment")}</TableHead>
                  <TableHead>{t("columns.requestedPayment")}</TableHead>
                  <TableHead>{t("columns.status")}</TableHead>
                  <TableHead>{t("columns.date")}</TableHead>
                  <TableHead className="text-center">
                    {t("columns.actions")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-32 text-center">
                      <div className="flex items-center justify-center gap-2 text-muted-foreground">
                        <Loader2 className="h-5 w-5 animate-spin" />
                      </div>
                    </TableCell>
                  </TableRow>
                ) : requests.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="h-32 text-center text-muted-foreground"
                    >
                      {t("empty")}
                    </TableCell>
                  </TableRow>
                ) : (
                  requests.map((row) => {
                    const isBusy = actionLoadingId === row.id;
                    const badgeClass =
                      STATUS_BADGE_CLASS[row.status] ||
                      "bg-muted text-foreground";
                    return (
                      <TableRow key={row.id}>
                        <TableCell>
                          <div className="font-medium">
                            {row.teacher?.name || t("noData")}
                          </div>
                          {row.teacher?.phone && (
                            <div
                              dir="ltr"
                              className="text-xs text-muted-foreground"
                            >
                              {row.teacher.phone}
                            </div>
                          )}
                        </TableCell>

                        <TableCell>
                          <PaymentValueCell
                            link={row.current_payment_link}
                            method={row.current_payment_method}
                            emptyLabel={t("noData")}
                          />
                        </TableCell>

                        <TableCell>
                          <PaymentValueCell
                            link={row.requested_payment_link}
                            method={row.requested_payment_method}
                            emptyLabel={t("noData")}
                          />
                        </TableCell>

                        <TableCell>
                          <div className="space-y-1">
                            <Badge variant="outline" className={badgeClass}>
                              {t(`status.${row.status}`)}
                            </Badge>
                            {row.rejection_reason && (
                              <p className="max-w-xs text-xs text-muted-foreground">
                                {t("rejectionReason")} {row.rejection_reason}
                              </p>
                            )}
                            {row.reviewer?.name && (
                              <p className="text-xs text-muted-foreground">
                                {t("reviewedBy")} {row.reviewer.name}
                              </p>
                            )}
                          </div>
                        </TableCell>

                        <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                          <div>{formatDate(row.created_at)}</div>
                        </TableCell>

                        <TableCell>
                          {row.status === "pending" ? (
                            <div className="flex items-center justify-center gap-2">
                              <Button
                                type="button"
                                size="sm"
                                disabled={isBusy}
                                onClick={() => handleApprove(row.id)}
                                className="gap-1 bg-emerald-600 text-white hover:bg-emerald-700"
                              >
                                {isBusy ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Check className="h-3.5 w-3.5" />
                                )}
                                {t("actions.approve")}
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                disabled={isBusy}
                                onClick={() => openRejectDialog(row)}
                                className="gap-1 border-rose-300 text-rose-700 hover:bg-rose-50 hover:text-rose-800 dark:border-rose-700 dark:text-rose-300 dark:hover:bg-rose-950/50"
                              >
                                <X className="h-3.5 w-3.5" />
                                {t("actions.reject")}
                              </Button>
                            </div>
                          ) : (
                            <div className="text-center text-xs text-muted-foreground">
                              {t("noData")}
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>

          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-sm text-muted-foreground">
              {t("pagination.showing", {
                current: meta.current_page || 1,
                last: meta.last_page || 1,
                total: meta.total || 0,
              })}
            </p>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={loading || (meta.current_page || 1) <= 1}
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              >
                {t("pagination.prev")}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={
                  loading || (meta.current_page || 1) >= (meta.last_page || 1)
                }
                onClick={() =>
                  setPage((prev) =>
                    Math.min(meta.last_page || 1, prev + 1),
                  )
                }
              >
                {t("pagination.next")}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => {
          if (!open) closeRejectDialog();
        }}
      >
        <DialogContent
          dir={isRtl ? "rtl" : "ltr"}
          className={isRtl ? "text-right" : "text-left"}
        >
          <DialogHeader className={isRtl ? "text-right sm:text-right" : "text-left"}>
            <DialogTitle>{t("rejectDialog.title")}</DialogTitle>
            <DialogDescription>
              {t("rejectDialog.description")}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label htmlFor="rejection_reason" className="block">
              {t("rejectDialog.reasonLabel")}
            </Label>
            <Textarea
              id="rejection_reason"
              dir={isRtl ? "rtl" : "ltr"}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder={t("rejectDialog.reasonPlaceholder")}
              rows={3}
            />
          </div>
          <DialogFooter className={`gap-2 sm:space-x-0 ${isRtl ? "sm:justify-end" : ""}`}>
            <Button
              type="button"
              variant="outline"
              onClick={closeRejectDialog}
              disabled={actionLoadingId === rejectTarget?.id}
            >
              {t("actions.cancel")}
            </Button>
            <Button
              type="button"
              disabled={actionLoadingId === rejectTarget?.id}
              onClick={handleConfirmReject}
              className="gap-1 bg-rose-600 text-white hover:bg-rose-700"
            >
              {actionLoadingId === rejectTarget?.id && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              {t("actions.confirmReject")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
