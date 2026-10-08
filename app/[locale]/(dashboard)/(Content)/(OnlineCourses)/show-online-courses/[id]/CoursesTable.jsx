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
import Can, { useCan } from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function CoursesTable({ locale }) {
  const { id } = useParams();
  // console.log("This is course id", id);

  const { data, loading, handleToggle, getData } = useCoursesHook();
  const t = useTranslations();
  const { can } = useCan();
  const columns = [
    {
      key: "Title",
      label: t("Courses.table.title"),
    },

    can(permissions.onlineCourses.toggle) && {
      key: "action",
      label: t("Courses.table.toggle"),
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
                  {item.name}
                </TableCell>

                {can(permissions.onlineCourses.toggle) && (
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

              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
      <ToastContainer />
    </Card>
  );
}
