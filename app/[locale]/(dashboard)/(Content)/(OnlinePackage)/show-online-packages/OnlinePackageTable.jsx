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
import { useTranslations, useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useOnlinePackageHook } from "../hooks/useOnlinePackage";
import CommonPagination from "@/components/CommonPagination";
import { useEffect, useState } from "react";
import Select from "react-select";
import { useDebounce } from "@/hooks/useDebounce";
import { useSearchParams } from "next/navigation";
import DeleteGradePackagesModal from "./DeleteGradePackagesModal";
import DuplicateGradePackagesModal from "./DuplicateGradePackagesModal";
import DeleteCoursePackagesModal from "./DeleteCoursePackagesModal";
import DuplicateCoursePackagesModal from "./DuplicateCoursePackagesModal";
import DeleteConfirmationDialog from "@/components/delete-confirmation-dialog";
import Can, { useCan } from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function OnlinePackageTable({
  searchParams: currentSearchParams,
}) {
  const { canAny } = useCan();
  const {
    data,
    loading,
    deleteData,
    deletingId,
    pagination,
    getData,
    allGradeOptions,
    coursesOptions,
    loadingGrades,
    loadingCourses,
    fetchCoursesByGrades,
    fetchGrades,
    duplicatePackage,
    deletePackagesInGrade,
    duplicatePackagesToGrade,
    isPending,
    deletePackageCourse,
    duplicatePackagesCourse,
  } = useOnlinePackageHook();
  const t = useTranslations();
  const router = useRouter();
  const {
    page: searchPage,
    searchQuery: searchSearchQuery,
    typeValue: searchTypeValue,
    selectedGrade: searchSelectedGrade,
    selectedCourse: searchSelectedCourse,
    weekDayValue: searchWeekDayValue,
  } = currentSearchParams;
  const searchParams = useSearchParams();

  const [page, setPage] = useState(Number(searchPage) || 1);
  const [searchQuery, setSearchQuery] = useState(searchSearchQuery || "");
  const [typeValue, setTypeValue] = useState(
    searchTypeValue != null ? searchTypeValue : null,
  );
  const [selectedGrade, setSelectedGrade] = useState(
    Number(searchSelectedGrade) || null,
  );
  const [selectedCourse, setSelectedCourse] = useState(
    Number(searchSelectedCourse) || null,
  );
  const [weekDayValue, setWeekDayValue] = useState(
    searchWeekDayValue != null ? searchWeekDayValue : null,
  );
  const [duplicateId, setDuplicateId] = useState(null);
  const [duplicateCount, setDuplicateCount] = useState(1);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deletedData, setDeletedData] = useState(null);
  const locale = useLocale();

  const handleDeleteConfirmed = async (id) => {
    await deleteData(id);
    setIsDeleteDialogOpen(false);
    setDeletedData(null);
  };

  const [showDuplicateGradeModal, setShowDuplicateGradeModal] = useState(false);
  const [showDeleteGradeModal, setShowDeleteGradeModal] = useState(false);
  const [showDuplicateCourseModal, setShowDuplicateCourseModal] =
    useState(false);
  const [showDeleteCourseModal, setShowDeleteCourseModal] = useState(false);

  const debouncedSearch = useDebounce(searchQuery, 500);

  const changeSearchParams = (updates) => {
    const params = new URLSearchParams(searchParams.toString());

    Object.entries(updates).forEach(([key, value]) => {
      if (value == null || value === "") {
        params.delete(key);
      } else {
        params.set(key, String(value));
      }
    });
    if (!updates.page) {
      params.delete("page");
      setPage(1);
    }

    router.replace(`?${params.toString()}`);
  };

  useEffect(() => {
    fetchGrades();
    if (selectedGrade) {
      fetchCoursesByGrades(selectedGrade);
    }
  }, []);

  useEffect(() => {
    getData(
      debouncedSearch,
      page,
      typeValue,
      selectedGrade,
      selectedCourse,
      weekDayValue,
    );
  }, [
    debouncedSearch,
    page,
    typeValue,
    selectedGrade,
    selectedCourse,
    weekDayValue,
  ]);

  const columns = [
    { key: "name", label: t("OnlinePackage.table.packageName") },
    { key: "type", label: t("OnlinePackage.table.type") },
    { key: "price", label: t("OnlinePackage.table.price") },
    {
      key: "price_after_discount",
      label: t("OnlinePackage.table.priceAfterDiscount"),
    },
    { key: "week_day", label: t("OnlinePackage.table.weekDay") },
    { key: "from_time", label: t("OnlinePackage.table.fromTime") },
    { key: "to_time", label: t("OnlinePackage.table.toTime") },
    { key: "course_name", label: t("OnlinePackage.table.courseName") },
    { key: "grade_name", label: t("OnlinePackage.table.gradeName") },
    {
      key: "number_of_sessions",
      label: t("OnlinePackage.table.numberOfSessions"),
    },
    { key: "remaining_users", label: t("OnlinePackage.table.remainingUsers") },
    { key: "limited_users", label: t("OnlinePackage.table.limitedUsers") },
    canAny([
      permissions.onlinePackages.duplicate,
      permissions.onlinePackages.update,
      permissions.onlinePackages.delete,
    ]) && { key: "action", label: t("OnlinePackage.table.action") },
  ].filter(Boolean);

  const typeOptions = [
    { value: "single", label: t("Packages.options.single") },
    { value: "multiple", label: t("Packages.options.multiple") },
  ];

  const weekDayOptions = [
    { value: "Saturday", label: t("Packages.options.saturday") },
    { value: "Sunday", label: t("Packages.options.sunday") },
    { value: "Monday", label: t("Packages.options.monday") },
    { value: "Tuesday", label: t("Packages.options.tuesday") },
    { value: "Wednesday", label: t("Packages.options.wednesday") },
    { value: "Thursday", label: t("Packages.options.thursday") },
    { value: "Friday", label: t("Packages.options.friday") },
  ];

  return (
    <>
      <div className="flex gap-3 -mt-3 mb-4">
        <Can permission={permissions.onlinePackages.duplicate}>
          <Button
            onClick={() => {
              setShowDuplicateGradeModal(true);
            }}
          >
            {t("OnlinePackage.table.ActionCenter.duplicateGrade")}
          </Button>
        </Can>
        <Can permission={permissions.onlinePackages.delete}>
          <Button
            variant="destructive"
            onClick={() => {
              setShowDeleteGradeModal(true);
            }}
          >
            {t("OnlinePackage.table.ActionCenter.deleteGrade")}
          </Button>
        </Can>
        <Can permission={permissions.onlinePackages.duplicate}>
          <Button
            onClick={() => {
              setShowDuplicateCourseModal(true);
            }}
          >
            {t("OnlinePackage.table.ActionCenter.duplicateCourse")}
          </Button>
        </Can>
        <Can permission={permissions.onlinePackages.delete}>
          <Button
            variant="destructive"
            onClick={() => {
              setShowDeleteCourseModal(true);
            }}
          >
            {t("OnlinePackage.table.ActionCenter.deleteCourse")}
          </Button>
        </Can>
      </div>

      <div className="mb-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-10 gap-y-4">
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
            changeSearchParams({
              selectedGrade: selectedOption?.value,
              selectedCourse: null,
            });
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
            changeSearchParams({
              selectedCourse: selectedOption?.value,
            });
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
            changeSearchParams({
              typeValue: selectedOption?.value,
            });
          }}
          value={
            typeOptions.find((option) => option.value === typeValue) || null
          }
        />
        <Select
          isClearable
          isSearchable={false}
          name="week_day"
          className="react-select"
          classNamePrefix="select"
          placeholder={t("OnlinePackage.weekDay")}
          options={weekDayOptions}
          onChange={(selectedOption) => {
            setWeekDayValue(selectedOption ? selectedOption.value : null);
            changeSearchParams({
              weekDayValue: selectedOption?.value,
            });
          }}
          value={
            weekDayOptions.find((option) => option.value === weekDayValue) ||
            null
          }
        />
      </div>
      <Card>
        <div className="p-4 flex justify-between items-center gap-4">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              changeSearchParams({
                searchQuery: e.target.value,
              });
            }}
            placeholder={t("OnlinePackage.searchPlaceholder")}
            className="flex-1 p-2 border rounded outline-none"
          />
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
            ) : data?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="text-center">
                  <div className="flex justify-center items-center h-[277px]">
                    <span>{t("OnlinePackage.noData")}</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              data?.map((item) => (
                <TableRow
                  className={!item.is_active ? "bg-muted/40 opacity-60" : ""}
                  key={item.id}
                >
                  <TableCell className="font-medium relative text-card-foreground/80">
                    <div
                      className={`w-1.5 h-1.5 rounded-full absolute top-1/2 start-1 -translate-y-1/2 ${
                        item.is_active === 1 ? "bg-green-500" : "bg-red-500"
                      }`}
                    ></div>
                    {item.description}
                  </TableCell>
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.type}
                  </TableCell>
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.price}
                  </TableCell>
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.price_after_discount}
                  </TableCell>
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.week_day}
                  </TableCell>
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.from_time}
                  </TableCell>
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.to_time}
                  </TableCell>
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.course_name}
                  </TableCell>
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.grade_name}
                  </TableCell>
                  <TableCell className="font-medium text-card-foreground/80 text-center">
                    {item.number_of_sessions}
                  </TableCell>
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.type === "multiple" ? item.remaining_users : "-"}
                  </TableCell>
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.type === "multiple" ? item.limited_users : "1"}
                  </TableCell>

                  <Can
                    any={[
                      permissions.onlinePackages.duplicate,
                      permissions.onlinePackages.update,
                      permissions.onlinePackages.delete,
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
                              {t("OnlinePackage.table.ActionCenter.title")}
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />

                            <Can permission={permissions.onlinePackages.duplicate}>
                              <DropdownMenuItem
                                onClick={() => {
                                  setDuplicateId(item.id);
                                  setDuplicateCount(1);
                                }}
                              >
                                <Icon
                                  icon="heroicons:document-duplicate"
                                  className="h-4 w-4 mx-2"
                                />
                                {t("OnlinePackage.table.ActionCenter.duplicate")}
                              </DropdownMenuItem>
                            </Can>
                            <Can permission={permissions.onlinePackages.update}>
                              <DropdownMenuItem
                                onClick={() =>
                                  router.push(
                                    `edit-online-package/${item.id}?${new URLSearchParams(
                                      {
                                        page,
                                        searchQuery,
                                        typeValue,
                                        selectedGrade,
                                        selectedCourse,
                                        weekDayValue,
                                      },
                                    ).toString()}`,
                                  )
                                }
                              >
                                <Icon
                                  icon="heroicons:pencil"
                                  className="h-4 w-4 mx-2"
                                />
                                {t("OnlinePackage.table.ActionCenter.edit")}
                              </DropdownMenuItem>
                            </Can>

                            <Can permission={permissions.onlinePackages.delete}>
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
                                {t("OnlinePackage.table.ActionCenter.delete")}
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
        <div className="pagination my-4">
          <CommonPagination
            pagination={pagination}
            page={page}
            setPage={(value) => {
              setPage(value);
              changeSearchParams({
                page: value,
              });
            }}
          />
        </div>
        {duplicateId && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <Card className="p-6 w-[350px]">
              <h3 className="text-lg font-semibold mb-4">
                {t("OnlinePackage.popup.title")}
              </h3>
              <label className="block mb-2">
                {t("OnlinePackage.popup.count")}
              </label>
              <input
                type="number"
                min={1}
                value={duplicateCount}
                onChange={(e) => setDuplicateCount(Number(e.target.value))}
                className="w-full border rounded p-2 mb-4 outline-none"
              />

              <div className="flex justify-end gap-2">
                <Button
                  variant="secondary"
                  onClick={() => setDuplicateId(null)}
                >
                  {t("OnlinePackage.popup.cancel")}
                </Button>

                <Button
                  onClick={async () => {
                    const success = await duplicatePackage(
                      duplicateId,
                      duplicateCount,
                    );
                    if (success) {
                      getData(
                        debouncedSearch,
                        page,
                        typeValue,
                        selectedGrade,
                        selectedCourse,
                      );
                    }
                    setDuplicateId(null);
                  }}
                >
                  {t("OnlinePackage.popup.confirm")}
                </Button>
              </div>
            </Card>
          </div>
        )}
        <DeleteGradePackagesModal
          isOpen={showDeleteGradeModal}
          onClose={() => setShowDeleteGradeModal(false)}
          onConfirm={async (gradeId) => {
            const success = await deletePackagesInGrade(gradeId);
            if (success) {
              getData(
                debouncedSearch,
                page,
                typeValue,
                selectedGrade,
                selectedCourse,
                weekDayValue,
              );
            }
            return success;
          }}
          gradeOptions={allGradeOptions}
          isPending={isPending}
        />

        <DuplicateGradePackagesModal
          isOpen={showDuplicateGradeModal}
          onClose={() => setShowDuplicateGradeModal(false)}
          onConfirm={async (fromGradeId, toGradeId) => {
            const success = await duplicatePackagesToGrade(
              fromGradeId,
              toGradeId,
            );
            if (success) {
              getData(
                debouncedSearch,
                page,
                typeValue,
                selectedGrade,
                selectedCourse,
                weekDayValue,
              );
            }
            return success;
          }}
          gradeOptions={allGradeOptions}
          isPending={isPending}
        />

        <DeleteCoursePackagesModal
          isOpen={showDeleteCourseModal}
          onClose={() => setShowDeleteCourseModal(false)}
          onConfirm={async (courseId, gradeId) => {
            const success = await deletePackageCourse(courseId, gradeId);
            if (success) {
              getData(
                debouncedSearch,
                page,
                typeValue,
                selectedGrade,
                selectedCourse,
                weekDayValue,
              );
            }
            return success;
          }}
          gradeOptions={allGradeOptions}
          isPending={isPending}
        />

        <DuplicateCoursePackagesModal
          isOpen={showDuplicateCourseModal}
          onClose={() => setShowDuplicateCourseModal(false)}
          onConfirm={async (fromCourse, toCourse, gradeId) => {
            const success = await duplicatePackagesCourse(
              fromCourse,
              toCourse,
              gradeId,
            );
            if (success) {
              getData(
                debouncedSearch,
                page,
                typeValue,
                selectedGrade,
                selectedCourse,
                weekDayValue,
              );
            }
            return success;
          }}
          gradeOptions={allGradeOptions}
          isPending={isPending}
        />

        <DeleteConfirmationDialog
          open={isDeleteDialogOpen}
          onClose={() => {
            setIsDeleteDialogOpen(false);
            setDeletedData(null);
          }}
          onConfirm={() => handleDeleteConfirmed(deletedData?.id)}
          title={t("OnlinePackage.DeleteConfirmationDialog.title")}
          description={t("OnlinePackage.DeleteConfirmationDialog.description", { name: deletedData?.description })}
          cancelText={t("OnlinePackage.DeleteConfirmationDialog.cancelButtonText")}
          actionText={t("OnlinePackage.DeleteConfirmationDialog.confirmButtonText")}
          loadingText={t("OnlinePackage.DeleteConfirmationDialog.loadingText")}
          defaultToast={false}
          dir={locale === "ar" ? "rtl" : "ltr"}
        />

        <ToastContainer />
      </Card>
    </>
  );
}
