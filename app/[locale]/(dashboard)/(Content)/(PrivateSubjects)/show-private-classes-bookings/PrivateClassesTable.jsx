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
import { useEffect } from "react";
import { usePrivateClassesHook } from "../hooks/usePrivateClassesHook";
import { useState } from "react";
import CommonPagination from "@/components/CommonPagination";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Icon } from "@iconify/react";
import { Button } from "@/components/ui/button";

export default function PrivateClassesTable() {
  const { data, loading, getData, pagination, deletingId, setDeletingId } =
    usePrivateClassesHook();
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);

  const t = useTranslations();
  const locale = t("locale");

  const columns = [
    { key: "name", label: t("PrivateClasses.table.name") },
    { key: "phone", label: t("PrivateClasses.table.phone") },
    { key: "date_time", label: t("PrivateClasses.table.date_time") },
    { key: "hours", label: t("PrivateClasses.table.hours") },
    { key: "subject", label: t("PrivateClasses.table.subject") },
    { key: "grade", label: t("PrivateClasses.table.grade") },
    { key: "address", label: t("PrivateClasses.table.address") },
    { key: "governorate", label: t("PrivateClasses.table.governorate") },
    { key: "actions", label: t("PrivateClasses.table.actions") },
  ];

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
    getData(debouncedSearch, page);
  }, [debouncedSearch, page]);
  return (
    <Card>
      {/*  Search Input */}
      <div className="p-4">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t("PrivateClasses.searchPlaceholder")}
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
          ) : data?.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length} className="text-center">
                <div className="flex justify-center items-center h-[277px] text-muted-foreground">
                  {t("PrivateClasses.noData")}
                </div>
              </TableCell>
            </TableRow>
          ) : (
            data?.map((item) => (
              <TableRow key={item.id}>
                {/* name */}
                <TableCell className="font-medium text-card-foreground/80">
                  {item.name}
                </TableCell>

                {/* phone */}
                <TableCell className="font-medium text-card-foreground/80">
                  {item.phone}
                </TableCell>

                {/* date_time */}
                <TableCell className="font-medium text-card-foreground/80">
                  {item.date_time}
                </TableCell>

                {/* hours */}
                <TableCell className="font-medium text-card-foreground/80">
                  {item.hours}
                </TableCell>

                {/* subject */}
                <TableCell className="font-medium text-card-foreground/80">
                  {item.private_subject_name}
                </TableCell>

                {/* grade */}
                <TableCell className="font-medium text-card-foreground/80">
                  {item.grade_name}
                </TableCell>

                {/* address */}
                <TableCell className="font-medium text-card-foreground/80">
                  {item.address}
                </TableCell>

                {/* governorate */}
                <TableCell className="font-medium text-card-foreground/80">
                  {item.governorate}
                </TableCell>
                {/* Actions */}
                <TableCell className="ltr:pr-5 rtl:pl-5">
                  {deletingId === item.id ? (
                    <div>
                      <CircularProgress
                        value="50"
                        color="primary"
                        loading
                        size="xs"
                        className="w-8 h-8"
                      />
                    </div>
                  ) : (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          size="icon"
                          color="secondary"
                          className="h-7 rounded-full bg-transparent w-7 data-[state=open]:bg-primary data-[state=open]:text-primary-foreground"
                        >
                          <Icon
                            icon="heroicons:ellipsis-horizontal"
                            className="h-6 w-6"
                          />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" avoidCollisions>
                        <DropdownMenuLabel>
                          {t("PrivateClasses.table.actionCenter.title")}
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => deleteData(item.id)}>
                          <Icon
                            icon="heroicons:trash"
                            className="h-4 w-4 mx-2"
                          />
                          {t("PrivateClasses.table.actionCenter.delete")}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
      {/* <div className="pagination my-4">
        <CommonPagination
          pagination={pagination}
          page={page}
          setPage={setPage}
        />
      </div> */}
      <ToastContainer />
    </Card>
  );
}
