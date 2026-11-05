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
import { useLateRepliesHook } from "../hooks/useLateReplies";
import { useEffect } from "react";
import { cn } from "@/lib/utils";
import Can, { useCan } from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function LateRepliesTable() {
  const { can, canAny } = useCan();
  const t = useTranslations();

  const {
    allComments,
    loadingNotifications,
    selectedNotificationId,
    openingLessonId,
    deleteNotification,
    readNotification,
    openLesson,
  } = useLateRepliesHook();

  useEffect(() => {
    if (!can(permissions.comments.read)) return;
    const fetchData = async () => {
      await readNotification();
    };
    fetchData();
  }, []);

  const columns = [
    { key: "user", label: t("Notifications.lateReplies.table.student") },
    {
      key: "teacher_name",
      label: t("Notifications.lateReplies.table.teacher"),
    },
    { key: "lesson_name", label: t("Notifications.lateReplies.table.lesson") },
    { key: "content", label: t("Notifications.lateReplies.table.content") },
    { key: "created_at", label: t("Notifications.lateReplies.table.date") },
    canAny([
      permissions.comments.delete,
      permissions.comments.view,
      permissions.comments.read,
    ]) && {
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
            ) : allComments?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="text-center">
                  <div className="flex justify-center items-center h-[277px]">
                    <span>{t("Notifications.no-contacts-available")}</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              [...allComments]?.reverse().map((item) => (
                <TableRow
                  key={item.id}
                  className={cn(
                    "cursor-pointer transition-colors hover:bg-default-100",
                    !item.is_read_by_admin && "bg-primary/5 font-semibold",
                  )}
                >
                  {/* الطالب */}
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.user ?? "-"}
                  </TableCell>

                  {/* المدرس */}
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.teacher_name ?? "-"}
                  </TableCell>

                  {/* الدرس */}
                  <TableCell className="font-medium text-card-foreground/80 max-w-[200px] truncate">
                    {item.lesson_name ?? "-"}
                  </TableCell>

                  {/* التعليق */}
                  <TableCell
                    className="font-medium truncate max-w-lg text-card-foreground/80"
                    title={item.content}
                  >
                    {item.content ?? "-"}
                  </TableCell>

                  {/* التاريخ */}
                  <TableCell className="font-medium text-card-foreground/80 whitespace-nowrap">
                    {item.created_at ?? "-"}
                  </TableCell>

                  {/* الإجراءات */}
                  <Can
                    any={[
                      permissions.comments.delete,
                      permissions.comments.view,
                      permissions.comments.read,
                    ]}
                  >
                    <TableCell
                      className="ltr:pr-5 rtl:pl-5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {selectedNotificationId === item.id ||
                      openingLessonId === item.id ? (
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
                            <Can
                              any={[
                                permissions.comments.view,
                                permissions.comments.read,
                              ]}
                            >
                              <DropdownMenuItem
                                className="cursor-pointer"
                                onClick={() => openLesson(item)}
                              >
                                <Icon
                                  icon="heroicons:arrow-top-right-on-square"
                                  className="h-4 w-4 mx-2"
                                />
                                {t(
                                  "Notifications.table.ActionCenter.enterLesson",
                                )}
                              </DropdownMenuItem>
                            </Can>
                            <Can permission={permissions.comments.delete}>
                              <DropdownMenuItem
                                className="cursor-pointer"
                                onClick={() => deleteNotification(item.id)}
                              >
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
