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
import { usePrivateSubjectsHook, STAGE_OPTIONS } from "../hooks/usePrivateSubjectsHook";
import { useDebounce } from "@/hooks/useDebounce";
import CommonPagination from "@/components/CommonPagination";
import DeleteConfirmationDialog from "@/components/delete-confirmation-dialog";
import Can, { useCan } from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function PrivateSubjectsTable() {
  const { canAny } = useCan();
  const { data, loading, getData, deleteData, deletingId, pagination, setData } =
    usePrivateSubjectsHook();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStage, setSelectedStage] = useState(null);
  const [page, setPage] = useState(1);

  // Delete dialog state
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deletedData, setDeletedData] = useState(null);

  const t = useTranslations();
  const locale = useLocale();
  const isAr = locale === "ar";
  const router = useRouter();

  const debouncedSearch = useDebounce(searchQuery, 500);

  const stagesOptions = STAGE_OPTIONS.map((st) => ({
    value: st.value,
    label: isAr ? st.labelAr : st.labelEn,
  }));

  const handleDeleteConfirmed = async () => {
    if (deletedData?.id) {
      await deleteData(deletedData.id);
      setIsDeleteDialogOpen(false);
      setDeletedData(null);
    }
  };

  useEffect(() => {
    if (!selectedStage) {
      if (setData) setData([]);
      return;
    }
    getData(debouncedSearch, page, selectedStage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, page, selectedStage]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, selectedStage]);

  const columns = [
    { key: "name", label: t("PrivateSubjects.table.name") },
    { key: "pricing_type", label: t("PrivateSubjects.table.pricingType") },
    { key: "stage_or_grade", label: t("PrivateSubjects.table.stageOrGrade") },
    { key: "price_one", label: t("PrivateSubjects.table.price_one") },
    { key: "price_one_and_half", label: t("PrivateSubjects.table.price_one_and_half") },
    { key: "price_two", label: t("PrivateSubjects.table.price_two") },
    canAny([
      permissions.privateCourses.update,
      permissions.privateCourses.delete,
    ]) && { key: "action", label: t("PrivateSubjects.table.action") },
  ].filter(Boolean);

  return (
    <>
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div className="text-2xl font-medium text-default-800 py-8">
          {t("PrivateSubjects.title")}
        </div>

        <Can permission={permissions.privateCourses.create}>
          <Button
            onClick={() => router.push(`/${locale}/store-private-class`)}
            color="primary"
          >
            <Icon icon="heroicons:plus" className="w-5 h-5 ltr:mr-2 rtl:ml-2" />
            {t("PrivateSubjects.addSubject")}
          </Button>
        </Can>
      </div>

      {/* Stage Dropdown Filter above card */}
      <div className="mb-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-4">
        <Select
          isClearable
          isSearchable
          name="stage"
          className="react-select"
          placeholder={t("PrivateSubjects.filterStage")}
          classNamePrefix="select"
          options={stagesOptions}
          onChange={(selectedOption) => {
            setSelectedStage(selectedOption ? selectedOption.value : null);
          }}
          value={stagesOptions.find((option) => option.value === selectedStage) || null}
        />
      </div>

      <Card>
        {/* Search Input */}
        <div className="p-4">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("PrivateSubjects.searchPlaceholder")}
            className="w-full p-2 border rounded outline-none"
          />
        </div>

        {/* Table */}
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
            ) : !selectedStage ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="text-center">
                  <div className="flex flex-col justify-center items-center h-[277px] text-muted-foreground gap-2">
                    <Icon icon="heroicons:academic-cap" className="w-8 h-8 opacity-40" />
                    <span>
                      {isAr
                        ? "يرجى اختيار المرحلة الدراسية من القائمة أعلاه لعرض المواد"
                        : "Please select an educational stage from above to view subjects"}
                    </span>
                  </div>
                </TableCell>
              </TableRow>
            ) : !data || data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="text-center">
                  <div className="flex justify-center items-center h-[277px] text-muted-foreground">
                    {t("PrivateSubjects.noData")}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              data.map((item) => {
                const isStagePricing = item.pricing_type === "stage" || (!item.grade_id && item.stage_id);
                return (
                  <TableRow key={item.id}>
                    {/* Subject Name */}
                    <TableCell className="font-medium text-card-foreground/80">
                      {item.name_ar || item.name}
                      {item.name_en && (
                        <span className="block text-xs text-muted-foreground">
                          {item.name_en}
                        </span>
                      )}
                    </TableCell>

                    {/* Pricing Type Badge */}
                    <TableCell className="font-medium text-card-foreground/80">
                      {isStagePricing ? (
                        <Badge color="info" variant="soft">
                          {t("PrivateSubjects.pricingTypeStage")}
                        </Badge>
                      ) : (
                        <Badge color="secondary" variant="soft">
                          {t("PrivateSubjects.pricingTypeGrade")}
                        </Badge>
                      )}
                    </TableCell>

                    {/* Stage or Grade */}
                    <TableCell className="font-medium text-card-foreground/80">
                      {isStagePricing
                        ? item.stage_name || (isAr ? "مرحلة كاملة" : "Full Stage")
                        : item.grade_name || (isAr ? "صف محدد" : "Specific Grade")}
                    </TableCell>

                    {/* Price 1 Hour */}
                    <TableCell className="font-medium text-card-foreground/80">
                      {item.price_one} {t("PrivateClasses.currency")}
                    </TableCell>

                    {/* Price 1.5 Hour */}
                    <TableCell className="font-medium text-card-foreground/80">
                      {item.price_one_and_half} {t("PrivateClasses.currency")}
                    </TableCell>

                    {/* Price 2 Hours */}
                    <TableCell className="font-medium text-card-foreground/80">
                      {item.price_two} {t("PrivateClasses.currency")}
                    </TableCell>

                    {/* Actions */}
                    <Can
                      any={[
                        permissions.privateCourses.update,
                        permissions.privateCourses.delete,
                      ]}
                    >
                      <TableCell className="ltr:pr-5 rtl:pl-5">
                        {deletingId === item.id ? (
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
                                {t("PrivateSubjects.table.actionCenter.title")}
                              </DropdownMenuLabel>
                              <DropdownMenuSeparator />

                              <Can permission={permissions.privateCourses.update}>
                                <DropdownMenuItem
                                  onClick={() =>
                                    router.push(`/${locale}/edit-private-class/${item.id}`)
                                  }
                                >
                                  <Icon
                                    icon="heroicons:pencil"
                                    className="h-4 w-4 mx-2"
                                  />
                                  {t("PrivateSubjects.table.actionCenter.edit")}
                                </DropdownMenuItem>
                              </Can>

                              <Can permission={permissions.privateCourses.delete}>
                                <DropdownMenuItem
                                  onClick={() => {
                                    setDeletedData(item);
                                    setIsDeleteDialogOpen(true);
                                  }}
                                >
                                  <Icon icon="heroicons:trash" className="h-4 w-4 mx-2" />
                                  {t("PrivateSubjects.table.actionCenter.delete")}
                                </DropdownMenuItem>
                              </Can>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </TableCell>
                    </Can>
                  </TableRow>
                );
              })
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
          setDeletedData(null);
        }}
        onConfirm={handleDeleteConfirmed}
        title={t("PrivateSubjects.DeleteConfirmationDialog.title")}
        description={t("PrivateSubjects.DeleteConfirmationDialog.description", {
          name: deletedData?.name_ar || deletedData?.name || "",
        })}
        cancelText={t("PrivateSubjects.DeleteConfirmationDialog.cancelButtonText")}
        confirmText={t("PrivateSubjects.DeleteConfirmationDialog.confirmButtonText")}
        loadingText={t("PrivateSubjects.DeleteConfirmationDialog.loadingText")}
        dir={isAr ? "rtl" : "ltr"}
      />

      <ToastContainer />
    </>
  );
}
