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
import Can, { useCan } from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function StudentsTable({ studentsHook }) {
  const { canAny } = useCan();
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
      key: "Status",
      label: t("Students.table.status"),
    },
    {
      key: "Password",
      label: t("Students.table.password"),
    },
    canAny([
      permissions.students.update,
      permissions.students.subscribe,
      permissions.students.delete,
    ]) && {
      key: "Action",
      label: t("Students.table.action"),
    },
  ].filter(Boolean);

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
                className={
                  item.status === "subscribe" ? "bg-green-100" : "bg-red-100"
                }
              >
                <TableCell className="font-medium text-card-foreground/80 dark:text-primary-foreground">
                  {item.name}
                </TableCell>
                <TableCell className="font-medium text-card-foreground/80 dark:text-primary-foreground">
                  {item.phone}
                </TableCell>
                <TableCell className="font-medium text-card-foreground/80 dark:text-primary-foreground">
                  {item.grade}
                </TableCell>
                <TableCell className="font-medium text-card-foreground/80 dark:text-primary-foreground">
                  {t(`Students.status.${item.status}`)}
                </TableCell>
                <TableCell className="font-medium text-card-foreground/80 dark:text-primary-foreground">
                  {item.password}
                </TableCell>
                <Can
                  any={[
                    permissions.students.update,
                    permissions.students.subscribe,
                    permissions.students.delete,
                  ]}
                >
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
                            className="h-7 rounded-full bg-transparent dark:bg-secondary w-7 data-[state=open]:bg-primary data-[state=open]:text-primary-foreground"
                          >
                            <Icon
                              icon="heroicons:ellipsis-horizontal"
                              className="h-6 w-6"
                            />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" avoidCollisions>
                          <DropdownMenuLabel>
                            {t("Students.table.ActionCenter.title")}
                          </DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <Can permission={permissions.students.update}>
                            <DropdownMenuItem
                              onClick={() => router.push(`edit-student/${item.id}`)}
                            >
                              <Icon
                                icon="heroicons:pencil"
                                className="h-4 w-4 mx-2"
                              />
                              {t("Students.table.ActionCenter.edit")}
                            </DropdownMenuItem>
                          </Can>
                          <Can permission={permissions.students.subscribe}>
                            <DropdownMenuItem
                              onClick={() =>
                                router.push(`subscribe-student/${item.id}`)
                              }
                            >
                              <Icon
                                icon="heroicons:pencil"
                                className="h-4 w-4 mx-2"
                              />
                              {t("Students.table.ActionCenter.subscribe")}
                            </DropdownMenuItem>
                          </Can>
                          <Can permission={permissions.students.delete}>
                            <DropdownMenuItem onClick={() => deleteData(item.id)}>
                              <Icon
                                icon="heroicons:trash"
                                className="h-4 w-4 mx-2"
                              />
                              {t("Students.table.ActionCenter.delete")}
                            </DropdownMenuItem>
                          </Can>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </TableCell>
                </Can>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      <ToastContainer />
    </Card>
  );
}
