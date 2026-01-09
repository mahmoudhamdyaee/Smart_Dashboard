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
import { useRouter } from "next/navigation";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useOnlinePackageHook } from "../hooks/useOnlinePackage";
import CommonPagination from "@/components/CommonPagination";
import { useEffect, useState } from "react";
import Select from "react-select";
import { useDebounce } from "@/hooks/useDebounce";

export default function OnlinePackageTable() {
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
  } = useOnlinePackageHook();
  const t = useTranslations();
  const router = useRouter();

  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeValue, setTypeValue] = useState(null);
  const [selectedGrade, setSelectedGrade] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [duplicateId, setDuplicateId] = useState(null);
  const [duplicateCount, setDuplicateCount] = useState(1);

  const debouncedSearch = useDebounce(searchQuery, 500);

  // Reset page to 1 on search
  useEffect(() => {
    if (
      debouncedSearch !== "" ||
      typeValue !== null ||
      selectedGrade !== null ||
      selectedCourse !== null
    ) {
      setPage(1);
    }
  }, [debouncedSearch, typeValue, selectedGrade, selectedCourse]);

  useEffect(() => {
    fetchGrades();
  }, []);

  useEffect(() => {
    getData(debouncedSearch, page, typeValue, selectedGrade, selectedCourse);
  }, [debouncedSearch, page, typeValue, selectedGrade, selectedCourse]);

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
    { key: "action", label: t("OnlinePackage.table.action") },
  ];

  const typeOptions = [
    { value: "single", label: t("Packages.options.single") },
    { value: "multiple", label: t("Packages.options.multiple") },
  ];

  return (
    <>
      <div className="mb-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-4">
        <Select
          isClearable
          isSearchable={false}
          name="grade_id"
          className="react-select"
          placeholder={t(
            "Packages.StoreOnlinePackages.placeholders.selectGrade"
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
            "Packages.StoreOnlinePackages.placeholders.selectCoursesPlaceholder"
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
      </div>
      <Card>
        <div className="p-4 flex justify-between items-center gap-4">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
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
                          <DropdownMenuItem
                            onClick={() =>
                              router.push(`edit-online-package/${item.id}`)
                            }
                          >
                            <Icon
                              icon="heroicons:pencil"
                              className="h-4 w-4 mx-2"
                            />
                            {t("OnlinePackage.table.ActionCenter.edit")}
                          </DropdownMenuItem>

                          <DropdownMenuItem onClick={() => deleteData(item.id)}>
                            <Icon
                              icon="heroicons:trash"
                              className="h-4 w-4 mx-2"
                            />
                            {t("OnlinePackage.table.ActionCenter.delete")}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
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
        {duplicateId && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <Card className="p-6 w-[350px]">
              <h3 className="text-lg font-semibold mb-4">
                {t("OnlinePackage.popup.title")}
              </h3>
<label className="block mb-2">{t("OnlinePackage.popup.count")}</label>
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
                      duplicateCount
                    );
                    if (success) {
                      getData(
                        debouncedSearch,
                        page,
                        typeValue,
                        selectedGrade,
                        selectedCourse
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

        <ToastContainer />
      </Card>
    </>
  );
}
