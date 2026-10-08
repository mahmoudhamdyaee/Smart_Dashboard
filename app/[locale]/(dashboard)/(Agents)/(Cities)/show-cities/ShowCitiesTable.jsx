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
import { useState } from "react";
import "react-toastify/dist/ReactToastify.css";
import { useCitiesHook } from "../hooks/useCitiesHook";
import DeleteConfirmationDialog from "@/components/delete-confirmation-dialog";
import Can, { useCan } from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function ShowCitiesTable() {
  const { canAny } = useCan();
  const { data, deleteData, loading, deletingId } = useCitiesHook();
  const t = useTranslations();
  const locale = useLocale();

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deletedData, setDeletedData] = useState(null);

  const handleDeleteConfirmed = async (id) => {
    await deleteData(id);
    setIsDeleteDialogOpen(false);
    setDeletedData(null);
  };

  const columns = [
    {
      key: "Title",
      label: t("Cities.table.title"),
    },
    {
      key: "DeliveryPrice",
      label: t("Cities.table.deliveryPrice"),
    },
    canAny([permissions.cities.update, permissions.cities.delete]) && {
      key: "action",
      label: t("Cities.table.action"),
    },
  ].filter(Boolean);

  const router = useRouter();

  return (
    <>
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
                  {item.name_ar}
                </TableCell>

                <TableCell className="font-medium  text-card-foreground/80">
                  {item.deliver_price}
                </TableCell>

                <Can any={[permissions.cities.update, permissions.cities.delete]}>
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
                            {t("Cities.table.ActionCenter.title")}
                          </DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <Can permission={permissions.cities.update}>
                            <DropdownMenuItem
                              onClick={() => router.push(`edit-city/${item.id}`)}
                            >
                              <Icon
                                icon="heroicons:pencil"
                                className="h-4 w-4 mx-2"
                              />
                              {t("Cities.table.ActionCenter.edit")}
                            </DropdownMenuItem>
                          </Can>

                          <Can permission={permissions.cities.delete}>
                            <DropdownMenuItem
                              onClick={() => {
                                setDeletedData(item);
                                setIsDeleteDialogOpen(true);
                              }}
                            >
                              <Icon
                                icon="heroicons:trash"
                                className=" h-4 w-4 mx-2 "
                              />
                              {t("Cities.table.ActionCenter.delete")}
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

    <DeleteConfirmationDialog
      open={isDeleteDialogOpen}
      onClose={() => {
        setIsDeleteDialogOpen(false);
        setDeletedData(null);
      }}
      onConfirm={() => handleDeleteConfirmed(deletedData?.id)}
      title={t("Cities.DeleteConfirmationDialog.title")}
      description={t("Cities.DeleteConfirmationDialog.description", { name: locale === "ar" ? deletedData?.name_ar : (deletedData?.name_en || deletedData?.name_ar) })}
      cancelText={t("Cities.DeleteConfirmationDialog.cancelButtonText")}
      actionText={t("Cities.DeleteConfirmationDialog.confirmButtonText")}
      loadingText={t("Cities.DeleteConfirmationDialog.loadingText")}
      defaultToast={false}
      dir={locale === "ar" ? "rtl" : "ltr"}
    />
  </>
  );
}
