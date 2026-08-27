"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CircularProgress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { CalendarClock } from "lucide-react";
import ChangeScheduleDialog from "@/app/[locale]/(dashboard)/(Users)/(OnlineReservations)/show-online-reservations/ChangeScheduleDialog";

export default function TeacherBookingsTable({ loading, teacher, bookings, onRefresh }) {
  const t = useTranslations();
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);

  const isBookingPassed = (item) => {
    if (item?.is_passed !== undefined) return Boolean(item.is_passed);
    if (item?.status === 'completed' || item?.status === 'finished') return true;
    if (!item?.date && !item?.date_value) return false;

    try {
      const rawDate = item.date_value || item.date;
      const rawTime = item.end_time || item.start_time || item.time || "23:59";
      const dateObj = new Date(`${rawDate} ${rawTime}`);
      return !isNaN(dateObj.getTime()) && dateObj < new Date();
    } catch {
      return false;
    }
  };

  return (
    <section className="py-6 space-y-6">
      {/* Teacher Details Card */}
      {loading ? (
        <Card className="p-6 flex justify-center items-center h-[120px]">
          <CircularProgress loading size="xs" className="w-6 h-6 mx-auto" />
        </Card>
      ) : teacher ? (
        <Card className="p-6">
          <h3 className="text-xl font-medium text-default-800 mb-4 border-b pb-2">
            {t("settlements.bookings.teacherDetails")}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="font-semibold text-muted-foreground block mb-1">
                {t("settlements.table.teacherName")}
              </span>
              <span className="font-medium text-black dark:text-white">
                {teacher.name || "---"}
              </span>
            </div>
            <div>
              <span className="font-semibold text-muted-foreground block mb-1">
                {t("settlements.bookings.email")}
              </span>
              <span className="font-medium text-black dark:text-white">
                {teacher.email || "---"}
              </span>
            </div>
            <div>
              <span className="font-semibold text-muted-foreground block mb-1">
                {t("Teachers.table.phone")}
              </span>
              <span className="font-medium text-black dark:text-white">
                {teacher.phone || "---"}
              </span>
            </div>
            <div>
              <span className="font-semibold text-muted-foreground block mb-1">
                {t("settlements.bookings.gender")}
              </span>
              <span className="font-medium text-black dark:text-white">
                {teacher.gender
                  ? t(`settlements.bookings.${teacher.gender.toLowerCase()}`)
                  : "---"}
              </span>
            </div>
          </div>
        </Card>
      ) : null}

      {/* Bookings Card */}
      <Card>
        <div className="p-4 border-b">
          <h3 className="text-xl font-medium text-default-800">
            {t("settlements.bookings.title")}
          </h3>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("settlements.table.date")}</TableHead>
              <TableHead>{t("settlements.table.hours")}</TableHead>
              <TableHead>{t("settlements.table.grade")}</TableHead>
              <TableHead>{t("settlements.table.course")}</TableHead>
              <TableHead>{t("settlements.table.type")}</TableHead>
              <TableHead>{t("settlements.table.userName")}</TableHead>
              <TableHead>{t("settlements.table.salary")}</TableHead>
              <TableHead className="text-center">{t("settlements.table.actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center h-[200px]">
                  <CircularProgress
                    loading
                    size="xs"
                    className="w-6 h-6 mx-auto"
                  />
                </TableCell>
              </TableRow>
            ) : bookings?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center">
                  <div className="flex justify-center items-center h-[200px] text-muted-foreground">
                    {t("settlements.noData")}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              bookings.map((item, index) => {
                const passed = isBookingPassed(item);

                return (
                  <TableRow key={item.id || index}>
                    <TableCell>{item.date || "---"}</TableCell>
                    <TableCell>{item.hours || 0}</TableCell>
                    <TableCell>{item.grade || "---"}</TableCell>
                    <TableCell className="font-medium">
                      {item.course || "---"}
                    </TableCell>
                    <TableCell>{item.type || "---"}</TableCell>
                    <TableCell className="font-medium">
                      {item.user || "---"}
                    </TableCell>
                    <TableCell className="font-semibold">
                      {item.salary ?? 0}
                    </TableCell>
                    <TableCell className="text-center">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span>
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={passed}
                                onClick={() => {
                                  if (!passed) {
                                    setSelectedBooking(item);
                                    setIsScheduleOpen(true);
                                  }
                                }}
                                className="gap-1 text-xs"
                              >
                                <CalendarClock className="w-3.5 h-3.5" />
                                {t("Reservations.reschedule")}
                              </Button>
                            </span>
                          </TooltipTrigger>
                          {passed && (
                            <TooltipContent color="destructive">
                              <p className="text-xs">
                                {t("Reservations.cannotReschedulePassed")}
                              </p>
                            </TooltipContent>
                          )}
                        </Tooltip>
                      </TooltipProvider>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </Card>

      {/* Reschedule Dialog (Admin Only) */}
      <ChangeScheduleDialog
        isOpen={isScheduleOpen}
        onClose={() => {
          setIsScheduleOpen(false);
          setSelectedBooking(null);
        }}
        booking={selectedBooking}
        onSuccess={() => {
          if (onRefresh) onRefresh();
        }}
      />
    </section>
  );
}

