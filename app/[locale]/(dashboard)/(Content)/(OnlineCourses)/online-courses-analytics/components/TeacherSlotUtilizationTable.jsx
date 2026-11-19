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
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Users, CalendarCheck, CalendarX } from "lucide-react";

export const TeacherSlotUtilizationTable = ({ teachers = [] }) => {
  const t = useTranslations("SmartAnalytics");

  return (
    <Card className="shadow-sm mb-6 overflow-hidden">
      <CardHeader className="border-b border-border pb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-primary/10 text-primary rounded-lg">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <CardTitle className="text-base font-bold text-default-900">
              {t("online.teacherCapacityTitle")}
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">
              {t("online.teacherCapacitySub")}
            </p>
          </div>
        </div>
      </CardHeader>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-default-50">
            <TableRow>
              <TableHead className="py-3.5 px-6 text-start">{t("online.teacherName")}</TableHead>
              <TableHead className="py-3.5 px-4 text-center">{t("online.subject")}</TableHead>
              <TableHead className="py-3.5 px-4 text-center">{t("online.bookedSlots")}</TableHead>
              <TableHead className="py-3.5 px-4 text-center">{t("online.availableSlots")}</TableHead>
              <TableHead className="py-3.5 px-6 text-center min-w-[200px]">{t("online.utilizationRate")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-border">
            {teachers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                  {t("common.noData")}
                </TableCell>
              </TableRow>
            ) : (
              teachers.map((tc, idx) => {
                const rate = Number(tc.utilization_rate || 0);
                const isHigh = rate >= 60;
                const isMedium = rate >= 30 && rate < 60;
                const progressColor = isHigh ? "success" : isMedium ? "warning" : "destructive";

                return (
                  <TableRow
                    key={tc.teacher_id || idx}
                    className="hover:bg-muted/50 transition-colors"
                  >
                    <TableCell className="py-4 px-6 font-semibold text-default-900">
                      {tc.teacher_name}
                    </TableCell>
                    <TableCell className="py-4 px-4 text-center">
                      <Badge variant="outline" className="font-medium text-xs">
                        {tc.subject}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-4 px-4 text-center font-bold text-primary">
                      <span className="inline-flex items-center gap-1">
                        <CalendarCheck className="w-3.5 h-3.5 text-primary" />
                        {tc.booked_slots_count} {t("common.session")}
                      </span>
                    </TableCell>
                    <TableCell className="py-4 px-4 text-center font-semibold text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <CalendarX className="w-3.5 h-3.5" />
                        {tc.available_slots_count}
                      </span>
                    </TableCell>
                    <TableCell className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <Progress
                          value={rate}
                          color={progressColor}
                          size="sm"
                          className="flex-1"
                        />
                        <span
                          className={`text-xs font-bold min-w-[45px] text-left ${
                            isHigh
                              ? "text-success"
                              : isMedium
                              ? "text-warning"
                              : "text-destructive"
                          }`}
                        >
                          {rate}%
                        </span>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
};
