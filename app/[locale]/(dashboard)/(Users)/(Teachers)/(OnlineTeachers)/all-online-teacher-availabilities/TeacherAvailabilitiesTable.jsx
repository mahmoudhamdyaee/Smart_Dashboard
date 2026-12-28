"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import Select from "react-select";
import DebouncedSelect from "@/components/ui/debounced-select";
import { format } from "date-fns";
import { CalendarIcon, X } from "lucide-react";
import { Icon } from "@iconify/react";
import { ToastContainer } from "react-toastify";

import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import TableEmptyRow from "@/components/TableEmptyRow";
import DeleteConfirmationDialog from "@/components/delete-confirmation-dialog";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CircularProgress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import PaginationSection from "@/components/CommonPagination";
import { useTeacherAvailabilitiesHook } from "../hooks/useTeacherAvailabilitiesHook";
import AvailabilityFormModal from "./AvailabilityFormModal";

export default function TeacherAvailabilitiesTable() {
  const {
    data,
    loading,
    submitting,
    deletingId,
    page,
    setPage,
    pagination,
    getData,
    refetch,
    createAvailability,
    updateAvailability,
    deleteAvailability,

    teachersOptions,
    loadingTeachers,
    fetchTeachers,

    gradesOptions,
    loadingGrades,
    fetchGrades,

    coursesOptions,
    loadingCourses,
    fetchCoursesByGrade,
  } = useTeacherAvailabilitiesHook();

  const t = useTranslations();
  const locale = t("locale");
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [selectedGrade, setSelectedGrade] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const handleOpenCreate = () => {
    setEditingItem(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (payload) => {
    const result = editingItem
      ? await updateAvailability(editingItem.id, payload)
      : await createAvailability(payload);
    if (result?.success) {
      await refetch();
    }
    return result;
  };

  const handleDeleteConfirmed = async () => {
    if (!deleteTarget) return;
    const result = await deleteAvailability(deleteTarget.id);
    if (result?.success) {
      await refetch();
    }
  };

  // Load initial dropdown options
  useEffect(() => {
    fetchTeachers();
    fetchGrades();
  }, []);

  // Reset page to 1 when any filter changes
  useEffect(() => {
    setPage(1);
  }, [selectedTeacher, selectedGrade, selectedCourse, selectedDate]);

  // Fetch data when filters or page change
  useEffect(() => {
    const formattedDate = selectedDate
      ? format(selectedDate, "yyyy-MM-dd")
      : null;

    getData({
      page,
      per_page: 15,
      teacher_id: selectedTeacher,
      grade_id: selectedGrade,
      course_id: selectedCourse,
      date: formattedDate,
    });
  }, [page, selectedTeacher, selectedGrade, selectedCourse, selectedDate]);

  const columns = [
    { key: "teacher", label: t("TeacherAvailabilities.table.teacher") },
    { key: "student", label: t("TeacherAvailabilities.table.student") },
    { key: "date", label: t("TeacherAvailabilities.table.date") },
    { key: "from", label: t("TeacherAvailabilities.table.from") },
    { key: "to", label: t("TeacherAvailabilities.table.to") },
    // { key: "bookingType", label: t("TeacherAvailabilities.table.bookingType") },
    { key: "status", label: t("TeacherAvailabilities.table.status") },
  ];

  return (
    <>
      {/* Action Header */}
      <Can permission={permissions.teachersOnline.create}>
        <div className="mb-4 flex justify-end">
          <Button onClick={handleOpenCreate} className="gap-2">
            <Icon icon="heroicons:plus" className="h-4 w-4" />
            {t("TeacherAvailabilities.add")}
          </Button>
        </div>
      </Can>

      {/* Filter Section */}
      <div className="mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-center">
        {/* Teacher Select with Debounced Backend Search */}
        <div>
          <DebouncedSelect
            isClearable
            isSearchable
            name="teacher_id"
            placeholder={t("TeacherAvailabilities.filterTeacher")}
            options={teachersOptions}
            loading={loadingTeachers}
            onSearch={fetchTeachers}
            value={selectedTeacher}
            onValueChange={(val) => setSelectedTeacher(val)}
            isDisabled={loadingTeachers && teachersOptions.length === 0}
          />
        </div>

        {/* Grade Select */}
        <div>
          <Select
            isClearable
            isSearchable={false}
            name="grade_id"
            className="react-select"
            classNamePrefix="select"
            placeholder={t("TeacherAvailabilities.filterGrade")}
            options={gradesOptions}
            onChange={(option) => {
              const val = option ? option.value : null;
              setSelectedGrade(val);
              setSelectedCourse(null);
              fetchCoursesByGrade(val);
            }}
            value={
              gradesOptions.find((opt) => opt.value === selectedGrade) || null
            }
            isDisabled={loadingGrades}
          />
        </div>

        {/* Course Select */}
        <div>
          <Select
            isClearable
            isSearchable={false}
            name="course_id"
            className="react-select"
            classNamePrefix="select"
            placeholder={t("TeacherAvailabilities.filterCourse")}
            options={coursesOptions}
            onChange={(option) =>
              setSelectedCourse(option ? option.value : null)
            }
            value={
              coursesOptions.find((opt) => opt.value === selectedCourse) || null
            }
            isDisabled={loadingCourses || !selectedGrade}
          />
        </div>

        {/* Date Filter Popover */}
        <div className="flex items-center gap-1">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "justify-start text-left font-normal w-full h-[38px] border-default-300",
                  !selectedDate && "text-muted-foreground",
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4 shrink-0" />
                <span className="truncate">
                  {selectedDate
                    ? format(selectedDate, "yyyy-MM-dd")
                    : t("TeacherAvailabilities.filterDate")}
                </span>
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(date) => setSelectedDate(date || null)}
                initialFocus
              />
            </PopoverContent>
          </Popover>

          {selectedDate && (
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 p-0 shrink-0 text-muted-foreground hover:text-destructive"
              onClick={() => setSelectedDate(null)}
              title={t("TeacherAvailabilities.clearFilters")}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>

        {/* Reset Filters Button */}
        {/* <div>
          <Button
            variant={hasActiveFilters ? "destructive" : "outline"}
            className="w-full h-[38px] flex items-center justify-center gap-2"
            onClick={handleResetFilters}
            disabled={!hasActiveFilters}
          >
            <Icon icon="heroicons:arrow-path" className="w-4 h-4" />
            <span>{t("TeacherAvailabilities.clearFilters")}</span>
          </Button>
        </div> */}
      </div>

      {/* Main Table */}
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((column) => (
                <TableHead key={column.key}>{column.label}</TableHead>
              ))}
              <Can
                any={[
                  permissions.teachersOnline.update,
                  permissions.teachersOnline.delete,
                ]}
              >
                <TableHead>{t("TeacherAvailabilities.table.actions")}</TableHead>
              </Can>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={columns.length + 1} className="text-center">
                  <div className="flex justify-center items-center h-[280px]">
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
            ) : data && data.length > 0 ? (
              data.map((item, index) => {
                const isBooked = item.status === "Paid";
                return (
                <TableRow key={item.id || index}>
                  {/* Teacher info */}
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="w-9 h-9">
                        <AvatarImage
                          src={item.teacher_image || "/images/placeholder.jpg"}
                          alt={item.teacher_name || "Teacher"}
                        />
                        <AvatarFallback>
                          {item.teacher_name?.charAt(0) || "T"}
                        </AvatarFallback>
                      </Avatar>
                      <span className="font-medium text-default-800">
                        {item.teacher_name || "-"}
                      </span>
                    </div>
                  </TableCell>

                  {/* Student info */}
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {item.student_image && (
                        <>
                          <Avatar className="w-9 h-9">
                            <AvatarImage
                              src={
                                item.student_image || "/images/placeholder.jpg"
                              }
                              alt={item.student_name || "Student"}
                            />
                            <AvatarFallback>
                              {item.student_name?.charAt(0) || "S"}
                            </AvatarFallback>
                          </Avatar>
                        </>
                      )}
                      <div>
                        <div className="font-medium text-default-800">
                          {item.student_name || "-"}
                        </div>
                        {item.student_phone && (
                          <div className="text-xs text-muted-foreground dir-ltr text-start">
                            {item.student_phone}
                          </div>
                        )}
                      </div>
                    </div>
                  </TableCell>

                  {/* Date */}
                  <TableCell className="whitespace-nowrap font-medium text-default-700">
                      {item.date_formatted || item.date || "-"}
                  </TableCell>
                  {/* Time */}
                  <TableCell className="whitespace-nowrap font-medium text-default-700">
                      {item.start_time}
                  </TableCell>
                  <TableCell className="whitespace-nowrap font-medium text-default-700">
                      {item.end_time}
                  </TableCell>

                  {/* Status */}
                  <TableCell>
                    {isBooked
                      ? t("TeacherAvailabilities.status.booked")
                      : t("TeacherAvailabilities.status.notBooked")}
                  </TableCell>

                  {/* Actions */}
                  <Can
                    any={[
                      permissions.teachersOnline.update,
                      permissions.teachersOnline.delete,
                    ]}
                  >
                    <TableCell className="ltr:pr-5 rtl:pl-5">
                      {deletingId === item.id ? (
                        <CircularProgress
                          value="50"
                          color="primary"
                          loading
                          size="xs"
                          className="w-7 h-7"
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
                              {t("TeacherAvailabilities.table.actions")}
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <Can permission={permissions.teachersOnline.update}>
                              <DropdownMenuItem
                                className={isBooked ? "opacity-50" : "cursor-pointer"}
                                disabled={isBooked}
                                title={
                                  isBooked
                                    ? t("TeacherAvailabilities.bookedSlotLocked")
                                    : undefined
                                }
                                onClick={() => !isBooked && handleOpenEdit(item)}
                              >
                                <Icon
                                  icon="heroicons:pencil"
                                  className="h-4 w-4 mx-2"
                                />
                                {t("TeacherAvailabilities.edit")}
                              </DropdownMenuItem>
                            </Can>
                            <Can permission={permissions.teachersOnline.delete}>
                              <DropdownMenuItem
                                className={
                                  isBooked
                                    ? "opacity-50"
                                    : "cursor-pointer text-destructive focus:text-destructive"
                                }
                                disabled={isBooked}
                                title={
                                  isBooked
                                    ? t("TeacherAvailabilities.bookedSlotLocked")
                                    : undefined
                                }
                                onClick={() => !isBooked && setDeleteTarget(item)}
                              >
                                <Icon
                                  icon="heroicons:trash"
                                  className="h-4 w-4 mx-2"
                                />
                                {t("TeacherAvailabilities.delete")}
                              </DropdownMenuItem>
                            </Can>
                            {isBooked && (
                              <div className="px-2 py-1 text-xs text-muted-foreground max-w-[200px]">
                                {t("TeacherAvailabilities.bookedSlotLocked")}
                              </div>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </TableCell>
                  </Can>
                </TableRow>
                );
              })
            ) : (
              <TableEmptyRow
                colSpan={columns.length + 1}
                text={t("TeacherAvailabilities.table.noData")}
                className="font-medium"
              />
            )}
          </TableBody>
        </Table>
      </Card>
      <div className="pagination my-4">
        <PaginationSection
          page={page}
          pagination={pagination}
          setPage={setPage}
        />
      </div>

      <AvailabilityFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingItem(null);
        }}
        editingItem={editingItem}
        defaultTeacherId={selectedTeacher}
        teachersOptions={teachersOptions}
        loadingTeachers={loadingTeachers}
        onSearchTeachers={fetchTeachers}
        onSubmit={handleFormSubmit}
        submitting={submitting}
      />

      <DeleteConfirmationDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirmed}
        title={t("TeacherAvailabilities.deleteDialog.title")}
        description={t("TeacherAvailabilities.deleteDialog.description", {
          teacher: deleteTarget?.teacher_name || "-",
          date: deleteTarget?.date_formatted || deleteTarget?.date || "-",
          time: deleteTarget?.start_time || "-",
        })}
        cancelText={t("TeacherAvailabilities.deleteDialog.cancel")}
        actionText={t("TeacherAvailabilities.deleteDialog.confirm")}
        loadingText={t("TeacherAvailabilities.deleteDialog.loading")}
        defaultToast={false}
        dir={locale === "ar" ? "rtl" : "ltr"}
      />

      <ToastContainer />
    </>
  );
}
