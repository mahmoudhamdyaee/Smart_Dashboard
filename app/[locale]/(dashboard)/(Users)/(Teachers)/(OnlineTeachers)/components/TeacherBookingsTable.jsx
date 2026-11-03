"use client";

import Select from "react-select";

import { useTranslations } from "next-intl";
import { useRouter, useSearchParams } from "next/navigation";
import { format } from "date-fns";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CircularProgress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function TeacherBookingsTable({
  loading,
  teacher,
  bookings,
  isArchive = false,
}) {
  const t = useTranslations();
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedMonth =
    searchParams.get("month") || format(new Date(), "yyyy-MM");
  const selectedType = searchParams.get("type") || "";

  const updateParams = (updates) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, val]) => {
      if (val) params.set(key, val);
      else params.delete(key);
    });
    router.replace(`?${params.toString()}`, { scroll: false });
  };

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


  const typeOptions = [
    { value: "", label: t("settlements.filters.allTypes") },
    { value: "booking", label: t("settlements.filters.booking") },
    { value: "package", label: t("settlements.filters.package") },
  ];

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
        <div className="p-4 border-b flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h3 className="text-xl font-medium text-default-800">
            {t("settlements.bookings.title")}
          </h3>

          {!isArchive && (
            <div className="flex flex-wrap items-center gap-2">
              <div className="w-44">
                <Select
                  name="type"
                  className="react-select"
                  classNamePrefix="select"
                  placeholder={t("settlements.filters.settlementType")}
                  options={typeOptions}
                  value={typeOptions.find((opt) => opt.value === selectedType) || typeOptions[0]}
                  onChange={(val) => updateParams({ type: val ? val.value : "" })}
                />
              </div>
              <Input
                type="month"
                value={selectedMonth}
                onChange={(e) => updateParams({ month: e.target.value })}
                className="w-auto min-w-[180px]"
              />
            </div>
          )}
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
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </Card>
    </section>
  );
}

