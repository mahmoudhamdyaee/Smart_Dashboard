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
import { Card } from "@/components/ui/card";
import { CircularProgress } from "@/components/ui/progress";
import { useTranslations } from "next-intl";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useState, useEffect } from "react";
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
import { Icon } from "@iconify/react";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import DeleteConfirmationDialog from "@/components/delete-confirmation-dialog";
import Can, { useCan } from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function AllUsersTable({ allUsersHook }) {
  const { can, canAny } = useCan();
  const {
    data,
    loading,
    getData,
    page,
    setPage,
    deletingId,
    deleteData,
    typeValue,
    setTypeValue,
  } = allUsersHook;
  const [searchQuery, setSearchQuery] = useState("");
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deletedData, setDeletedData] = useState(null);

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
      typeValue,
    );
    setIsDeleteDialogOpen(false);
    setDeletedData(null);
  };

  const locale = useLocale();
  const router = useRouter();
  const t = useTranslations();
  const columns = [
    { key: "Index", label: "#" },
    { key: "Name", label: t("Users.table.name") },
    { key: "Phone", label: t("Users.table.phone") },
    { key: "password", label: t("Users.table.password") },
    { key: "grade", label: t("Users.table.grade") },
    { key: "CourseSubscription", label: "كورسات مسجلة" },
    { key: "OnlineLesson", label: t("Users.table.onlineLesson") },
    { key: "OnlinePackage", label: t("Users.table.onlinePackage") },
    { key: "BranchSubscription", label: "كورسات الحضوري" },
    { key: "homePackage", label: "كورسات المنزلية" },
    { key: "BookSubscription", label: t("Users.table.notes") },
    can(permissions.students.viewFinancials) && {
      key: "totalPaid",
      label: t("Users.table.totalPaid"),
    },
    canAny([
      permissions.students.update,
      permissions.students.subscribe,
      permissions.students.delete,
    ]) && { key: "actions", label: "الاجراءات" },
  ].filter(Boolean);
  
  const debouncedSearch = useDebounce(searchQuery, 500);

  // Reset page to 1 on search
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, fromDate, toDate, typeValue]);

  useEffect(() => {
    const formattedFromDate = fromDate ? format(fromDate, "yyyy-MM-dd") : null;
    const formattedToDate = toDate ? format(toDate, "yyyy-MM-dd") : null;

    getData(
      debouncedSearch,
      page,
      formattedFromDate,
      formattedToDate,
      typeValue,
    );
  }, [debouncedSearch, page, fromDate, toDate, typeValue]);

  const typeOptions = [
    { value: "recorded", label: t("Users.table.recordedCourse") },
    { value: "online", label: t("Users.table.onlinePackage") },
    { value: "branch", label: t("Users.table.branchPackage") },
    { value: "home", label: t("Users.table.homePackage") },
    { value: "book", label: t("Users.table.notes") },
  ];

  return (
    <>
      <div className="mb-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-4">
        <Select
          isClearable
          isSearchable={false}
          name="grade_id"
          className="react-select"
          placeholder={t("Users.table.selectType")}
          classNamePrefix="select"
          options={typeOptions}
          onChange={(selectedOption) => {
            setTypeValue(selectedOption ? selectedOption.value : null);
          }}
          value={
            typeOptions.find((option) => option.value === typeValue) || null
          }
        />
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
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.password}
                  </TableCell>{" "}
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.grade}
                  </TableCell>
                  <TableCell className="text-card-foreground/80">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-3 h-3 rounded-full ${
                          item.has_course_subscription
                            ? "bg-green-500"
                            : "bg-red-500"
                        }`}
                      ></div>
                      <span
                        className={`text-sm ${
                          item.has_course_subscription
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {item.has_course_subscription
                          ? t("Users.status.active")
                          : t("Users.status.inactive")}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-card-foreground/80">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-3 h-3 rounded-full ${
                          item.has_paid_online_booking
                            ? "bg-green-500"
                            : "bg-red-500"
                        }`}
                      ></div>
                      <span
                        className={`text-sm ${
                          item.has_paid_online_booking
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {item.has_paid_online_booking
                          ? t("Users.status.active")
                          : t("Users.status.inactive")}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-card-foreground/80">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-3 h-3 rounded-full ${
                          item.has_paid_online_package
                            ? "bg-green-500"
                            : "bg-red-500"
                        }`}
                      ></div>
                      <span
                        className={`text-sm ${
                          item.has_paid_online_package
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {item.has_paid_online_package
                          ? t("Users.status.active")
                          : t("Users.status.inactive")}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-card-foreground/80">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-3 h-3 rounded-full ${
                          item.has_paid_branch_subscription
                            ? "bg-green-500"
                            : "bg-red-500"
                        }`}
                      ></div>
                      <span
                        className={`text-sm ${
                          item.has_paid_branch_subscription
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {item.has_paid_branch_subscription
                          ? t("Users.status.active")
                          : t("Users.status.inactive")}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-card-foreground/80">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-3 h-3 rounded-full ${
                          item.has_paid_home_course
                            ? "bg-green-500"
                            : "bg-red-500"
                        }`}
                      ></div>
                      <span
                        className={`text-sm ${
                          item.has_paid_home_course
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {item.has_paid_home_course
                          ? t("Users.status.active")
                          : t("Users.status.inactive")}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-card-foreground/80">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-3 h-3 rounded-full ${
                          item.has_paid_book
                            ? "bg-green-500"
                            : "bg-red-500"
                        }`}
                      ></div>
                      <span
                        className={`text-sm ${
                          item.has_paid_book
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {item.has_paid_book
                          ? t("Users.status.active")
                          : t("Users.status.inactive")}
                      </span>
                    </div>
                  </TableCell>
                  <Can permission={permissions.students.viewFinancials}>
                    <TableCell className="font-medium text-card-foreground/80">
                      {item.total_paid}
                    </TableCell>
                  </Can>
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
                                  router.push(`/${locale}/edit-student/${item.id}`)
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
        <ToastContainer />
      </Card>

      <DeleteConfirmationDialog
        open={isDeleteDialogOpen}
        onClose={() => {
          setIsDeleteDialogOpen(false);
          setDeletedData(null);
        }}
        onConfirm={() => handleDeleteConfirmed(deletedData?.id, deletedData?.has_paid_home_course)}
        title={t("Students.table.DeleteConfirmationDialog.title")}
        description={t("Students.table.DeleteConfirmationDialog.description", { name: deletedData?.name })}
        cancelText={t("Students.table.DeleteConfirmationDialog.cancelButtonText")}
        actionText={t("Students.table.DeleteConfirmationDialog.confirmButtonText")}
        loadingText={t("Students.table.DeleteConfirmationDialog.loadingText")}
        defaultToast={false}
        dir={locale === "ar" ? "rtl" : "ltr"}
      />
    </>
  );
}
