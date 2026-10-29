"use client";
import React, { useEffect, useState } from "react";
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
import { Badge } from "@/components/ui/badge";
import { useTranslations, useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Select from "react-select";
import { useHomeTeachersHook } from "../hooks/useHomeTeachersHook";
import { STAGE_OPTIONS } from "../hooks/usePrivateSubjectsHook";
import { useDebounce } from "@/hooks/useDebounce";
import CommonPagination from "@/components/CommonPagination";
import DeleteConfirmationDialog from "@/components/delete-confirmation-dialog";
import Can, { useCan } from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function HomeTeachersTable() {
  const { canAny } = useCan();
  const {
    data,
    loading,
    getData,
    deleteTeacher,
    deletingId,
    pagination,
    subjectsOptions,
    fetchSubjectsOptions,
  } = useHomeTeachersHook();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStage, setSelectedStage] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [page, setPage] = useState(1);

  // Delete dialog state
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deletedTeacher, setDeletedTeacher] = useState(null);

  const t = useTranslations();
  const locale = useLocale();
  const isAr = locale === "ar";
  const router = useRouter();

  const debouncedSearch = useDebounce(searchQuery, 500);

  const stagesOptions = STAGE_OPTIONS.map((st) => ({
    value: st.value,
    label: isAr ? st.labelAr : st.labelEn,
  }));

  const statusOptions = [
    { value: "true", label: t("HomeTeachers.active") },
    { value: "false", label: t("HomeTeachers.inactive") },
  ];

  // Fetch subjects options ONLY when a stage is selected
  useEffect(() => {
    if (selectedStage) {
      fetchSubjectsOptions(selectedStage);
    }
  }, [selectedStage]);

  // Load teachers on filter change
  useEffect(() => {
    getData(
      debouncedSearch,
      page,
      selectedStage,
      selectedSubject,
      selectedStatus,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, page, selectedStage, selectedSubject, selectedStatus]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, selectedStage, selectedSubject, selectedStatus]);

  const handleDeleteConfirmed = async () => {
    if (deletedTeacher?.id) {
      await deleteTeacher(deletedTeacher.id);
      setIsDeleteDialogOpen(false);
      setDeletedTeacher(null);
    }
  };

  const columns = [
    { key: "name", label: t("HomeTeachers.table.name") },
    { key: "phone", label: t("HomeTeachers.table.phone") },
    { key: "stages", label: t("HomeTeachers.table.stages") },
    { key: "subjects", label: t("HomeTeachers.table.subjects") },
    { key: "status", label: t("HomeTeachers.table.status") },
    { key: "notes", label: t("HomeTeachers.table.notes") },
    canAny([
      permissions.privateCourses.update,
      permissions.privateCourses.delete,
    ]) && { key: "actions", label: t("HomeTeachers.table.actions") },
  ].filter(Boolean);

  return (
    <>
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div className="text-2xl font-medium text-default-800 py-8">
          {t("HomeTeachers.title")}
        </div>

        <Can permission={permissions.privateCourses.create}>
          <Button
            onClick={() => router.push(`/${locale}/store-home-teacher`)}
            color="primary"
          >
            <Icon icon="heroicons:plus" className="w-5 h-5 ltr:mr-2 rtl:ml-2" />
            {t("HomeTeachers.addTeacher")}
          </Button>
        </Can>
      </div>

      {/* Dropdown Filters (matching AllusersTypeTable & PackagesReservationsTable) */}
      <div className="mb-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-4">
        {/* Stage Filter */}
        <Select
          isClearable
          isSearchable
          name="stage"
          className="react-select"
          placeholder={t("HomeTeachers.filterStage")}
          classNamePrefix="select"
          options={stagesOptions}
          onChange={(selectedOption) => {
            const newStage = selectedOption ? selectedOption.value : null;
            setSelectedStage(newStage);
            setSelectedSubject(null);
          }}
          value={
            stagesOptions.find((option) => option.value === selectedStage) ||
            null
          }
        />

        {/* Subject Filter (dependent on Stage) */}
        <Select
          isClearable
          isSearchable
          name="subject"
          className="react-select"
          isDisabled={!selectedStage}
          placeholder={
            !selectedStage
              ? isAr
                ? "اختر المرحلة أولاً لفلترة المواد"
                : "Select stage first"
              : subjectsOptions.length === 0
                ? isAr
                  ? "لا توجد مواد لهذه المرحلة"
                  : "No subjects for this stage"
                : t("HomeTeachers.filterSubject")
          }
          classNamePrefix="select"
          options={subjectsOptions}
          onChange={(selectedOption) => {
            setSelectedSubject(selectedOption ? selectedOption.value : null);
          }}
          value={
            subjectsOptions.find(
              (option) => option.value === selectedSubject,
            ) || null
          }
        />

        {/* Status Filter */}
        <Select
          isClearable
          isSearchable={false}
          name="status"
          className="react-select"
          placeholder={t("HomeTeachers.filterStatus")}
          classNamePrefix="select"
          options={statusOptions}
          onChange={(selectedOption) => {
            setSelectedStatus(selectedOption ? selectedOption.value : null);
          }}
          value={
            statusOptions.find((option) => option.value === selectedStatus) ||
            null
          }
        />
      </div>

      <Card>
        {/* Search Input (matching AllusersTypeTable exactly) */}
        <div className="p-4">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("HomeTeachers.searchPlaceholder")}
            className="w-full p-2 border rounded outline-none"
          />
        </div>

        {/* Table */}
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((col) => (
                <TableHead key={col.key}>{col.label}</TableHead>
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
              <TableRow>
                <TableCell colSpan={columns.length} className="text-center">
                  <div className="flex justify-center items-center h-[277px] text-muted-foreground">
                    {t("HomeTeachers.noData")}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              data.map((teacher) => (
                <TableRow key={teacher.id}>
                  {/* Teacher Name */}
                  <TableCell className="font-medium text-card-foreground/80">
                    {teacher.name}
                  </TableCell>

                  {/* Phone  */}
                  <TableCell className="font-medium text-card-foreground/80">
                    {teacher.phone}
                  </TableCell>

                  {/* Stages Badges */}
                  <TableCell className="font-medium text-card-foreground/80">
                    <div className="flex flex-wrap gap-1">
                      {teacher.stages && teacher.stages.length > 0 ? (
                        teacher.stages.map((st) => st.name).join(" - ")
                      ) : (
                        <span>—</span>
                      )}
                    </div>
                  </TableCell>

                  {/* Subjects Badges */}
                  <TableCell className="font-medium text-card-foreground/80">
                    <div className="flex flex-wrap gap-1">
                      {teacher.private_subjects &&
                      teacher.private_subjects.length > 0 ? (
                        teacher.private_subjects.map((sub) => sub.name).join(" - ")
                      ) : (
                        <span>—</span>
                      )}
                    </div>
                  </TableCell>

                  {/* Active Status Badge */}
                  <TableCell className="font-medium text-card-foreground/80">
                    {teacher.is_active ? (
                      <Badge color="success" variant="soft">
                        {t("HomeTeachers.active")}
                      </Badge>
                    ) : (
                      <Badge color="destructive" variant="soft">
                        {t("HomeTeachers.inactive")}
                      </Badge>
                    )}
                  </TableCell>

                  {/* Notes */}
                  <TableCell className="font-medium text-card-foreground/80">
                    {teacher.notes || "—"}
                  </TableCell>

                  {/* Actions */}
                  <Can
                    any={[
                      permissions.privateCourses.update,
                      permissions.privateCourses.delete,
                    ]}
                  >
                    <TableCell className="ltr:pr-5 rtl:pl-5">
                      {deletingId === teacher.id ? (
                        <CircularProgress
                          value="50"
                          color="primary"
                          loading
                          size="xs"
                          className="w-8 h-8"
                        />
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
                              {t("HomeTeachers.table.actionCenter.title")}
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />

                            <Can permission={permissions.privateCourses.update}>
                              <DropdownMenuItem
                                onClick={() =>
                                  router.push(
                                    `/${locale}/edit-home-teacher/${teacher.id}`,
                                  )
                                }
                              >
                                <Icon
                                  icon="heroicons:pencil"
                                  className="h-4 w-4 mx-2"
                                />
                                {t("HomeTeachers.table.actionCenter.edit")}
                              </DropdownMenuItem>
                            </Can>

                            <Can permission={permissions.privateCourses.delete}>
                              <DropdownMenuItem
                                onClick={() => {
                                  setDeletedTeacher(teacher);
                                  setIsDeleteDialogOpen(true);
                                }}
                              >
                                <Icon
                                  icon="heroicons:trash"
                                  className="h-4 w-4 mx-2"
                                />
                                {t("HomeTeachers.table.actionCenter.delete")}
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

        {/* Pagination */}
        <div className="pagination my-4">
          <CommonPagination
            pagination={pagination}
            page={page}
            setPage={setPage}
          />
        </div>
      </Card>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationDialog
        open={isDeleteDialogOpen}
        onClose={() => {
          setIsDeleteDialogOpen(false);
          setDeletedTeacher(null);
        }}
        onConfirm={handleDeleteConfirmed}
        title={t("HomeTeachers.DeleteConfirmationDialog.title")}
        description={t("HomeTeachers.DeleteConfirmationDialog.description", {
          name: deletedTeacher?.name || "",
        })}
        cancelText={t("HomeTeachers.DeleteConfirmationDialog.cancelButtonText")}
        confirmText={t(
          "HomeTeachers.DeleteConfirmationDialog.confirmButtonText",
        )}
        loadingText={t("HomeTeachers.DeleteConfirmationDialog.loadingText")}
        dir={isAr ? "rtl" : "ltr"}
      />

      <ToastContainer />
    </>
  );
}
