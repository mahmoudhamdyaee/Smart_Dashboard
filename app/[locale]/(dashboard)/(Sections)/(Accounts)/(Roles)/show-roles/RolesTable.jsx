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
import { Badge } from "@/components/ui/badge";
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
import { useRolesHook } from "../hooks/useRolesHook";
import Can, { useCan } from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";
import { useEffect, useState } from "react";
import DeleteConfirmationDialog from "@/components/delete-confirmation-dialog";

export default function RolesTable() {
  const { data, deleteData, loading, deletingId, getData } = useRolesHook();
  const { canAny } = useCan();
  const t = useTranslations();
  const isAr = t("locale") === "ar";
  const router = useRouter();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deletedData, setDeletedData] = useState(null);

  useEffect(() => {
    getData();
  }, []);

  const columns = [
    {
      key: "Name",
      label: t("Roles.table.title"),
    },
    canAny([permissions.roles.update, permissions.roles.delete]) && {
      key: "action",
      label: t("Roles.table.action"),
    },
  ].filter(Boolean);

  return (
    <Card className="border border-border shadow-xs">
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
          ) : !Array.isArray(data) || data.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className="text-center py-8 text-muted-foreground"
              >
                {t("Roles.table.noData")}
              </TableCell>
            </TableRow>
          ) : (
            data?.map((item) => {
              const isSuper = item.name === "super_admin";
              const roleTitle = isAr
                ? item.translate_display_name_ar ||
                  item.display_name_ar ||
                  item.name
                : item.translate_display_name_en ||
                  item.display_name_en ||
                  item.name;

              return (
                <TableRow key={item.id}>
                  <TableCell className="font-medium text-card-foreground/90">
                    <div className="flex items-center gap-2">
                      <span>{roleTitle}</span>
                      {isSuper && (
                        <Badge
                          variant="outline"
                          className="text-[10px] bg-primary/10 text-primary border-primary/20"
                        >
                          {t("Roles.table.system_badge")}
                        </Badge>
                      )}
                    </div>
                  </TableCell>

                  <Can
                    any={[permissions.roles.update, permissions.roles.delete]}
                  >
                    <TableCell className="ltr:pr-5 rtl:pl-5">
                      {deletingId === item.id ? (
                        <div>
                          <CircularProgress
                            value="50"
                            color="primary"
                            loading
                            size="xs"
                            className="w-6 h-6"
                          />
                        </div>
                      ) : (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-7 w-7 rounded-full bg-transparent hover:bg-muted"
                            >
                              <Icon
                                icon="heroicons:ellipsis-horizontal"
                                className="h-5 w-5 text-muted-foreground"
                              />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            align="end"
                            avoidCollisions
                            className="w-40"
                          >
                            <DropdownMenuLabel className="text-xs">
                              {t("Roles.table.ActionCenter.title")}
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />

                            {!isSuper && (
                              <Can permission={permissions.roles.update}>
                                <DropdownMenuItem
                                  onClick={() =>
                                    router.push(`edit-role/${item.id}`)
                                  }
                                  className="gap-2 cursor-pointer text-xs"
                                >
                                  <Icon
                                    icon="heroicons:pencil"
                                    className="h-4 w-4"
                                  />
                                  <span>
                                    {t("Roles.table.ActionCenter.edit")}
                                  </span>
                                </DropdownMenuItem>
                              </Can>
                            )}

                            {!isSuper && (
                              <Can permission={permissions.roles.delete}>
                                <DropdownMenuItem
                                  onClick={() => {
                                    setDeletedData(item);
                                    setIsDeleteDialogOpen(true);
                                  }}
                                  className="gap-2 cursor-pointer text-xs text-destructive focus:text-destructive"
                                >
                                  <Icon
                                    icon="heroicons:trash"
                                    className="h-4 w-4"
                                  />
                                  <span>
                                    {t("Roles.table.ActionCenter.delete")}
                                  </span>
                                </DropdownMenuItem>
                              </Can>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </TableCell>
                  </Can>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
      <ToastContainer />

      <DeleteConfirmationDialog
        open={isDeleteDialogOpen}
        onClose={() => {
          setIsDeleteDialogOpen(false);
          setDeletedData(null);
        }}
        onConfirm={() => deleteData(deletedData?.id)}
        title={t("Roles.DeleteConfirmationDialog.title")}
        description={t("Roles.DeleteConfirmationDialog.description", {
          name: isAr
            ? deletedData?.translate_display_name_ar ||
              deletedData?.display_name_ar ||
              deletedData?.name
            : deletedData?.translate_display_name_en ||
              deletedData?.display_name_en ||
              deletedData?.name,
        })}
        cancelText={t("Roles.DeleteConfirmationDialog.cancelButtonText")}
        actionText={t("Roles.DeleteConfirmationDialog.confirmButtonText")}
        loadingText={t("Roles.DeleteConfirmationDialog.loadingText")}
        defaultToast={false}
        dir={isAr ? "rtl" : "ltr"}
      />
    </Card>
  );
}
