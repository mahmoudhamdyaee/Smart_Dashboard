"use client";

import React from "react";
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
  const totalStudents = terms.reduce(
    (acc, curr) => acc + (Number(curr.students_count) || 0),
    0
  );
  const totalSubscriptions = terms.reduce(
    (acc, curr) => acc + (Number(curr.subscriptions_count) || 0),
    0
  );
  const totalRevenue = terms.reduce(
    (acc, curr) => acc + (Number(curr.revenue_kwd) || 0),
    0
  );

  return (
    <Card className="shadow-sm mb-6 overflow-hidden">
      <CardHeader className="border-b border-border pb-4">
        <div>
          <CardTitle className="text-base font-bold text-default-900">
            تفاصيل اشتراكات الفصول الدراسية (الترمات)
          </CardTitle>
          <p className="text-xs text-muted-foreground mt-1">
            مقارنة أعداد الطلاب المشتركين وحجم الاشتراكات الكلية والإيرادات لكل فصل دراسي
          </p>
        </div>
      </CardHeader>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-default-50">
            <TableRow>
              <TableHead className="py-3.5 px-6 text-start">الفصل الدراسي</TableHead>
              <TableHead className="py-3.5 px-4 text-center">الطلاب المشتركون</TableHead>
              <TableHead className="py-3.5 px-4 text-center">إجمالي الاشتراكات</TableHead>
              <TableHead className="py-3.5 px-4 text-center">
                معدل الاشتراكات / طالب
              </TableHead>
              <TableHead className="py-3.5 px-6 text-center">الإيرادات (د.ك)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-border">
            {terms.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                  لا توجد بيانات متاحة للترمات
                </TableCell>
              </TableRow>
            ) : (
              terms.map((term) => {
                const students = Number(term.students_count) || 0;
                const subs = Number(term.subscriptions_count) || 0;
                const revenue = Number(term.revenue_kwd) || 0;
                const avgPerStudent =
                  students > 0 ? (subs / students).toFixed(1) : "0";

                return (
                  <TableRow
                    key={term.term_id}
                    className="hover:bg-muted/50 transition-colors"
                  >
                    <TableCell className="py-4 px-6 font-medium text-default-900">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="font-semibold">
                          #{term.term_id}
                        </Badge>
                        <span>{term.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="py-4 px-4 text-center font-semibold text-default-800">
                      {students.toLocaleString()}
                    </TableCell>
                    <TableCell className="py-4 px-4 text-center font-semibold text-primary">
                      {subs.toLocaleString()}
                    </TableCell>
                    <TableCell className="py-4 px-4 text-center text-default-700">
                      {avgPerStudent} اشتراك / طالب
                    </TableCell>
                    <TableCell className="py-4 px-6 text-center font-bold text-success">
                      {revenue.toLocaleString()} د.ك
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>

          {terms.length > 0 && (
            <tfoot className="bg-default-100/60 font-bold border-t-2 border-border">
              <TableRow>
                <TableCell className="py-3.5 px-6 text-default-900">
                  الإجمالي الكلي
                </TableCell>
                <TableCell className="py-3.5 px-4 text-center text-default-900">
                  {totalStudents.toLocaleString()} طالب
                </TableCell>
                <TableCell className="py-3.5 px-4 text-center text-primary">
                  {totalSubscriptions.toLocaleString()} اشتراك
                </TableCell>
                <TableCell className="py-3.5 px-4 text-center text-default-700">
                  {totalStudents > 0
                    ? (totalSubscriptions / totalStudents).toFixed(1)
                    : "0"}{" "}
                  اشتراك / طالب
                </TableCell>
                <TableCell className="py-3.5 px-6 text-center text-success">
                  {totalRevenue.toLocaleString()} د.ك
                </TableCell>
              </TableRow>
            </tfoot>
          )}
        </Table>
      </div>
    </Card>
  );
};

