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
import { useTranslations, useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useEffect, useState } from "react";
import { usePrivateSubjectsHook } from "../hooks/usePrivateSubjectsHook";
import { useDebounce } from "@/hooks/useDebounce";
import CommonPagination from "@/components/CommonPagination";
import DeleteConfirmationDialog from "@/components/delete-confirmation-dialog";
import Can, { useCan } from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function PrivateSubjectsTable() {
  const { canAny } = useCan();
  const { data, loading, getData, deleteData, deletingId, pagination } =
    usePrivateSubjectsHook();
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deletedData, setDeletedData] = useState(null);

  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();

  const handleDeleteConfirmed = async (id) => {
    await deleteData(id);
    setIsDeleteDialogOpen(false);
    setDeletedData(null);
  };
  const denounceSearch = useDebounce(searchQuery, 500);
  const columns = [
    { key: "name", label: t("PrivateSubjects.table.name") },
    { key: "grade", label: t("PrivateSubjects.table.grade") },
    { key: "price_one", label: t("PrivateSubjects.table.price_one") },
    {
      key: "price_one_and_half",
      label: t("PrivateSubjects.table.price_one_and_half"),
    },
    { key: "price_two", label: t("PrivateSubjects.table.price_two") },
    canAny([
      permissions.privateCourses.update,
      permissions.privateCourses.delete,
    ]) && { key: "action", label: t("PrivateSubjects.table.action") },
  ].filter(Boolean);

  useEffect(() => {
    getData(denounceSearch, page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [denounceSearch, page]);
  useEffect(() => {
    setPage(1);
  }, [searchQuery]);
  return (
    <>
      <Card>
      <div className="p-4 flex justify-between items-center gap-4">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t("PrivateSubjects.searchPlaceholder")}
          className="flex-1 p-2 border rounded outline-none"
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
                  {t("PrivateSubjects.noData")}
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

                {/* grade */}
                <TableCell className="font-medium text-card-foreground/80">
                  {item.grade_name}
                </TableCell>

                {/* price_one */}
                <TableCell className="font-medium text-card-foreground/80">
                  ${item.price_one}
                </TableCell>

                {/* price_one_and_half */}
                <TableCell className="font-medium text-card-foreground/80">
                  ${item.price_one_and_half}
                </TableCell>

                {/* price_two */}
                <TableCell className="font-medium text-card-foreground/80">
                  ${item.price_two}
                </TableCell>

                {/* Actions */}
                <Can
                  any={[
                    permissions.privateCourses.update,
                    permissions.privateCourses.delete,
                  ]}
                >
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
                          {t("PrivateSubjects.table.actionCenter.title")}
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <Can permission={permissions.privateCourses.update}>
                          <DropdownMenuItem
                            onClick={() => {
                              router.push(
                                `/${locale}/edit-private-class/${item.id}`,
                              );
                            }}
                          >
                            <Icon
                              icon="heroicons:pencil"
                              className="h-4 w-4 mx-2"
                            />
                            {t("PrivateSubjects.table.actionCenter.edit")}
                          </DropdownMenuItem>
                        </Can>
                        <Can permission={permissions.privateCourses.delete}>
                          <DropdownMenuItem
                            onClick={() => {
                              setDeletedData(item);
                              setIsDeleteDialogOpen(true);
                            }}
                          >
                            <Icon icon="heroicons:trash" className="h-4 w-4 mx-2" />
                            {t("PrivateSubjects.table.actionCenter.delete")}
                          </DropdownMenuItem>
                        </Can>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </Can>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
      <div className="pagination my-4">
        <CommonPagination
          pagination={pagination}
          page={page}
          setPage={setPage}
        />
      </div>
      <ToastContainer />
    </Card>

    <DeleteConfirmationDialog
      open={isDeleteDialogOpen}
      onClose={() => {
        setIsDeleteDialogOpen(false);
        setDeletedData(null);
      }}
      onConfirm={() => handleDeleteConfirmed(deletedData?.id)}
      title={t("PrivateSubjects.DeleteConfirmationDialog.title")}
      description={t("PrivateSubjects.DeleteConfirmationDialog.description", { name: deletedData?.name })}
      cancelText={t("PrivateSubjects.DeleteConfirmationDialog.cancelButtonText")}
      actionText={t("PrivateSubjects.DeleteConfirmationDialog.confirmButtonText")}
      loadingText={t("PrivateSubjects.DeleteConfirmationDialog.loadingText")}
      defaultToast={false}
      dir={locale === "ar" ? "rtl" : "ltr"}
    />
  </>
  );
}
