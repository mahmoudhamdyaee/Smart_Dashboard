"use client";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useOnlinePackageBookingsHook } from "../../hooks/useOnlinePackageBookings";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ExternalLink } from "lucide-react";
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
import { useOnlineTeachersHook } from "@/app/[locale]/(dashboard)/(Users)/(Teachers)/(OnlineTeachers)/hooks/useOnlineTeachersHook";
import { BackendSearchSelect } from "@/components/ui/backend-search-select";

export default function ShowOnlinePackageBooking({ params }) {
  const { id } = params;
  const t = useTranslations();
  const locale = t("locale");
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [isEditTeacher, setIsEditTeacher] = useState(false);
  const [teacherSearch, setTeacherSearch] = useState("");
  const [debouncedTeacherSearch, setDebouncedTeacherSearch] = useState("");
  const [selectedTeacherId, setSelectedTeacherId] = useState("");
  const [updatingTeacher, setUpdatingTeacher] = useState(false);

  const {
    currentData,
    loading,
    pagination,
    getCurrentData,
    updateBookingTeacher,
  } = useOnlinePackageBookingsHook();

  const {
    data: teachers,
    loading: loadingTeachers,
    getData: getTeachers,
  } = useOnlineTeachersHook();

  useEffect(() => {
    getCurrentData(id);
  }, [id]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedTeacherSearch(teacherSearch);
    }, 500);
    return () => clearTimeout(timer);
  }, [teacherSearch]);

  useEffect(() => {
    if (isEditTeacher) {
      getTeachers(locale, debouncedTeacherSearch, 1);
    }
  }, [debouncedTeacherSearch, isEditTeacher]);

  const handleSaveTeacher = async () => {
    if (!selectedTeacherId) return;
    setUpdatingTeacher(true);
    try {
      await updateBookingTeacher(id, selectedTeacherId);
      setIsEditTeacher(false);
      getCurrentData(id);
    } catch (error) {
      console.error(error);
    } finally {
      setUpdatingTeacher(false);
    }
  };

  const columns = [
    {
      key: "day_date",
      label: t("OnlinePackageBookings.view.dayDate"),
    },
    { key: "from_time", label: t("OnlinePackageBookings.view.fromTime") },
    { key: "to_time", label: t("OnlinePackageBookings.view.toTime") },
    { key: "url", label: t("OnlinePackageBookings.view.url") },
    { key: "action", label: t("OnlinePackageBookings.view.action") },
  ];

  const handleMeetingClick = (meetingUrl) => {
    window.open(meetingUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <section className="py-6">
      {!loading && currentData && (
        <Card className="mb-6">
          <div className="px-6 py-8">
            <h3 className="text-2xl font-medium text-default-800 mb-4">
              {t("OnlinePackageBookings.view.title")}
            </h3>
            <hr className="mb-4" />
            <div className="grid grid-cols-1 gap-4">
              <div className="flex items-center gap-4">
                <span className="font-semibold">
                  {t("OnlinePackageBookings.view.StudentName")}:
                </span>
                <span>{currentData?.users?.[0]?.name || "---"}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-semibold">
                  {t("OnlinePackageBookings.view.PackageName")}:
                </span>
                <span>{currentData?.package_name || "---"}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-semibold">
                  {t("OnlinePackageBookings.view.courseName")}:
                </span>
                <span>{currentData?.course_name || "---"}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-semibold">
                  {t("OnlinePackageBookings.view.TeacherName")}:
                </span>
                <span>{currentData?.teacher || "---"}</span>
                {isEditTeacher ? (
                  <div className="flex items-center gap-2">
                    <BackendSearchSelect
                      label="Teacher"
                      placeholder={t("OnlinePackageBookings.view.TeacherName")}
                      options={teachers || []}
                      loading={loadingTeachers}
                      onSearchChange={(val) => {
                        setTeacherSearch(val);
                      }}
                      onValueChange={(val) => setSelectedTeacherId(val)}
                    />
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={handleSaveTeacher}
                        disabled={!selectedTeacherId || updatingTeacher}
                      >
                        {updatingTeacher ? (
                          <Icon
                            icon="line-md:loading-twotone-loop"
                            className="h-4 w-4"
                          />
                        ) : (
                          t("OnlinePackageBookings.form.save")
                        )}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setIsEditTeacher(false);
                          setSelectedTeacherId("");
                        }}
                      >
                        {t("OnlinePackageBookings.view.cancel") || "Cancel"}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button
                    className="ms-10"
                    variant="outline"
                    size="sm"
                    onClick={() => setIsEditTeacher(true)}
                  >
                    {t("OnlinePackageBookings.view.edit")}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </Card>
      )}
      <Card>
        <div className="flex justify-between items-center text-2xl font-medium text-default-800 p-4">
          <h3>{t("OnlinePackageBookings.title")}</h3>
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
              currentData?.items?.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.day_date}
                  </TableCell>
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.from_time}
                  </TableCell>
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.to_time}
                  </TableCell>
                  <TableCell className="font-medium text-card-foreground/80">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleMeetingClick(item.url)}
                      className="flex items-center gap-2"
                    >
                      <ExternalLink className="w-4 h-4" />
                      {t("OnlinePackageBookings.view.url")}
                    </Button>
                  </TableCell>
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

                        <DropdownMenuItem
                          onClick={() =>
                            router.push(
                              `/${t(
                                "locale"
                              )}/show-online-packages-bookings/${id}/edit-schedule/${
                                item.id
                              }`
                            )
                          }
                        >
                          <Icon
                            icon="heroicons:calendar"
                            className="h-4 w-4 mx-2"
                          />
                          {t("OnlinePackageBookings.view.editSchedule")}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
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
