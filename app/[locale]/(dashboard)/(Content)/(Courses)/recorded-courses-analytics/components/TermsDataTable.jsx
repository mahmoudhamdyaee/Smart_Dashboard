"use client";

import React from "react";
import { useTranslations } from "next-intl";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const TermsDataTable = ({ terms = [] }) => {
  const t = useTranslations("SmartAnalytics");

  const totalStudents = terms.reduce(
    (acc, curr) => acc + (Number(curr.students_count) || 0),
    0,
  );
  const totalSubscriptions = terms.reduce(
    (acc, curr) => acc + (Number(curr.subscriptions_count) || 0),
    0,
  );
  const totalRevenue = terms.reduce(
    (acc, curr) => acc + (Number(curr.revenue_kwd) || 0),
    0,
  );

  const getStatusBadge = (status, label) => {
    switch (status) {
      case "active":
        return (
          <Badge color="primary" variant="soft" className="font-semibold">
            {label || t("common.currentTerm")}
          </Badge>
        );
      case "completed":
        return (
          <Badge color="success" variant="soft" className="font-semibold">
            {label || t("common.completed")}
          </Badge>
        );
      case "upcoming":
      default:
        return (
          <Badge color="secondary" variant="soft" className="font-semibold">
            {label || t("common.upcoming")}
          </Badge>
        );
    }
  };

  return (
    <Card className="shadow-sm mb-6 overflow-hidden">
      <CardHeader className="border-b border-border pb-4">
        <div>
          <CardTitle className="text-base font-bold text-default-900">
            {t("recorded.termsTableTitle")}
          </CardTitle>
          <p className="text-xs text-muted-foreground mt-1">
            {t("recorded.termsTableSub")}
          </p>
        </div>
      </CardHeader>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-default-50">
            <TableRow>
              <TableHead>{t("recorded.termAndYear")}</TableHead>
              <TableHead>{t("recorded.termStatus")}</TableHead>
              <TableHead>{t("recorded.enrolledStudents")}</TableHead>
              <TableHead>{t("recorded.totalSubscriptions")}</TableHead>
              <TableHead>{t("recorded.revenue")}</TableHead>
              <TableHead>
                <div className="w-full flex justify-start">
                  {t("recorded.avgPerStudent")}
                </div>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-border">
            {terms.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center py-8 text-muted-foreground"
                >
                  {t("common.noData")}
                </TableCell>
              </TableRow>
            ) : (
              terms.map((term, idx) => {
                const students = Number(term.students_count) || 0;
                const subs = Number(term.subscriptions_count) || 0;
                const revenue = Number(term.revenue_kwd) || 0;
                const avgRevenue =
                  Number(term.average_revenue_per_student) || 0;

                return (
                  <TableRow
                    key={term.period_key || idx}
                    className="hover:bg-muted/50 transition-colors"
                  >
                    <TableCell className="py-4 px-6 font-semibold text-default-900">
                      {term.period_label ||
                        term.term_name ||
                        `Term ${term.term_id}`}
                    </TableCell>
                    <TableCell className="py-4 px-4 text-center">
                      {getStatusBadge(term.status, term.status_label)}
                    </TableCell>
                    <TableCell className="py-4 px-4 text-center font-semibold text-default-800">
                      {students.toLocaleString()} {t("common.student")}
                    </TableCell>
                    <TableCell className="py-4 px-4 text-center font-semibold text-primary">
                      {subs.toLocaleString()} {t("common.subscription")}
                    </TableCell>
                    <TableCell className="py-4 px-6 text-center font-bold text-success">
                      {revenue.toLocaleString()} {t("common.kwd")}
                    </TableCell>
                    <TableCell className="py-4 px-6 text-center font-semibold text-default-700">
                      {avgRevenue.toLocaleString()} {t("common.kwd")}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>

          {terms.length > 0 && (
            <tfoot className="bg-default-50/80 font-bold border-t border-border">
              <TableRow>
                <TableCell className="py-4 px-6 text-default-900" colSpan={2}>
                  {t("common.overallTotal")}
                </TableCell>
                <TableCell className="py-4 px-4 text-center text-default-900">
                  {totalStudents.toLocaleString()} {t("common.student")}
                </TableCell>
                <TableCell className="py-4 px-4 text-center text-primary">
                  {totalSubscriptions.toLocaleString()}{" "}
                  {t("common.subscription")}
                </TableCell>
                <TableCell className="py-4 px-6 text-center text-success">
                  {totalRevenue.toLocaleString()} {t("common.kwd")}
                </TableCell>
                <TableCell className="py-4 px-6 text-center text-default-700">
                  {totalStudents > 0
                    ? (totalRevenue / totalStudents).toFixed(2)
                    : "0"}{" "}
                  {t("common.kwd")}
                </TableCell>
              </TableRow>
            </tfoot>
          )}
        </Table>
      </div>
    </Card>
  );
};
