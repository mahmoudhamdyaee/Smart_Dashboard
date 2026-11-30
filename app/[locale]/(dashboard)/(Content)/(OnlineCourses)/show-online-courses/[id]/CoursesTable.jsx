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
import { useRouter, useParams, useSearchParams } from "next/navigation";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useCoursesHook } from "../../hooks/useCoursesHook";
import DeleteConfirmationDialog from "@/components/delete-confirmation-dialog";
import { useEffect, useState } from "react";
import Can, { useCan } from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function CoursesTable({ locale }) {
  const params = useParams();
  const searchParams = useSearchParams();
  const id = params.id;
  const type = searchParams.get("type");

  const { data, loading, handleToggle, getData, deleteData } = useCoursesHook();
  const t = useTranslations();
  const router = useRouter();
  const { can, canAny } = useCan();

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deletedData, setDeletedData] = useState(null);

  const columns = [
    {
      key: "Title",
      label: t("Courses.table.title"),
    },
    {
      key: "Type",
      label: t("Courses.table.type"),
    },
    can(permissions.onlineCourses.toggle) && {
      key: "toggle",
      label: t("Courses.table.toggle"),
    },
    canAny([
      permissions.onlineCourses.update,
      permissions.onlineCourses.delete,
    ]) && {
      key: "action",
      label: t("Courses.table.action"),
    },
  ].filter(Boolean);

  useEffect(() => {
    getData(id, locale, type);
  }, [id, locale, type]);

  const handleDeleteConfirmed = async (courseId) => {
    await deleteData(courseId);
    setIsDeleteDialogOpen(false);
    setDeletedData(null);
  };

  const getTypeLabel = (courseType) => {
    if (!courseType) return "-";
    const normalized = courseType.toLowerCase();
    if (normalized === "scientific") return t("Courses.table.scientific");
    if (normalized === "literary") return t("Courses.table.literary");
    if (normalized === "arabic") return t("Courses.table.arabic");
    return courseType;
  };

  return (
    <Card>
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((column, index) => (
              <TableHead key={`${column.key}-${index}`}>{column.label}</TableHead>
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
            data?.map((item) => {
              const displayName =
                item.name ||
                (locale === "ar" ? item.name_ar : item.name_en) ||
                item.name_ar ||
                item.name_en ||
                "-";

              return (
                <TableRow key={item.id}>
                  <TableCell className="font-medium text-card-foreground/80">
                    {displayName}
                  </TableCell>

                  <TableCell className="font-medium text-card-foreground/80">
                    {getTypeLabel(item.type)}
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

                  {canAny([
                    permissions.onlineCourses.update,
                    permissions.onlineCourses.delete,
                  ]) && (
                    <TableCell className="ltr:pr-5 rtl:pl-5">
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
                            {t("Courses.ActionCenter.title")}
                          </DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <Can permission={permissions.onlineCourses.update}>
                            <DropdownMenuItem
                              onClick={() => {
                                const itemType = item.type || type || "";
                                const titleParam =
                                  searchParams.get("title") || "";
                                router.push(
                                  `/${locale}/edit-online-course/${item.id}?course=${encodeURIComponent(
                                    displayName
                                  )}&online_grade_id=${id}${
                                    itemType
                                      ? `&type=${encodeURIComponent(itemType)}`
                                      : ""
                                  }${
                                    titleParam
                                      ? `&title=${encodeURIComponent(
                                          titleParam
                                        )}`
                                      : ""
                                  }`
                                );
                              }}
                              className="cursor-pointer"
                            >
                              <Icon
                                icon="heroicons:pencil"
                                className="h-4 w-4 mx-2"
                              />
                              {t("Courses.ActionCenter.edit")}
                            </DropdownMenuItem>
                          </Can>
                          <Can permission={permissions.onlineCourses.delete}>
                            <DropdownMenuItem
                              onClick={() => {
                                setDeletedData({
                                  ...item,
                                  name: displayName,
                                });
                                setIsDeleteDialogOpen(true);
                              }}
                              className="text-red-600 focus:text-red-600 cursor-pointer"
                            >
                              <Icon
                                icon="heroicons:trash"
                                className="h-4 w-4 mx-2"
                              />
                              {t("Courses.ActionCenter.delete")}
                            </DropdownMenuItem>
                          </Can>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  )}
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
      <ToastContainer />

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationDialog
        open={isDeleteDialogOpen}
        onClose={() => {
          setIsDeleteDialogOpen(false);
          setDeletedData(null);
        }}
        onConfirm={() => handleDeleteConfirmed(deletedData?.id)}
        title={t("Courses.DeleteConfirmationDialog.title")}
        description={t("Courses.DeleteConfirmationDialog.description")}
        cancelText={t("Courses.DeleteConfirmationDialog.cancelButtonText")}
        actionText={t("Courses.DeleteConfirmationDialog.confirmButtonText")}
        loadingText={t("Courses.DeleteConfirmationDialog.loadingText")}
        defaultToast={false}
        dir={locale === "ar" ? "rtl" : "ltr"}
      />
    </Card>
  );
}
