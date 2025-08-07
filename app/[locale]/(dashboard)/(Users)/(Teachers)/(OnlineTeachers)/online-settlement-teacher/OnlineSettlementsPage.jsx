"use client";

import React, { useEffect } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { CircularProgress } from "@/components/ui/progress";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Dialog, DialogTrigger, DialogContent } from "@/components/ui/dialog";
import PaginationSection from "./PaginationSection";

export default function OnlineSettlementsPage({ hook, session }) {
  const t = useTranslations();

  const {
    settlements,
    fetchSettlementAccounts,
    settleAllAccounts,
    loading,
    settlementsPage,
    setSettlementsPage,
    settlementsPagination,
    settlementOptions,
  } = hook;

  const allowedRoles = ["super_admin"];
  const userHasAccess = session?.roles?.some((role) =>
    allowedRoles.includes(role.name)
  );

  useEffect(() => {
    fetchSettlementAccounts(settlementsPage);
  }, [settlementsPage]);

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
          </div>
        </div>

        {/* Settle Button & Dialog - Restricted */}
        {userHasAccess && (
          <Dialog>
            <DialogTrigger asChild>
              <Button color="primary">{t("settlements.settleAll")}</Button>
            </DialogTrigger>
            <DialogContent>
              <h3 className="text-lg font-bold">
                {t("settlements.confirmTitle")}
              </h3>
              <p className="py-2">{t("settlements.confirmMessageAll")}</p>
              <div className="flex justify-end gap-4 pt-2">
                <Button variant="outline">{t("settlements.cancel")}</Button>
                <Button color="success" onClick={settleAllAccounts}>
                  {t("settlements.confirm")}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Table - Always visible */}
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("settlements.table.date")}</TableHead>
              <TableHead>{t("settlements.table.time")}</TableHead>
              <TableHead>{t("settlements.table.teacherName")}</TableHead>
              <TableHead>{t("settlements.table.userName")}</TableHead>
              <TableHead>{t("settlements.table.salary")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center">
                  <CircularProgress loading size="xs" className="w-6 h-6" />
                </TableCell>
              </TableRow>
            ) : (
              settlements?.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{item.date}</TableCell>
                  <TableCell>{`${item.start_time} - ${item.end_time}`}</TableCell>
                  <TableCell>{item.teacher}</TableCell>
                  <TableCell>{item.user}</TableCell>
                  <TableCell>${item.salary}</TableCell>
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
    </section>
  );
}
