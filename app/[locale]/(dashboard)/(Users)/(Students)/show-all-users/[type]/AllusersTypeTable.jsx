"use client";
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
import { Icon } from "@iconify/react";
import { Card } from "@/components/ui/card";
import { CircularProgress } from "@/components/ui/progress";
import { useTranslations } from "next-intl";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useState, useEffect, useMemo } from "react";
import Select from "react-select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useDebounce } from "@/hooks/useDebounce";
import { useAllUsersHook } from "../../hooks/useAllUsersHook";
import CommonPagination from "@/components/CommonPagination";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import SubscriptionsPopup from "./SubscriptionsPopup";
import DeleteConfirmationDialog from "@/components/delete-confirmation-dialog";
import Can, { useCan } from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function AllusersTypeTable({ type }) {
  const { canAny, can } = useCan();
  const {
    data,
    loading,
    getData,
    totalPaid,
    page,
    setPage,
    pagination,
    deletingId,
    deleteData,
    removeSubscription,
    deleteSubscriptionId,
    grades,
    courses,
    gradesLoading,
    coursesLoading,
    fetchGrades,
    fetchCoursesByGrade,
  } = useAllUsersHook();
  const [searchQuery, setSearchQuery] = useState("");
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [gradeId, setGradeId] = useState(null);
  const [courseId, setCourseId] = useState(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deletedData, setDeletedData] = useState(null);
  const locale = useLocale();
  const router = useRouter();
  const t = useTranslations();

  const handleDeleteConfirmed = async (id, isHomeCourse) => {
    const formattedFromDate = fromDate ? format(fromDate, "yyyy-MM-dd") : null;
    const formattedToDate = toDate ? format(toDate, "yyyy-MM-dd") : null;
    await deleteData(
      id,
      isHomeCourse,
      debouncedSearch,
      page,
      formattedFromDate,
      formattedToDate,
      type,
      gradeId,
      courseId,
    );
    setIsDeleteDialogOpen(false);
    setDeletedData(null);
  };

  const columns = useMemo(
    () =>
      [
        { key: "Index", label: "#" },
        { key: "Name", label: t("Users.table.name") },
        { key: "Phone", label: t("Users.table.phone") },
        ...(type !== "home"
          ? [{ key: "password", label: t("Users.table.password") }]
          : []),
        { key: "grade", label: t("Users.table.grade") },
        ...(type === "recorded" && can(permissions.subscriptions.view)
          ? [{ key: "subscriptions", label: t("Users.table.recordedCourse") }]
          : []),
        ...((type === "recorded" || type === "online") &&
        can(permissions.students.viewFinancials)
          ? [{ key: "total_paid", label: t("Users.table.totalPaid") }]
          : []),

        canAny([
          permissions.students.update,
          permissions.students.subscribe,
          permissions.students.delete,
        ]) && { key: "actions", label: t("Students.table.action") },
      ].filter(Boolean),
    [type, canAny, can],
  );

  const debouncedSearch = useDebounce(searchQuery, 500);

  const gradeOptions = useMemo(
    () =>
      (grades || []).map((grade) => ({
        value: grade.id,
        label: grade.name,
      })),
    [grades],
  );

  const courseOptions = useMemo(
    () =>
      (courses || []).map((course) => ({
        value: course.id,
        label: course.name,
      })),
    [courses],
  );

  useEffect(() => {
    if (type === "recorded") {
      fetchGrades();
    }
  }, [type]);

  useEffect(() => {
    if (type === "recorded") {
      fetchCoursesByGrade(gradeId);
    }
  }, [type, gradeId]);

  // Reset page to 1 on search or filter change
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, fromDate, toDate, gradeId, courseId]);

  useEffect(() => {
    const formattedFromDate = fromDate ? format(fromDate, "yyyy-MM-dd") : null;
    const formattedToDate = toDate ? format(toDate, "yyyy-MM-dd") : null;

    getData(
      debouncedSearch,
      page,
      formattedFromDate,
      formattedToDate,
      type,
      type === "recorded" ? gradeId : null,
      type === "recorded" ? courseId : null,
    );
  }, [debouncedSearch, page, fromDate, toDate, type, gradeId, courseId]);

  return (
    <>
      <div className="flex items-center justify-between">
        <div className="text-2xl font-medium text-default-800 py-8">
          {type === "online"
            ? t("Users.allUsers.onlineUsersTitle")
            : type === "branch"
              ? t("Users.allUsers.branchUsersTitle")
              : type === "home"
                ? t("Users.allUsers.homeeUsersTitle")
                : t("Users.allUsers.recordedUsersTitle")}
        </div>
        <Can permission={permissions.students.viewFinancials}>
          <div className="flex  items-center gap-4 flex-wrap">
            {/* Show total users */}
            <div className="text-2xl font-medium text-default-800 py-8">
              {t("Users.total")}: {pagination?.total}
            </div>
            {/* Show total paid */}
            <div className="text-2xl font-medium text-default-800 py-8">
              {t("Users.totalPaid")}: {totalPaid}
            </div>
          </div>
        </Can>
      </div>
      <div
        className={cn(
          "mb-10 grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-4",
          type === "recorded" ? "lg:grid-cols-4" : "lg:grid-cols-3",
        )}
      >
        {type === "recorded" && (
          <>
            <Select
              isClearable
              isSearchable
              isLoading={gradesLoading}
              name="grade_id"
              className="react-select"
              placeholder={t("Users.table.selectGrade")}
              classNamePrefix="select"
              options={gradeOptions}
              onChange={(selectedOption) => {
                setGradeId(selectedOption ? selectedOption.value : null);
                setCourseId(null);
              }}
              value={
                gradeOptions.find((option) => option.value === gradeId) || null
              }
            />
            <Select
              isClearable
              isSearchable
              isDisabled={!gradeId}
              isLoading={coursesLoading}
              name="course_id"
              className="react-select"
              placeholder={
                gradeId
                  ? t("Users.table.selectCourse")
                  : t("Users.table.selectGradeFirst")
              }
              classNamePrefix="select"
              options={courseOptions}
              onChange={(selectedOption) => {
                setCourseId(selectedOption ? selectedOption.value : null);
              }}
              value={
                courseOptions.find((option) => option.value === courseId) ||
                null
              }
            />
          </>
        )}
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "justify-start text-left font-normal min-w-[200px]",
                !fromDate && "text-muted-foreground",
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {fromDate ? (
                format(fromDate, "PPP")
              ) : (
                <span>{t("Users.table.selectFromDate")}</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={fromDate}
              onSelect={setFromDate}
            />
          </PopoverContent>
        </Popover>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "justify-start text-left font-normal min-w-[200px]",
                !toDate && "text-muted-foreground",
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {toDate ? (
                format(toDate, "PPP")
              ) : (
                <span>{t("Users.table.selectToDate")}</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar mode="single" selected={toDate} onSelect={setToDate} />
          </PopoverContent>
        </Popover>
      </div>
      <Card>
        {/* Search Input */}
        <div className="p-4">
          <input
            dir="rtl"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("Users.table.searchPlaceholder")}
            className="w-full p-2 border rounded outline-none"
          />
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((column, index) => (
                <TableHead key={column.key}>
                  {index === columns.length - 1 ? (
                    <div style={{ textAlign: "start", width: "100%" }}>
                      {column.label}
                    </div>
                  ) : (
                    column.label
                  )}
                </TableHead>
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
              data?.map((item, index) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">
                    {(page - 1) * 30 + index + 1}
                  </TableCell>
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.name}
                  </TableCell>
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.phone}
                  </TableCell>
                  {type !== "home" && (
                    <TableCell className="font-medium text-card-foreground/80">
                      {item.password}
                    </TableCell>
                  )}
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.grade}
                  </TableCell>
                  {type === "recorded" &&
                    can(permissions.subscriptions.view) && (
                      <TableCell>
                        <SubscriptionsPopup
                          item={item}
                          locale={locale}
                          removeSubscription={removeSubscription}
                          deleteSubscriptionId={deleteSubscriptionId}
                        />
                      </TableCell>
                    )}
                  {(type === "recorded" || type === "online") &&
                    can(permissions.students.viewFinancials) && (
                      <TableCell>{item.total_paid}</TableCell>
                    )}
                  <Can
                    any={[
                      permissions.students.update,
                      permissions.students.subscribe,
                      permissions.students.delete,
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
                              className="h-7 rounded-full bg-transparent dark:bg-secondary w-7 data-[state=open]:bg-primary data-[state=open]:text-primary-foreground"
                            >
                              <Icon
                                icon="heroicons:ellipsis-horizontal"
                                className="h-6 w-6"
                              />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" avoidCollisions>
                            <DropdownMenuLabel>
                              {t("Students.table.ActionCenter.title")}
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <Can permission={permissions.students.update}>
                              <DropdownMenuItem
                                onClick={() =>
                                  router.push(
                                    `/${locale}/edit-student/${item.id}`,
                                  )
                                }
                              >
                                <Icon
                                  icon="heroicons:pencil"
                                  className="h-4 w-4 mx-2"
                                />
                                {t("Students.table.ActionCenter.edit")}
                              </DropdownMenuItem>
                            </Can>
                            <Can permission={permissions.students.subscribe}>
                              <DropdownMenuItem
                                onClick={() =>
                                  router.push(
                                    `/${locale}/subscribe-student/${item.id}`,
                                  )
                                }
                              >
                                <Icon
                                  icon="heroicons:pencil"
                                  className="h-4 w-4 mx-2"
                                />
                                {t("Students.table.ActionCenter.subscribe")}
                              </DropdownMenuItem>
                            </Can>
                            <Can permission={permissions.students.delete}>
                              <DropdownMenuItem
                                onClick={() => {
                                  setDeletedData(item);
                                  setIsDeleteDialogOpen(true);
                                }}
                              >
                                <Icon
                                  icon="heroicons:trash"
                                  className="h-4 w-4 mx-2"
                                />
                                {t("Students.table.ActionCenter.delete")}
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
      <div className="pagination my-4">
        <CommonPagination
          pagination={pagination}
          page={page}
          setPage={setPage}
        />
      </div>
      <ToastContainer />

      <DeleteConfirmationDialog
        open={isDeleteDialogOpen}
        onClose={() => {
          setIsDeleteDialogOpen(false);
          setDeletedData(null);
        }}
        onConfirm={() =>
          handleDeleteConfirmed(
            deletedData?.id,
            deletedData.has_paid_home_course,
          )
        }
        title={t("Students.table.DeleteConfirmationDialog.title")}
        description={t("Students.table.DeleteConfirmationDialog.description", {
          name: deletedData?.name,
        })}
        cancelText={t(
          "Students.table.DeleteConfirmationDialog.cancelButtonText",
        )}
        actionText={t(
          "Students.table.DeleteConfirmationDialog.confirmButtonText",
        )}
        loadingText={t("Students.table.DeleteConfirmationDialog.loadingText")}
        defaultToast={false}
        dir={locale === "ar" ? "rtl" : "ltr"}
      />
    </>
  );
}
