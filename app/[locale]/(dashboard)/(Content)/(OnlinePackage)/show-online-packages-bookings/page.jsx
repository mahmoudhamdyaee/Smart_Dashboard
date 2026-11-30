"use client";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { useOnlinePackageBookingsHook } from "../hooks/useOnlinePackageBookings";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Icon } from "@iconify/react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import CommonPagination from "@/components/CommonPagination";
import { CircularProgress } from "@/components/ui/progress";
import { useDebounce } from "@/hooks/useDebounce";
import Select from "react-select";
import { useOnlinePackageHook } from "../hooks/useOnlinePackage";
import Can, { useCan } from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";
import { Input } from "@/components/ui/input";

export default function ShowOnlinePackagesBookings() {
  const t = useTranslations();
  const router = useRouter();
  const { can } = useCan();
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeValue, setTypeValue] = useState(null);
  const [selectedGrade, setSelectedGrade] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedDate, setSelectedDate] = useState("");
  const { data, loading, pagination, getData } = useOnlinePackageBookingsHook();
  const {
    allGradeOptions,
    coursesOptions,
    loadingGrades,
    loadingCourses,
    fetchCoursesByGrades,
    fetchGrades,
  } = useOnlinePackageHook();

  const debouncedSearch = useDebounce(searchQuery, 500);

  const typeOptions = [
    { value: "single", label: t("Packages.options.single") },
    { value: "multiple", label: t("Packages.options.multiple") },
  ];

  // Reset page to 1 on search or filter change
  useEffect(() => {
    if (
      debouncedSearch !== "" ||
      typeValue !== null ||
      selectedGrade !== null ||
      selectedCourse !== null ||
      selectedDate !== ""
    ) {
      setPage(1);
    }
  }, [debouncedSearch, typeValue, selectedGrade, selectedCourse, selectedDate]);

  useEffect(() => {
    fetchGrades();
  }, []);

  useEffect(() => {
    getData(
      debouncedSearch,
      page,
      typeValue,
      selectedGrade,
      selectedCourse,
      selectedDate
    );
  }, [
    debouncedSearch,
    page,
    typeValue,
    selectedGrade,
    selectedCourse,
    selectedDate,
  ]);

  const columns = [
    {
      key: "package_name",
      label: t("OnlinePackageBookings.table.packageName"),
    },
    { key: "course_name", label: t("OnlinePackageBookings.table.courseName") },
    {
      key: "user_name",
      label: t("OnlinePackageBookings.table.studentName"),
    },
    {
      key: "user_phone",
      label: t("OnlinePackageBookings.table.studentPhone"),
    },
    { key: "teacher", label: t("OnlinePackageBookings.table.teacherName") },
    {
      key: "teacher_phone",
      label: t("OnlinePackageBookings.table.teacherPhone"),
    },
    {
      key: "number_of_sessions",
      label: t("OnlinePackageBookings.table.numberOfSessions"),
    },
    {
      key: "next_session_date",
      label: t("OnlinePackageBookings.table.nextSessionDate"),
    },
    { key: "type", label: t("OnlinePackageBookings.table.type") },
    can(permissions.onlinePackageBookings.view) && {
      key: "action",
      label: t("OnlinePackageBookings.table.action"),
    },
  ].filter(Boolean);

  return (
    <section className="py-6">
      <div className="flex justify-between items-center text-2xl font-medium text-default-800 py-8">
        <h3>{t("OnlinePackageBookings.title")}</h3>
      </div>
      <div className="mb-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-4">
        <Select
          isClearable
          isSearchable={false}
          name="grade_id"
          className="react-select"
          placeholder={t(
            "Packages.StoreOnlinePackages.placeholders.selectGrade",
          )}
          classNamePrefix="select"
          options={allGradeOptions}
          onChange={(selectedOption) => {
            setSelectedGrade(selectedOption ? selectedOption.value : null);
            setSelectedCourse(null);
            fetchCoursesByGrades(selectedOption?.value);
          }}
          value={
            allGradeOptions.find((option) => option.value === selectedGrade) ||
            null
          }
          isDisabled={loadingGrades}
        />

        <Select
          isClearable
          isSearchable={false}
          name="course_id"
          className="react-select"
          classNamePrefix="select"
          options={coursesOptions}
          onChange={(selectedOption) => {
            setSelectedCourse(selectedOption ? selectedOption.value : null);
          }}
          value={
            coursesOptions.find((option) => option.value === selectedCourse) ||
            null
          }
          isDisabled={loadingCourses || !selectedGrade}
          placeholder={t(
            "Packages.StoreOnlinePackages.placeholders.selectCoursesPlaceholder",
          )}
        />
        <Select
          isClearable
          isSearchable={false}
          name="type"
          className="react-select"
          classNamePrefix="select"
          placeholder={t("OnlinePackage.type")}
          options={typeOptions}
          onChange={(selectedOption) => {
            setTypeValue(selectedOption ? selectedOption.value : null);
          }}
          value={
            typeOptions.find((option) => option.value === typeValue) || null
          }
        />
        <div className="relative flex items-center">
          <Input
            type="date"
            name="date"
            value={selectedDate}
            onChange={(e) => {
              setSelectedDate(e.target.value);
              setPage(1);
            }}
            title={t("OnlinePackageBookings.filterByDate")}
            aria-label={t("OnlinePackageBookings.filterByDate")}
            className="h-[38px] bg-background pe-8"
          />
          {selectedDate && (
            <button
              type="button"
              onClick={() => {
                setSelectedDate("");
                setPage(1);
              }}
              title={t("OnlinePackageBookings.clearDate")}
              className="absolute end-2 text-muted-foreground hover:text-destructive p-1"
            >
              <Icon icon="heroicons:x-mark" className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
      <Card>
        <div className="p-4 flex justify-between items-center gap-4">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("OnlinePackage.searchPlaceholder")}
            className="w-full p-2 border rounded outline-none"
          />
          {/* <Select
            inputRef={ref}
            isClearable
            isSearchable={false}
            name="type"
            className="react-select"
            classNamePrefix="select"
            placeholder={t("Packages.StoreOnlinePackages.placeholders.select")}
            options={typeOptions}
            onChange={(selectedOption) => {
              setTermValue(selectedOption ? selectedOption.value : null);
            }}
            value={
              typeOptions.find((option) => option.value === termValue) || null
            }
          /> */}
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
                <TableRow
                  key={item.id}
                  onClick={() =>
                    router.push(`show-online-packages-bookings/${item.id}`)
                  }
              className="cursor-pointer"
                >
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.package_name}
                  </TableCell>
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.course_name}
                  </TableCell>
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.user_name ||
                      (Array.isArray(item.users)
                        ? item.users
                            .map((u) => u.name)
                            .filter(Boolean)
                            .join(" - ")
                        : null) ||
                      "---"}
                  </TableCell>
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.user_phone ||
                      item.phone ||
                      (Array.isArray(item.users)
                        ? item.users
                            .map((u) => u.phone)
                            .filter(Boolean)
                            .join(" - ")
                        : null) ||
                      "---"}
                  </TableCell>
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.teacher || "---"}
                  </TableCell>
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.teacher_phone || "---"}
                  </TableCell>
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.number_of_sessions}
                  </TableCell>
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.next_session_date}
                  </TableCell>
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.type}
                  </TableCell>
                  {can(permissions.onlinePackageBookings.view) && (
                    <TableCell className="ltr:pr-5 rtl:pl-5">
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
                            {t("OnlinePackage.table.ActionCenter.title")}
                          </DropdownMenuLabel>
                          <DropdownMenuSeparator />

                          <Can
                            permission={permissions.onlinePackageBookings.view}
                          >
                            <DropdownMenuItem
                              onClick={(e) => {
                                e.stopPropagation();
                                router.push(
                                  `show-online-packages-bookings/${item.id}`,
                                );
                              }}
                            >
                              <Icon
                                icon="heroicons:eye"
                                className="h-4 w-4 mx-2"
                              />
                              {t("OnlinePackage.table.ActionCenter.view")}
                            </DropdownMenuItem>
                          </Can>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        <div className="pagination my-4">
          <CommonPagination
            pagination={pagination}
            page={page}
            setPage={setPage}
          />
        </div>

        <ToastContainer />
      </Card>
    </section>
  );
}
