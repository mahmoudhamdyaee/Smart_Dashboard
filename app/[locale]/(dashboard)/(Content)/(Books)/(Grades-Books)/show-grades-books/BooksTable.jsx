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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import "react-toastify/dist/ReactToastify.css";
import { useBooksHook } from "../hooks/useBooksHook";
import Can, { useCan } from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function BooksTable() {
  const { data, loading, toggleBookStatus } = useBooksHook();
  const t = useTranslations();
  const { can } = useCan();
  const columns = [
    {
      key: "Title",
      label: t("Grades.table.title"),
    },
    {
      key: "Descriprion",
      label: t("Grades.table.Desc"),
    },
    can(permissions.books.toggleAll) && {
      key: "toggle",
      label: t("Grades.table.toggle"),
    },
    can(permissions.books.view) && {
      key: "action",
      label: t("Grades.table.action"),
    },
  ].filter(Boolean);

  const router = useRouter();
  return (
    <Card>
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
              <TableRow key={item.id}>
                <TableCell className="font-medium  text-card-foreground/80">
                  {item.name}
                </TableCell>
                <TableCell style={{ maxWidth: "300px" }}>
                  <div
                    style={{
                      display: "-webkit-box",
                      WebkitLineClamp: "6",
                      WebkitBoxOrient: "vertical",
                      overflowY: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {item.stage}
                  </div>
                </TableCell>

                {can(permissions.books.toggleAll) && (
                  <TableCell className="ltr:pr-5 rtl:pl-5">
                    <div className="px-4 py-2">
                      <Button
                        onClick={() => {
                          toggleBookStatus(item.id);
                          // console.log("Button clicked for ID:", item.id);
                        }}
                        className={`px-4 py-2 text-white rounded-md hover:bg-opacity-80 ${
                          item.books_active
                            ? "bg-green-500 text-white"
                            : "bg-gray-500 text-white"
                        }`}
                      >
                        {item.books_active
                          ? t("Grades.table.active")
                          : t("Grades.table.inactive")}
                      </Button>
                    </div>
                  </TableCell>
                )}

                {can(permissions.books.view) && (
                  <TableCell className="ltr:pr-5 rtl:pl-5">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          size="icon"
                          color="secondary"
                          className=" h-7 rounded-full bg-transparent w-7 data-[state=open]:bg-primary data-[state=open]:text-primary-foreground  "
                        >
                          <Icon
                            icon="heroicons:ellipsis-horizontal"
                            className=" h-6 w-6 "
                          />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" avoidCollisions>
                        <DropdownMenuLabel>
                          {t("Grades.table.ActionCenter.title")}
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <Can permission={permissions.books.view}>
                          <DropdownMenuItem
                            onClick={() =>
                              router.push(
                                `show-books/${item.id}?title=${item?.name}`
                              )
                            }
                          >
                            <Icon icon="heroicons:eye" className="h-4 w-4 mx-2" />
                            {t("Grades.table.ActionCenter.books")}
                          </DropdownMenuItem>
                        </Can>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                )}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
      <ToastContainer />
    </Card>
  );
}
