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
    can(permissions.courses.toggle) && {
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
    canAny([
      permissions.courses.view,
      permissions.courses.update,
      permissions.courses.delete,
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
            data?.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium  text-card-foreground/80">
                  {item.name}
                </TableCell>

                {can(permissions.courses.toggle) && (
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
                <TableCell className="font-medium text-card-foreground/80">
                  {item.term_price}
                </TableCell>
                <TableCell className="font-medium text-card-foreground/80">
                  {item.monthly_price}
                </TableCell>
                <TableCell className="font-medium text-card-foreground/80">
                  {(() => {

                    if (item.teachers?.length === 0) return "-";
                    return (
                      <div className="flex flex-col gap-1.5 py-1">
                        {item.teachers?.map((t, idx) => (
                          <span key={t.id || idx} className="text-sm">
                            {t.name || "-"}
                          </span>
                        ))}
                      </div>
                    );
                  })()}
                </TableCell>
                <TableCell className="font-medium text-card-foreground/80">
                      <div className="flex flex-col gap-1.5 py-1">
                        {item?.teachers?.map((t, idx) => (
                            <p key={t.id || idx}>
                           
                                  {t.profit}
                            </p>
                        ))}
                        </div>
                </TableCell>
                {canAny([
                  permissions.courses.view,
                  permissions.courses.update,
                  permissions.courses.delete,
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
                        <Can permission={permissions.courses.view}>
                          <DropdownMenuItem
                            onClick={() => {
                              const itemType = item.type || type || "";
                              const titleParam = searchParams.get("title") || "";
                              router.push(
                                `/${locale}/course-reviews/${item.id}?course=${encodeURIComponent(
                                  item.name || ""
                                )}&grade_id=${id}${
                                  itemType ? `&type=${encodeURIComponent(itemType)}` : ""
                                }${
                                  titleParam ? `&title=${encodeURIComponent(titleParam)}` : ""
                                }`
                              );
                            }}
                            className="cursor-pointer"
                          >
                            <Icon
                              icon="heroicons:document-text"
                              className="h-4 w-4 mx-2"
                            />
                            {t("Courses.reviews.menuLabel")}
                          </DropdownMenuItem>
                        </Can>
                        <Can permission={permissions.courses.update}>
                          <DropdownMenuItem
                            onClick={() => {
                              const itemType = item.type || type || "";
                              const titleParam = searchParams.get("title") || "";
                              router.push(
                                `/${locale}/edit-course/${item.id}?course=${encodeURIComponent(
                                  item.name || ""
                                )}&grade_id=${id}${
                                  itemType ? `&type=${encodeURIComponent(itemType)}` : ""
                                }${
                                  titleParam ? `&title=${encodeURIComponent(titleParam)}` : ""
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
                        <Can permission={permissions.courses.delete}>
                          <DropdownMenuItem
                            onClick={() => {
                              setDeletedData(item);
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
            ))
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
