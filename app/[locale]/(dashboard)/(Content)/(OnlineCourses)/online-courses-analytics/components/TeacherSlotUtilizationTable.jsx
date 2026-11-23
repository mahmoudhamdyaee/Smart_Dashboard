"use client";

import React, { useState, useEffect } from "react";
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
import { Input } from "@/components/ui/input";
import { Users, CalendarCheck, CalendarX, Search } from "lucide-react";
import CommonPagination from "@/components/CommonPagination";

export const TeacherSlotUtilizationTable = ({
  teachersData,
  teachers: propTeachers = [],
  dir,
}) => {
  const t = useTranslations("SmartAnalytics");

  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const PER_PAGE = 10;

  const teachersList =
    teachersData?.teachers ||
    teachersData?.top_teachers ||
    (Array.isArray(teachersData) ? teachersData : propTeachers);

  const totalTeachers =
    teachersData?.total_teachers_count ?? teachersList.length;
  const activeTeachers =
    teachersData?.active_teachers_in_period ?? teachersList.length;

  // Filter teachers by search query (teacher name or subject)
  const filteredTeachers = teachersList.filter((tc) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.trim().toLowerCase();
    return (
      tc.teacher_name?.toLowerCase().includes(q) ||
      tc.subject?.toLowerCase().includes(q)
    );
  });

  // Reset page to 1 when search or list changes
  useEffect(() => {
    setPage(1);
  }, [searchQuery, teachersList]);

  const totalPages = Math.ceil(filteredTeachers.length / PER_PAGE) || 1;
  const paginatedTeachers = filteredTeachers.slice(
    (page - 1) * PER_PAGE,
    page * PER_PAGE
  );

  return (
    <Card className="shadow-sm mb-6 overflow-hidden">
      <CardHeader className="border-b border-border pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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

          {/* Teacher Count Badges */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Badge
              variant="soft"
              color="secondary"
              className="px-3 py-1.5 rounded-lg text-default-700 font-semibold gap-1.5"
            >
              <Users className="w-3.5 h-3.5 text-muted-foreground" />
              <span>
                {t("online.totalTeachersCount")}{" "}
                <b className="font-bold text-default-900">{totalTeachers}</b>
              </span>
            </Badge>

            <Badge
              variant="soft"
              color="primary"
              className="px-3 py-1.5 rounded-lg font-semibold gap-1.5"
            >
              <CalendarCheck className="w-3.5 h-3.5 text-primary" />
              <span>
                {t("online.activeTeachersCount")}{" "}
                <b className="font-bold">{activeTeachers}</b>
              </span>
            </Badge>
          </div>
        </div>
      </CardHeader>

      {/* Search Toolbar */}
      <div className="p-4 bg-muted/20 border-b border-border flex flex-wrap items-center justify-between gap-4">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-muted-foreground absolute start-3 top-1/2 -translate-y-1/2" />
          <Input
            type="text"
            placeholder={t("online.searchTeacherPlaceholder")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="ps-9 h-9 text-xs bg-background"
          />
        </div>

        <div className="text-xs text-muted-foreground font-medium">
          {t("online.showingTeachers", {
            shown: filteredTeachers.length,
            total: teachersList.length,
          })}
        </div>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-default-50">
            <TableRow>
              <TableHead>{t("online.teacherName")}</TableHead>
              <TableHead>{t("online.subject")}</TableHead>
              <TableHead>{t("online.bookedSlots")}</TableHead>
              <TableHead>{t("online.availableSlots")}</TableHead>
              <TableHead className="min-w-[200px]">
                               <div className="w-full flex justify-start">
                {t("online.utilizationRate")}
</div>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-border">
            {paginatedTeachers.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="text-center rtl:last:text-center py-8 text-muted-foreground"
                >
                  {searchQuery.trim()
                    ? t("recorded.noFilteredResults")
                    : t("common.noData")}
                </TableCell>
              </TableRow>
            ) : (
              paginatedTeachers.map((tc, idx) => {
                const rate = Number(tc.utilization_rate || 0);
                const isHigh = rate >= 60;
                const isMedium = rate >= 30 && rate < 60;
                const progressColor = isHigh
                  ? "success"
                  : isMedium
                  ? "warning"
                  : "destructive";

                return (
                  <TableRow
                    key={tc.teacher_id || idx}
                    className="hover:bg-muted/50 transition-colors"
                  >
                    <TableCell className="font-semibold text-default-900">
                      {tc.teacher_name}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-medium text-xs">
                        {tc.subject}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-bold text-primary">
                      <span className="inline-flex items-center gap-1">
                        <CalendarCheck className="w-3.5 h-3.5 text-primary" />
                        {tc.booked_slots_count} {t("common.session")}
                      </span>
                    </TableCell>
                    <TableCell className="font-semibold text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <CalendarX className="w-3.5 h-3.5" />
                        {tc.available_slots_count}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Progress
                          value={rate}
                          color={progressColor}
                          size="sm"
                          className="flex-1"
                          dir={dir}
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

      {filteredTeachers.length > PER_PAGE && (
        <div className="pagination p-4 border-t border-border">
          <CommonPagination
            pagination={{
              current_page: page,
              per_page: PER_PAGE,
              total: filteredTeachers.length,
              last_page: totalPages,
            }}
            page={page}
            setPage={setPage}
          />
        </div>
      )}
    </Card>
  );
};
