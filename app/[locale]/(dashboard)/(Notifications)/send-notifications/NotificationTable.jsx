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
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useEffect } from "react";
import Can, { useCan } from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function NotificationTable({
  notifications,
  loadingNotifications,
  deletingNotificationId,
  getNotifications,
  deleteNotification,
}) {
  const { canAny } = useCan();
  const t = useTranslations();

  useEffect(() => {
    getNotifications();
  }, []);

  const columns = [
    { key: "title", label: t("Notifications.table.title") },
    { key: "body", label: t("Notifications.table.message") },
    { key: "type", label: t("Notifications.table.type") },
    { key: "date", label: t("Notifications.table.date") },
    canAny([permissions.notifications.delete]) && {
      key: "action",
      label: t("Notifications.table.action"),
    },
  ].filter(Boolean);

  return (
    <>
      <Card className="mt-8">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((column) => (
                <TableHead key={column.key}>{column.label}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loadingNotifications ? (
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
            ) : notifications?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="text-center">
                  <div className="flex justify-center items-center h-[277px]">
                    <span>{t("Notifications.no-contacts-available")}</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              notifications?.map((item) => (
                <TableRow key={item.custom_id}>
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.title}
                  </TableCell>
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.data}
                  </TableCell>
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.notification_type}
                  </TableCell>
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.date}
                  </TableCell>

                  <Can permission={permissions.notifications.delete}>
                    <TableCell className="ltr:pr-5 rtl:pl-5">
                      {deletingNotificationId === item.id ? (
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
                              {t("Notifications.table.ActionCenter.title")}
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <Can permission={permissions.notifications.delete}>
                              <DropdownMenuItem onClick={() => deleteNotification(item.id)}>
                                <Icon
                                  icon="heroicons:trash"
                                  className="h-4 w-4 mx-2"
                                />
                                {t("Notifications.table.ActionCenter.delete")}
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
      </Card>
    </>
  );
}
