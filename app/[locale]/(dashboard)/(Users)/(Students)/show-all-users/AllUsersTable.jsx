"use client";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card } from "@/components/ui/card";
import { CircularProgress } from "@/components/ui/progress";
import { useTranslations } from "next-intl";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useState, useEffect } from "react";

export default function AllUsersTable({ allUsersHook }) {
  const { data, loading, getData, page, setPage } = allUsersHook;
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const t = useTranslations();
  const locale = t("locale");
  const columns = [
    { key: "Index", label: "#" },
    { key: "Name", label: t("Users.table.name") },
    { key: "Phone", label: t("Users.table.phone") },
    { key: "password", label: t("Users.table.password") },
    { key: "grade", label: t("Users.table.grade") },
    { key: "CourseSubscription", label: "كورسات مسجلة" },
    { key: "OnlineBooking", label: "كورسات اونلاين" },
    { key: "BranchSubscription", label: "كورسات الحضوري" },
  ];

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Reset page to 1 on search
  useEffect(() => {
    if (debouncedSearch !== "") {
      setPage(1);
    }
  }, [debouncedSearch, setPage]);

  useEffect(() => {
    getData(locale, debouncedSearch, page);
  }, [locale, debouncedSearch, page]);

  return (
    <Card>
      {/* Search Input */}
      <div className="p-4">
        <input
          dir="rtl"
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t("Users.table.searchPlaceholder")}
          className="w-full p-2 border rounded outline-none"
        />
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
                <TableCell className="font-medium">
                  {(page - 1) * 30 + index + 1}
                </TableCell>
                <TableCell className="font-medium text-card-foreground/80">
                  {item.name}
                </TableCell>
                <TableCell className="font-medium text-card-foreground/80">
                  {item.phone}
                </TableCell>
                   <TableCell className="font-medium text-card-foreground/80">
                  {item.password}
                </TableCell>   <TableCell className="font-medium text-card-foreground/80">
                  {item.grade}
                </TableCell>
                <TableCell className="text-card-foreground/80">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-3 h-3 rounded-full ${
                        item.has_course_subscription
                          ? "bg-green-500"
                          : "bg-red-500"
                      }`}
                    ></div>
                    <span
                      className={`text-sm ${
                        item.has_course_subscription
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {item.has_course_subscription
                        ? t("Users.status.active")
                        : t("Users.status.inactive")}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-card-foreground/80">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-3 h-3 rounded-full ${
                        item.has_paid_online_booking
                          ? "bg-green-500"
                          : "bg-red-500"
                      }`}
                    ></div>
                    <span
                      className={`text-sm ${
                        item.has_paid_online_booking
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {item.has_paid_online_booking
                        ? t("Users.status.active")
                        : t("Users.status.inactive")}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-card-foreground/80">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-3 h-3 rounded-full ${
                        item.has_paid_branch_subscription
                          ? "bg-green-500"
                          : "bg-red-500"
                      }`}
                    ></div>
                    <span
                      className={`text-sm ${
                        item.has_paid_branch_subscription
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {item.has_paid_branch_subscription
                        ? t("Users.status.active")
                        : t("Users.status.inactive")}
                    </span>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
      <ToastContainer />
    </Card>
  );
}
