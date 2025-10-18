"use client";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CircularProgress } from "@/components/ui/progress";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useTranslations } from "next-intl";
import { useState, useEffect } from "react";
import { ExternalLink, CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export default function ReservationsTable({ reservationsHook }) {
  const { data, loading, getData, page, setPage } = reservationsHook;
  const [selectedDate, setSelectedDate] = useState(null);
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const t = useTranslations();
  const locale = t("locale");

  const columns = [
    {
      key: "user_name",
      label: t("Reservations.table.userName"),
    },
    {
      key: "user_phone",
      label: t("Reservations.table.userPhone"),
    },
    {
      key: "user_grade",
      label: t("Reservations.table.userGrade"),
    },
    {
      key: "teacher_name",
      label: t("Reservations.table.teacherName"),
    },
    {
      key: "course",
      label: t("Reservations.table.course"),
    },
    {
      key: "date",
      label: t("Reservations.table.date"),
    },
    {
      key: "time",
      label: t("Reservations.table.time"),
    },
    {
      key: "hours",
      label: t("Reservations.table.hours"),
    },
    {
      key: "meeting",
      label: t("Reservations.table.meeting"),
    },
  ];

  // Debounced search for date
  useEffect(() => {
    const timer = setTimeout(() => {
      if (selectedDate) {
        // Format date as YYYY-MM-DD (e.g., 2025-10-13)
        const formattedDate = format(selectedDate, "yyyy-MM-dd");
        setDebouncedSearch(formattedDate);
      } else {
        setDebouncedSearch("");
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [selectedDate]);

  // Reset page to 1 on search
  useEffect(() => {
    if (debouncedSearch !== "") {
      setPage(1);
    }
  }, [debouncedSearch, setPage]);

  useEffect(() => {
    getData(locale, debouncedSearch, page);
  }, [locale, debouncedSearch, page]);

  const handleMeetingClick = (meetingUrl) => {
    window.open(meetingUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <Card>
      {/* Date Picker */}
      <div className="p-4">
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "w-full justify-start text-left font-normal",
                !selectedDate && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {selectedDate ? (
                format(selectedDate, "PPP")
              ) : (
                <span>{t("Reservations.table.selectDate")}</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              initialFocus
            />
          </PopoverContent>
        </Popover>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((column, index) => (
              <TableHead key={column.key}>
                {index === columns.length - 1 ? (
                  <div style={{ textAlign: "start", width: "100%" }}>
                    {column.label}
                  </div>
                ) : (
                  column.label
                )}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            <TableRow>
              <TableCell colSpan={columns.length} className="text-center">
                <div className="flex justify-center items-center h-[277px]">
                  <CircularProgress
                    value="50"
                    color="primary"
                    loading
                    size="xs"
                    className="w-8 h-8"
                  />
                </div>
              </TableCell>
            </TableRow>
          ) : (
            data?.map((item, index) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium text-card-foreground/80">
                  {item.user_name}
                </TableCell>
                <TableCell className="font-medium text-card-foreground/80">
                  {item.user_phone}
                </TableCell>
                <TableCell className="font-medium text-card-foreground/80">
                  {item.user_grade}
                </TableCell>
                <TableCell className="font-medium text-card-foreground/80">
                  {item.teacher_name}
                </TableCell>
                <TableCell className="font-medium text-card-foreground/80">
                  {item.course}
                </TableCell>
                <TableCell className="font-medium text-card-foreground/80">
                  {item.date}
                </TableCell>
                <TableCell className="font-medium text-card-foreground/80">
                  {item.time}
                </TableCell>
                <TableCell className="font-medium text-card-foreground/80">
                  {item.hours}
                </TableCell>
                <TableCell className="text-card-foreground/80">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleMeetingClick(item.meeting)}
                    className="flex items-center gap-2"
                  >
                    <ExternalLink className="w-4 h-4" />
                    {t("Reservations.table.joinMeeting")}
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </Card>
  );
}
