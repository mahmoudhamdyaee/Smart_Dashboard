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
import { useCoursesHook } from "../../hooks/useCoursesHook";
import { Switch } from "@/components/ui/switch";
import { useParams } from "next/navigation";
import { useEffect } from "react";

export default function CoursesTable({ locale }) {
  const { id } = useParams();
  // console.log("This is course id", id);

  const { data, loading, handleToggle, getData } = useCoursesHook();
  const t = useTranslations();
  const columns = [
    {
      key: "Title",
      label: t("Courses.table.title"),
    },

    {
      key: "action",
      label: t("Courses.table.toggle"),
    },
    {
      key: "TermPrice",
      label: t("Courses.table.term_price"),
    },
    {
      key: "MonthPrice",
      label: t("Courses.table.monthly_price"),
    },
    {
      key: "Teacher",
      label: t("Courses.table.teacher"),
    },
    {
      key: "TeacherEarnings",
      label: t("Courses.table.teacherearnings"),
    },

    {
      key: "action",
      label: t("Courses.table.action"),
    },
  ];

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
                  {item.name}
                </TableCell>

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
                <TableCell className="font-medium  text-card-foreground/80">
                  {item.term_price}
                </TableCell>
                <TableCell className="font-medium  text-card-foreground/80">
                  {item.monthly_price}
                </TableCell>
                <TableCell className="font-medium  text-card-foreground/80">
                  {item.teacher[0]?.name}
                </TableCell>
                <TableCell className="font-medium  text-card-foreground/80">
                  {item.teacher[0]?.profit}
                </TableCell>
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
                        {t("Courses.ActionCenter.title")}
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() =>
                          router.push(
                            `/${locale}/edit-course/${item.id}?course=${item.name}&grade_id=${id}`
                          )
                        }
                      >
                        <Icon
                          icon="heroicons:pencil"
                          className=" h-4 w-4 mx-2 "
                        />
                        {t("Courses.ActionCenter.edit")}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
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
