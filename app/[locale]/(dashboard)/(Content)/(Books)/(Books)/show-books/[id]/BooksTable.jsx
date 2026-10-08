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
import { useBooksHook } from "../../hooks/useBooksHook";
import { Switch } from "@/components/ui/switch";
import { useParams } from "next/navigation";
import { useEffect } from "react";
import Can, { useCan } from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function BooksTable({ locale }) {
  const { id } = useParams();

  const { data, loading, handleToggle, getData } = useBooksHook();
  // console.log("This is data", data);

  const t = useTranslations();
  const { can } = useCan();
  const columns = [
    {
      key: "Title",
      label: t("Books.table.title"),
    },

    can(permissions.books.toggle) && {
      key: "action",
      label: t("Courses.table.toggle"),
    },
    {
      key: "Teacher",
      label: t("Books.table.teacher_name"),
    },
    {
      key: "Price",
      label: t("Books.table.price"),
    },
    {
      key: "PrintPrice",
      label: t("Books.table.print_price"),
    },
    {
      key: "TeacherProfit",
      label: t("Books.table.teacher_profit"),
    },
    can(permissions.books.update) && {
      key: "action",
      label: t("Books.table.action"),
    },
  ].filter(Boolean);

  const router = useRouter();

  useEffect(() => {
    getData(id, locale);
  }, [id, locale]);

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
                  {item.title}
                </TableCell>

                {can(permissions.books.toggle) && (
                  <TableCell className="ltr:pr-5 rtl:pl-5">
                    <div className="px-4 py-2">
                      <Button
                        onClick={() => handleToggle(item.id)}
                        className={
                          item.is_active
                            ? "bg-green-500 text-white"
                            : "bg-gray-500 text-white"
                        }
                      >
                        {item.is_active
                          ? t("Courses.status.active")
                          : t("Courses.status.inactive")}
                      </Button>
                    </div>
                  </TableCell>
                )}
                <TableCell className="font-medium  text-card-foreground/80">
                  {item.teacher_name || t("Books.table.nullTeacher")}
                </TableCell>
                <TableCell className="font-medium  text-card-foreground/80">
                  {item.price}
                </TableCell>
                <TableCell className="font-medium  text-card-foreground/80">
                  {item.print_price}
                </TableCell>
                <TableCell className="font-medium  text-card-foreground/80">
                  {item.teacher_profit || t("Books.table.nullTeacher")}
                </TableCell>
                {can(permissions.books.update) && (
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
                          {t("Books.table.ActionCenter.title")}
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <Can permission={permissions.books.update}>
                          <DropdownMenuItem
                            onClick={() =>
                              router.push(
                                `/${locale}/edit-book/${item.id}?book=${item.title}&grade_id=${id}`
                              )
                            }
                          >
                            <Icon
                              icon="heroicons:pencil"
                              className=" h-4 w-4 mx-2 "
                            />
                            {t("Books.table.ActionCenter.edit")}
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
