"use client";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Icon } from "@iconify/react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Card } from "@/components/ui/card";
import { CircularProgress } from "@/components/ui/progress";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useState, useEffect } from "react";

export default function StudentsTable({ studentsHook }) {
  const { data, deleteData, loading, deletingId, getData, page, setPage } =
    studentsHook;
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const t = useTranslations();
  const locale = t("locale");
  const columns = [
    {
      key: "Name",
      label: t("Students.table.name"),
    },
    {
      key: "Phone",
      label: t("Students.table.phone"),
    },
    {
      key: "Grade",
      label: t("Students.table.grade"),
    },
    {
      key: "Password",
      label: t("Students.table.password"),
    },
  ];

  const router = useRouter();

  //  debouncedSearch
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // reset page to 1 on search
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
      {/*  Search Input */}
      <div className="p-4">
        <input
          dir="rtl"
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t("Students.table.searchPlaceholder")}
          className="w-full p-2 border rounded outline-none"
        />
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((column) => (
              <TableHead key={column.key}>{column.label}</TableHead>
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
            data?.map((item) => (
              <TableRow
                key={item.id}
              >
                <TableCell className="font-medium text-card-foreground/80">
                  {item.name}
                </TableCell>
                <TableCell className="font-medium text-card-foreground/80">
                  {item.phone}
                </TableCell>
                <TableCell className="font-medium text-card-foreground/80">
                  {item.grade}
                </TableCell>
                <TableCell className="font-medium text-card-foreground/80">
                  {item.password}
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
