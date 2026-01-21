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
import { useDebounce } from "@/hooks/useDebounce";

export default function ReservationsTable({ reservationsHook }) {
  const { data, loading, getData, page, setPage } = reservationsHook;
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [search, setSearch] = useState("");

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

  const debouncedSearch = useDebounce(search, 500);

  // Reset page to 1 on search
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, startDate, endDate]);

  useEffect(() => {
    const formattedStartDate = startDate ? format(startDate, "yyyy-MM-dd") : "";
    const formattedEndDate = endDate ? format(endDate, "yyyy-MM-dd") : "";
    getData(locale, debouncedSearch, page, formattedStartDate, formattedEndDate);
  }, [locale, debouncedSearch, page, startDate, endDate]);

  const handleMeetingClick = (meetingUrl) => {
    window.open(meetingUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <Card>
      {/* Date Picker */}
      <div className="p-4 flex flex-col md:flex-row justify-between md:gap-x-40 gap-y-4 md:items-center">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("Reservations.table.searchPlaceholder")}
          className="flex-1 p-2 border rounded outline-none"
        />
        <div className="flex gap-2 flex-wrap items-center">

        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "justify-start text-left font-normal min-w-[200px]",
                !startDate && "text-muted-foreground",
              )}
              >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {startDate ? (
                format(startDate, "PPP")
              ) : (
                <span>{t("Reservations.table.startDate")}</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={startDate}
              onSelect={setStartDate}
              initialFocus
              />
          </PopoverContent>
        </Popover>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "justify-start text-left font-normal min-w-[200px]",
                !endDate && "text-muted-foreground",
              )}
              >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {endDate ? (
                format(endDate, "PPP")
              ) : (
                <span>{t("Reservations.table.endDate")}</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={endDate}
              onSelect={setEndDate}
              initialFocus
              />
          </PopoverContent>
        </Popover>
            </div>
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
