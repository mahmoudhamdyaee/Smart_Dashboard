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
import { useState, useEffect, useRef } from "react";
import Select from "react-select";

import DeleteConfirmationDialog from "@/components/delete-confirmation-dialog";
import Can, { useCan } from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function TeachersTable({ superTeacherHook }) {
  const { canAny } = useCan();
  const {
    data,
    deleteData,
    restoreData,
    loading,
    deletingId,
    getData,
    page,
    setPage,
    loginAsTeacher,
    gradesOptions,
    coursesOptions,
    loadingGrades,
    loadingCourses,
    fetchGrades,
    fetchUniqueCourses,
    fetchCoursesByGrade,
    // clearAllOnlineBalances,
    // clearSingleTeacherBalance,
  } = superTeacherHook;
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedGrade, setSelectedGrade] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deletedData, setDeletedData] = useState(null);
  const [showDeleted, setShowDeleted] = useState(false);
  const gradeRequestRef = useRef(0);

  // const [isClearAllOpen, setIsClearAllOpen] = useState(false);
  // const [isClearSingleOpen, setIsClearSingleOpen] = useState(false);
  // const [clearSingleData, setClearSingleData] = useState(null);

  const t = useTranslations();
  const locale = t("locale");
  const columns = [
    { key: "Index", label: "#" },
    { key: "Image", label: t("Teachers.table.image") },
    { key: "Name", label: t("Teachers.table.name") },
    { key: "phone", label: t("Teachers.table.phone") },
    { key: "Courses", label: t("Teachers.table.courses") },
    { key: "Password", label: t("Teachers.table.password") },
    canAny([
      permissions.teachersOnline.update,
      permissions.teachersOnline.delete,
      permissions.teachersOnline.impersonate,
    ]) && { key: "Action", label: t("Teachers.table.action") },
  ].filter(Boolean);

  const handleDeleteConfirmed = async (id) => {
    await deleteData(id);
    setIsDeleteDialogOpen(false);
    setDeletedData(null);
  };

  const fetchTeachers = (targetPage = page) => {
    const courseId = selectedGrade ? selectedCourse : null;
    const courseNames = !selectedGrade && selectedCourse ? [selectedCourse] : [];
    return getData(
      locale,
      debouncedSearch,
      targetPage,
      15,
      selectedGrade,
      courseId,
      courseNames,
      showDeleted ? "only" : null,
    );
  };

  const handleGradeChange = async (selectedOption) => {
    const val = selectedOption ? selectedOption.value : null;
    const previousCourseOption = coursesOptions?.find(
      (option) => option.value === selectedCourse,
    );
    const previousLabel = previousCourseOption?.label?.trim() || null;
    const requestId = ++gradeRequestRef.current;

    setSelectedGrade(val);
    setSelectedCourse(null);

    const nextOptions = val
      ? await fetchCoursesByGrade?.(val)
      : await fetchUniqueCourses?.();

    if (requestId !== gradeRequestRef.current || !previousLabel) {
      return;
    }

    const matched = nextOptions?.find(
      (option) => option.label?.trim() === previousLabel,
    );
    if (matched) {
      setSelectedCourse(matched.value);
    }
  };

  const handleRestore = async (id) => {
    const ok = await restoreData(id);
    if (ok) {
      fetchTeachers(page);
    }
  };

  // const handleClearSingleConfirmed = async (id) => {
  //   await clearSingleTeacherBalance(id);
  //   setIsClearSingleOpen(false);
  //   setClearSingleData(null);
  // };

  // const handleClearAllConfirmed = async () => {
  //   await clearAllOnlineBalances();
  //   setIsClearAllOpen(false);
  // };

  //  debouncedSearch
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // reset page to 1 on search or filter change
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, selectedGrade, selectedCourse, showDeleted]);

  useEffect(() => {
    if (fetchGrades) {
      fetchGrades();
    }
  }, []);

  useEffect(() => {
    fetchTeachers(page);
  }, [locale, debouncedSearch, page, selectedGrade, selectedCourse, showDeleted]);
  const router = useRouter();
  return (
    <>
      {/* Top Action Bar */}
      {/* <div className="flex justify-end pb-4">
        <Button
          onClick={() => setIsClearAllOpen(true)}
          color="destructive"
          className="flex items-center gap-2"
        >
          {t("onlineTeacher.clearAllBalances")}
        </Button>
      </div> */}

      <Card>
        {/*  Search & Filters */}
        <div className="p-4 grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
          <div>
            <input
              dir="rtl"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("onlineTeacher.searchPlaceholder")}
              className="w-full p-2 border rounded outline-none h-[38px]"
            />
          </div>

          <div>
            <Select
              isClearable
              isSearchable={false}
              name="grade_id"
              className="react-select"
              classNamePrefix="select"
              placeholder={
                t("TeacherAvailabilities.filterGrade") ||
                t("Packages.StoreOnlinePackages.placeholders.selectGrade")
              }
              options={gradesOptions}
              onChange={handleGradeChange}
              value={
                gradesOptions?.find(
                  (option) => option.value === selectedGrade,
                ) || null
              }
              isDisabled={loadingGrades}
            />
          </div>

          <div>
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
                coursesOptions?.find(
                  (option) => option.value === selectedCourse,
                ) || null
              }
              isDisabled={loadingCourses}
              placeholder={
                t("TeacherAvailabilities.filterCourse") ||
                t(
                  "Packages.StoreOnlinePackages.placeholders.selectCoursesPlaceholder",
                )
              }
            />
          </div>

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
              data?.map((item, index) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">
                    {(page - 1) * 10 + index + 1}
                  </TableCell>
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
                  <TableCell className="font-medium">{item.password}</TableCell>
                  <Can
                    any={[
                      permissions.teachersOnline.update,
                      permissions.teachersOnline.delete,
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
                              <Can permission={permissions.teachersOnline.delete}>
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
                            <Can permission={permissions.teachersOnline.update}>
                              <DropdownMenuItem
                                className="cursor-pointer"
                                onClick={() =>
                                  router.push(`edit-online-teacher/${item.id}`)
                                }
                              >
                                <Icon
                                  icon="heroicons:pencil"
                                  className="h-4 w-4 mx-2"
                                />
                                {t("Teachers.table.ActionCenter.edit")}
                              </DropdownMenuItem>
                              {/* <DropdownMenuItem
                            className='cursor-pointer'
                            onClick={() => {
                              setClearSingleData(item);
                              setIsClearSingleOpen(true);
                            }}
                          >
                            <Icon
                              icon='heroicons:arrow-path'
                              className='h-4 w-4 mx-2'
                            />
                            {t('Teachers.table.ActionCenter.clearBalance')}
                          </DropdownMenuItem> */}
                            </Can>
                            <Can permission={permissions.teachersOnline.delete}>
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
        title={t("onlineTeacher.DeleteConfirmationDialog.title")}
        description={t("onlineTeacher.DeleteConfirmationDialog.description", {
          name: deletedData?.name,
        })}
        cancelText={t(
          "onlineTeacher.DeleteConfirmationDialog.cancelButtonText",
        )}
        actionText={t(
          "onlineTeacher.DeleteConfirmationDialog.confirmButtonText",
        )}
        loadingText={t("onlineTeacher.DeleteConfirmationDialog.loadingText")}
        defaultToast={false}
        dir={locale === "ar" ? "rtl" : "ltr"}
      />

      {/* Clear All Online Balances Dialog */}
      {/* <DeleteConfirmationDialog
        open={isClearAllOpen}
        onClose={() => setIsClearAllOpen(false)}
        onConfirm={handleClearAllConfirmed}
        title={t("onlineTeacher.clearAllDialog.title")}
        description={
          t("onlineTeacher.clearAllDialog.description")
        }
        cancelText={t("onlineTeacher.clearAllDialog.cancel")}
        actionText={t("onlineTeacher.clearAllDialog.confirm")}
        loadingText={t("onlineTeacher.clearAllDialog.loading")}
        defaultToast={false}
        dir={locale === "ar" ? "rtl" : "ltr"}
      /> */}

      {/* Clear Single Teacher Balance Dialog */}
      {/* <DeleteConfirmationDialog
        open={isClearSingleOpen}
        onClose={() => {
          setIsClearSingleOpen(false);
          setClearSingleData(null);
        }}
        onConfirm={() => handleClearSingleConfirmed(clearSingleData?.id)}
        title={t("onlineTeacher.clearSingleDialog.title") || "تصفير رصيد المدرس"}
        description={
          t("onlineTeacher.clearSingleDialog.description", { name: clearSingleData?.name }) ||
          `هل أنت متأكد من تصفير رصيد المدرس (${clearSingleData?.name})؟ سيتم حذف الحجوزات والمبيعات والأرباح التابعة له نهائياً.`
        }
        cancelText={t("onlineTeacher.clearSingleDialog.cancel") || "إلغاء"}
        actionText={t("onlineTeacher.clearSingleDialog.confirm") || "تأكيد التصفير"}
        loadingText={t("onlineTeacher.clearSingleDialog.loading") || "جاري تصفير الرصيد..."}
        defaultToast={false}
        dir={locale === "ar" ? "rtl" : "ltr"}
      /> */}
    </>
  );
}
