"use client";

import React from "react";
import { useTranslations } from "next-intl";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import SessionAttendanceButton from "@/components/live-class/SessionAttendanceButton";

export default function PackageSessionsModal({ isOpen, onClose, packageData }) {
  const t = useTranslations();
  const locale = t("locale");
  if (!packageData) return null;

  const executedSessions = packageData.executed_sessions || [];
  const futureSessions = packageData.future_sessions || [];

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        dir={locale === "ar" ? "rtl" : "ltr"}
        size="3xl"
        className="max-h-[85vh] overflow-y-auto"
      >
        <DialogHeader className="border-b pb-3">
          <DialogTitle className="text-lg font-medium text-default-800">
            {t("settlements.table.packageDetails")} (
            {packageData.student_name || packageData.user || "---"})
          </DialogTitle>
          <div className="text-sm text-muted-foreground mt-1">
            {packageData.grade || "---"} -{" "}
            {packageData.course || packageData.subject || "---"}
          </div>
        </DialogHeader>

        <div className="space-y-6 pt-2">
          {/* الحصص المنفذة */}
          <div>
            <h4 className="text-sm font-semibold text-default-800 mb-2">
              {t("settlements.table.executedSessions")} (
              {executedSessions.length})
            </h4>
            {executedSessions.length === 0 ? (
              <p className="text-xs text-muted-foreground py-2">
                {t("settlements.table.noExecutedSessions")}
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("settlements.table.session")}</TableHead>
                    <TableHead>{t("settlements.table.date")}</TableHead>
                    <TableHead>{t("settlements.table.time")}</TableHead>
                    <TableHead>{t("settlements.table.hours")}</TableHead>
                    <TableHead>{t("settlements.table.salary")}</TableHead>
                    <TableHead>{t("settlements.table.status")}</TableHead>
                    <TableHead>{t("attendance.column")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {executedSessions.map((s, idx) => (
                    <TableRow key={s.id || idx}>
                      <TableCell className="font-medium">#{idx + 1}</TableCell>
                      <TableCell>{s.date || "---"}</TableCell>
                      <TableCell>
                        {s.time ||
                          `${s.from_time || ""} - ${s.to_time || ""}` ||
                          "---"}
                      </TableCell>
                      <TableCell>{s.hours || 1}</TableCell>
                      <TableCell className="font-semibold">
                        {s.teacher_profit ?? s.salary ?? 0}
                      </TableCell>
                      <TableCell>
                        {t("settlements.table.executedStatus")}
                      </TableCell>
                      <TableCell>
                        <SessionAttendanceButton
                          attendance={s.attendance}
                          sessionTitle={[
                            packageData.course || packageData.subject,
                            s.date,
                          ]
                            .filter(Boolean)
                            .join(" • ")}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>

          {/* الحصص المستقبلية */}
          <div>
            <h4 className="text-sm font-semibold text-default-800 mb-2">
              {t("settlements.table.futureSessions")} ({futureSessions.length})
            </h4>
            {futureSessions.length === 0 ? (
              <p className="text-xs text-muted-foreground py-2">
                {t("settlements.table.noFutureSessions")}
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("settlements.table.session")}</TableHead>
                    <TableHead>{t("settlements.table.date")}</TableHead>
                    <TableHead>{t("settlements.table.time")}</TableHead>
                    <TableHead>{t("settlements.table.hours")}</TableHead>
                    <TableHead>{t("settlements.table.salary")}</TableHead>
                    <TableHead>{t("settlements.table.status")}</TableHead>
                    <TableHead>{t("attendance.column")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {futureSessions.map((s, idx) => (
                    <TableRow key={s.id || idx}>
                      <TableCell className="font-medium">
                        #{executedSessions.length + idx + 1}
                      </TableCell>
                      <TableCell>{s.date || "---"}</TableCell>
                      <TableCell>
                        {s.time ||
                          `${s.from_time || ""} - ${s.to_time || ""}` ||
                          "---"}
                      </TableCell>
                      <TableCell>{s.hours || 1}</TableCell>
                      <TableCell className="font-semibold">
                        {s.teacher_profit ?? s.salary ?? 0}
                      </TableCell>
                      <TableCell>
                        {t("settlements.table.futureStatus")}
                      </TableCell>
                      <TableCell>
                        <SessionAttendanceButton
                          attendance={s.attendance}
                          sessionTitle={[
                            packageData.course || packageData.subject,
                            s.date,
                          ]
                            .filter(Boolean)
                            .join(" • ")}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
