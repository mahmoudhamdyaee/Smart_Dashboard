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
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { CircularProgress } from "@/components/ui/progress";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useState, useEffect } from "react";

import DeleteConfirmationDialog from "@/components/delete-confirmation-dialog";
import ClearTeacherBalanceDialog from "./ClearTeacherBalanceDialog";
import Can, { useCan } from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function TeachersTable({ superTeacherHook }) {
  const { canAny } = useCan();
  const {
    data,
    deleteData,
    restoreData,
    loading,
    clearingBalance,
    deletingId,
    getData,
    page,
    setPage,
    loginAsTeacher,
    clearSingleTeacherBalance,
    clearAllRecordedBalances,
  } = superTeacherHook;
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deletedData, setDeletedData] = useState(null);
  const [showDeleted, setShowDeleted] = useState(false);

  const [isClearSingleOpen, setIsClearSingleOpen] = useState(false);
  const [clearSingleData, setClearSingleData] = useState(null);

  const [isClearAllOpen, setIsClearAllOpen] = useState(false);

  const t = useTranslations();
  const locale = t("locale");
  const columns = [
    { key: "Image", label: t("Teachers.table.image") },
    { key: "Name", label: t("Teachers.table.name") },
    { key: "phone", label: t("Teachers.table.phone") },
    { key: "Courses", label: t("Teachers.table.courses") },
    { key: "Bio", label: t("Teachers.table.bio") },
    { key: "Experience", label: t("Teachers.table.experience") },
    { key: "Password", label: t("Teachers.table.password") },
    { key: "coursesBalance", label: t("Teachers.table.coursesBalance") },
    { key: "notesBalance", label: t("Teachers.table.notesBalance") },
    canAny([
      permissions.teachersRecorded.view,
      permissions.teachersRecorded.update,
      permissions.teachersSettlement.clearBalance,
      permissions.teachersRecorded.delete,
      permissions.teachersOnline.impersonate,
    ]) && { key: "Action", label: t("Teachers.table.action") },
  ].filter(Boolean);

  const handleDeleteConfirmed = async (id) => {
    await deleteData(id);
    setIsDeleteDialogOpen(false);
    setDeletedData(null);
  };

  const handleRestore = async (id) => {
    const ok = await restoreData(id);
    if (ok) {
      getData(locale, debouncedSearch, page, showDeleted ? "only" : null);
    }
  };

  const handleClearSingleConfirmed = async (password, metadata) => {
    if (clearSingleTeacherBalance && clearSingleData?.id) {
      const result = await clearSingleTeacherBalance(
        clearSingleData.id,
        password,
        metadata,
      );
      return result;
    }
  };

  const handleClearAllConfirmed = async (password, metadata) => {
    if (clearAllRecordedBalances) {
      const result = await clearAllRecordedBalances(password, metadata);
      return result;
    }
  };

  //  debouncedSearch
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // reset page to 1 on search or trashed filter change
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, showDeleted, setPage]);

  useEffect(() => {
    getData(locale, debouncedSearch, page, showDeleted ? "only" : null);
  }, [locale, debouncedSearch, page, showDeleted]);
  const router = useRouter();
  return (
    <>
      {/* Top Action Bar */}
      <Can permission={permissions.teachersSettlement.clearBalance}>
        <div className="flex justify-end pb-4">
          <Button
            onClick={() => setIsClearAllOpen(true)}
            color="destructive"
            className="flex items-center gap-2"
          >
            {t("BookTeachers.clearAllBalances")}
          </Button>
        </div>
      </Can>

      <Card>
        {/*  Search Input */}
        <div className="p-4 flex flex-col sm:flex-row sm:items-center gap-4">
          <input
            dir="rtl"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("SuperTeachers.searchPlaceholder")}
            className="w-full p-2 border rounded outline-none"
          />
          <label className="flex items-center gap-2 text-sm font-medium cursor-pointer select-none whitespace-nowrap">
            <Switch
              size="sm"
              checked={showDeleted}
              onCheckedChange={setShowDeleted}
            />
            <span>{t("Teachers.showDeleted")}</span>
          </label>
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
            ) : (
              data?.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <Avatar>
                      <AvatarImage
                        src={item.image || "/images/placeholder.jpg"}
                      />
                      <AvatarFallback>NA</AvatarFallback>
                    </Avatar>
                  </TableCell>
                  <TableCell className="font-medium">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span>{item.name}</span>
                      {(item.is_deleted || item.deleted_at) && (
                        <Badge
                          color="destructive"
                          variant="soft"
                          className="text-[11px] whitespace-nowrap"
                        >
                          {t("Teachers.deletedBadge")}
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">{item.phone}</TableCell>
                  <TableCell>
                    {item.courses && item.courses.length > 0 ? (
                      item.courses.map((course, index) => (
                        <div key={index} className="mb-2">
                          <strong>{course.course_name}</strong>
                          <ul className="list-disc pl-4">
                            {course.grades && course.grades.length > 0 ? (
                              course.grades.map((grade) => (
                                <li key={grade.id}>{grade.grade}</li>
                              ))
                            ) : (
                              <li>{t("Teachers.table.noGrades")}</li>
                            )}
                          </ul>
                        </div>
                      ))
                    ) : (
                      <span>{t("Teachers.table.noCourses")}</span>
                    )}
                  </TableCell>

                  <TableCell style={{ maxWidth: "300px" }}>
                    <div
                      style={{
                        display: "-webkit-box",
                        WebkitLineClamp: "2",
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {item.bio_ar}
                    </div>
                  </TableCell>
                  <TableCell>{`${item.years_of_experience} ${t(
                    "Teachers.table.years",
                  )}`}</TableCell>
                  <TableCell className="font-medium">{item.password}</TableCell>
                  <TableCell className="font-medium">{item.courses_balance}</TableCell>
                  <TableCell className="font-medium">{item.notes_balance}</TableCell>

                  <Can
                    any={[
                      permissions.teachersRecorded.view,
                      permissions.teachersRecorded.update,
                      permissions.teachersSettlement.clearBalance,
                      permissions.teachersRecorded.delete,
                      permissions.teachersOnline.impersonate,
                    ]}
                  >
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
                              {t("Teachers.table.ActionCenter.title")}
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            {item.is_deleted || item.deleted_at ? (
                              <Can
                                permission={permissions.teachersRecorded.delete}
                              >
                                <DropdownMenuItem
                                  className="cursor-pointer"
                                  onClick={() => handleRestore(item.id)}
                                >
                                  <Icon
                                    icon="heroicons:arrow-uturn-left"
                                    className="h-4 w-4 mx-2"
                                  />
                                  {t("Teachers.restore")}
                                </DropdownMenuItem>
                              </Can>
                            ) : (
                              <>
                            <Can permission={permissions.teachersRecorded.view}>
                              <DropdownMenuItem
                                className="cursor-pointer"
                                onClick={() =>
                                  router.push(`show-super-teachers/${item.id}`)
                                }
                              >
                                <Icon
                                  icon="heroicons:eye"
                                  className="h-4 w-4 mx-2"
                                />
                                {t("Teachers.table.ActionCenter.show")}
                              </DropdownMenuItem>
                            </Can>
                            <Can
                              permission={permissions.teachersRecorded.update}
                            >
                              <DropdownMenuItem
                                className="cursor-pointer"
                                onClick={() =>
                                  router.push(`edit-super-teacher/${item.id}`)
                                }
                              >
                                <Icon
                                  icon="heroicons:pencil"
                                  className="h-4 w-4 mx-2"
                                />
                                {t("Teachers.table.ActionCenter.edit")}
                              </DropdownMenuItem>
                            </Can>
                            <Can
                              permission={
                                permissions.teachersSettlement.clearBalance
                              }
                            >
                              <DropdownMenuItem
                                className="cursor-pointer"
                                onClick={() => {
                                  setClearSingleData(item);
                                  setIsClearSingleOpen(true);
                                }}
                              >
                                <Icon
                                  icon="heroicons:arrow-path"
                                  className="h-4 w-4 mx-2"
                                />
                                {t("Teachers.table.ActionCenter.clearBalance")}
                              </DropdownMenuItem>
                            </Can>
                            <Can
                              permission={permissions.teachersRecorded.delete}
                            >
                              <DropdownMenuItem
                                className="cursor-pointer"
                                onClick={() => {
                                  setDeletedData(item);
                                  setIsDeleteDialogOpen(true);
                                }}
                              >
                                <Icon
                                  icon="heroicons:trash"
                                  className="h-4 w-4 mx-2"
                                />
                                {t("Teachers.table.ActionCenter.delete")}
                              </DropdownMenuItem>
                            </Can>
                            <Can
                              permission={
                                permissions.teachersOnline.impersonate
                              }
                            >
                              <DropdownMenuItem
                                className="cursor-pointer"
                                onClick={() =>
                                  loginAsTeacher(item.phone, item.password)
                                }
                              >
                                <Icon
                                  icon="streamline-freehand:login-logout-key"
                                  className="h-4 w-4 mx-2"
                                />
                                {t("Teachers.loginAsTeacher")}
                              </DropdownMenuItem>
                            </Can>
                              </>
                            )}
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
        title={t("SuperTeachers.DeleteConfirmationDialog.title")}
        description={t("SuperTeachers.DeleteConfirmationDialog.description", {
          name: deletedData?.name,
        })}
        cancelText={t(
          "SuperTeachers.DeleteConfirmationDialog.cancelButtonText",
        )}
        actionText={t(
          "SuperTeachers.DeleteConfirmationDialog.confirmButtonText",
        )}
        loadingText={t("SuperTeachers.DeleteConfirmationDialog.loadingText")}
        defaultToast={false}
        dir={locale === "ar" ? "rtl" : "ltr"}
      />

      {/* Clear Single Teacher Balance Dialog */}
      <ClearTeacherBalanceDialog
        open={isClearSingleOpen}
        onClose={() => {
          setIsClearSingleOpen(false);
          setClearSingleData(null);
        }}
        onConfirm={handleClearSingleConfirmed}
        isPending={clearingBalance}
        title={t("SuperTeachers.clearSingleDialog.title")}
        description={t("SuperTeachers.clearSingleDialog.description", {
          name: clearSingleData?.name,
        })}
        cancelText={t("SuperTeachers.clearSingleDialog.cancel")}
        confirmText={t("SuperTeachers.clearSingleDialog.confirm")}
        loadingText={t("SuperTeachers.clearSingleDialog.loading")}
        dir={locale === "ar" ? "rtl" : "ltr"}
      />

      {/* Clear All Recorded Teachers Balances Dialog */}
      <ClearTeacherBalanceDialog
        open={isClearAllOpen}
        onClose={() => setIsClearAllOpen(false)}
        onConfirm={handleClearAllConfirmed}
        isPending={clearingBalance}
        title={t("BookTeachers.clearAllDialog.title")}
        description={t("BookTeachers.clearAllDialog.description")}
        cancelText={t("BookTeachers.clearAllDialog.cancel")}
        confirmText={t("BookTeachers.clearAllDialog.confirm")}
        loadingText={t("BookTeachers.clearAllDialog.loading")}
        dir={locale === "ar" ? "rtl" : "ltr"}
      />
    </>
  );
}
