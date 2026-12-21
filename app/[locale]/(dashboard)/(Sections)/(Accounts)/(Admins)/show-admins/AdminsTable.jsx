"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import TableEmptyRow from "@/components/TableEmptyRow";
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
import { useAdminsHook } from "../hooks/useAdminsHook";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Can, { useCan } from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";
import { useEffect, useState } from "react";
import DeleteConfirmationDialog from "@/components/delete-confirmation-dialog";

export default function AdminsTable() {
  const { data, deleteData, getData, loading, deletingId } = useAdminsHook();
  const { can, canAny } = useCan();
  const t = useTranslations();
  const locale = t("locale");
  const router = useRouter();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deletedData, setDeletedData] = useState(null);

  const columns = [
    {
      key: "Image",
      label: t("Admins.table.image"),
    },
    {
      key: "Name",
      label: t("Admins.table.name"),
    },
    {
      key: "Email",
      label: t("Admins.table.email"),
    },
    {
      key: "Phone",
      label: t("Admins.table.phone"),
    },
    can(permissions.admins.viewPassword) && {
      key: "Password",
      label: t("Admins.StoreAdmins.password"),
    },
    canAny([permissions.admins.update, permissions.admins.delete]) && {
      key: "action",
      label: t("Admins.table.action"),
    },
  ].filter(Boolean);

  useEffect(() => {
    getData();
  }, []);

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
          ) : !data || data.length === 0 ? (
            <TableEmptyRow
              colSpan={columns.length}
              text={t("Admins.table.noData")}
              className="py-8"
            />
          ) : (
            data?.map((item) => {
              return (
                <TableRow key={item.id}>
                  <TableCell className="font-medium text-card-foreground/80">
                    <Avatar>
                      <AvatarImage src={item.image} />
                      <AvatarFallback>
                        <img src="/images/placeholder.jpg" alt="" />
                      </AvatarFallback>
                    </Avatar>
                  </TableCell>

                  <TableCell className="font-medium text-card-foreground/90">
                    <div className="flex items-center gap-1.5">
                      <span>{item.name}</span>
                      <Badge
                        variant="outline"
                        className="text-[10px] bg-primary/10 text-primary border-primary/20"
                      >
                        {item.roles.map((role) => role.display_name).join(", ")}
                      </Badge>
                    </div>
                  </TableCell>

                  <TableCell className="font-medium text-card-foreground/80">
                    {item.email}
                  </TableCell>

                  <TableCell className="font-medium text-card-foreground/80">
                    {item.phone || "-"}
                  </TableCell>
                  <Can permission={permissions.admins.viewPassword}>
                    <TableCell className="font-medium text-card-foreground/80">
                      {item.password || "-"}
                    </TableCell>
                  </Can>
                  <Can
                    any={[permissions.admins.update, permissions.admins.delete]}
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
                              {t("Admins.table.ActionCenter.title")}
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />

                            <Can permission={permissions.admins.update}>
                              <DropdownMenuItem
                                onClick={() =>
                                  router.push(`edit-admin/${item.id}`)
                                }
                                className="gap-2 cursor-pointer text-xs"
                              >
                                <Icon
                                  icon="heroicons:pencil"
                                  className="h-4 w-4"
                                />
                                <span>
                                  {t("Admins.table.ActionCenter.edit")}
                                </span>
                              </DropdownMenuItem>
                            </Can>
                            <Can permission={permissions.admins.delete}>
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
                                  {t("Admins.table.ActionCenter.delete")}
                                </span>
                              </DropdownMenuItem>
                            </Can>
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
        title={t("Admins.DeleteConfirmationDialog.title")}
        description={t("Admins.DeleteConfirmationDialog.description", {
          name: deletedData?.name,
        })}
        cancelText={t("Admins.DeleteConfirmationDialog.cancelButtonText")}
        actionText={t("Admins.DeleteConfirmationDialog.confirmButtonText")}
        loadingText={t("Admins.DeleteConfirmationDialog.loadingText")}
        defaultToast={false}
        dir={locale === "ar" ? "rtl" : "ltr"}
      />
    </Card>
  );
}
