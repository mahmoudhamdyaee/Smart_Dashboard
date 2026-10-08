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
import { CircularProgress } from "@/components/ui/progress";
import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useExamBanksHook } from "../hooks/useExamBanksHook";
import { Label } from "@/components/ui/label";
import { Controller, useForm } from "react-hook-form";
import Select from "react-select";
import DeleteConfirmationDialog from "@/components/delete-confirmation-dialog";
import Can, { useCan } from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function ExamsTable() {
  const { canAny } = useCan();
  const {
    data,
    deleteData,
    loading,
    deletingId,
    gradesOptions,
    loadingGrades,
    filteredData,
    fetchExamsByGrade,
    deleteAllPreviousExams,
  } = useExamBanksHook();
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deletedData, setDeletedData] = useState(null);

  const handleDeleteConfirmed = async (id) => {
    await deleteData(id);
    setIsDeleteDialogOpen(false);
    setDeletedData(null);
  };

  const {
    formState: { errors },
    control,
    reset,
  } = useForm();

  const handleGradeChange = (selectedGrade) => {
    if (selectedGrade?.value) {
      fetchExamsByGrade(selectedGrade.value);
    }
  };

  const columns = [
    // {
    //   key: "Image",
    //   label: t("ExamBanks.table.image"),
    // },
    // {
    //   key: "TitleAr",
    //   label: t("ExamBanks.table.title_ar"),
    // },
    {
      key: "Course",
      label: t("ExamBanks.table.course"),
    },
    {
      key: "Grade",
      label: t("ExamBanks.table.grade"),
    },
    {
      key: "ExamLink",
      label: t("ExamBanks.table.solved"),
    },
    {
      key: "ExamLink",
      label: t("ExamBanks.table.unsolved"),
    },
    canAny([
      permissions.examBanks.update,
      permissions.examBanks.delete,
    ]) && {
      key: "Action",
      label: t("ExamBanks.table.action"),
    },
  ].filter(Boolean);

  return (
    <div>
      <div className="flex items-end justify-between mb-5 gap-x-[50px]">
        <div className="flex flex-col gap-2 w-[70%]">
          <Label
            htmlFor="grade_id"
            className={`${
              errors["grade_id"]?.type === "required" && "text-red-600"
            }`}
          >
            {t("Students.EditStudents.gradesSelectKey")}{" "}
            {errors["grade_id"]?.type === "required" && "*"}
          </Label>
          <Controller
            rules={{ required: true }}
            control={control}
            name="grade_id"
            render={({ field: { onChange, value, ref } }) => (
              <Select
                inputRef={ref}
                isClearable={false}
                isSearchable={false}
                name="grade_id"
                options={gradesOptions?.slice(5)}
                className="react-select"
                classNamePrefix="select"
                onChange={(val) => {
                  onChange(val);
                  handleGradeChange(val);
                  reset((prevValues) => ({
                    ...prevValues,
                    course_id: null,
                  }));
                }}
                value={value}
                isDisabled={loadingGrades}
              />
            )}
          />
          {errors["grade_id"]?.type === "required" && (
            <Label htmlFor="grade_id" className="text-red-600 mt-2">
              {t("Students.EditStudents.formErrors.gradesRequired")}
            </Label>
          )}
        </div>

        <Can permission={permissions.examBanks.delete}>
          <div className="flex justify-end w-[30%]">
            {" "}
            {/* MATCHED width */}
            <Button
              color="destructive"
              className="font-semibold w-full"
              onClick={deleteAllPreviousExams}
            >
              {t("card.delete")}
            </Button>
          </div>
        </Can>
      </div>
      <Card>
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
              (filteredData ?? data)?.map((item) => (
                <TableRow key={item.id}>
                  {/* <TableCell className="font-medium text-card-foreground/80">
                  <Avatar>
                    <AvatarImage src={item.image} alt={item.title_ar} />
                    <AvatarFallback>{item.title_ar?.charAt(0)}</AvatarFallback>
                  </Avatar>
                </TableCell> */}
                  {/* <TableCell className="font-medium text-card-foreground/80">
                  {item.title_ar}
                </TableCell> */}
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.course}
                  </TableCell>
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.grade}
                  </TableCell>
                  <TableCell className="font-medium text-card-foreground/80">
                    {item.solved ? (
                      <a
                        href={item.solved}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline"
                      >
                        {t("ExamBanks.table.solved")}
                      </a>
                    ) : (
                      "-"
                    )}
                  </TableCell>

                  <TableCell className="font-medium text-card-foreground/80">
                    {item.unsolved ? (
                      <a
                        href={item.unsolved}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline"
                      >
                        {t("ExamBanks.table.unsolved")}
                      </a>
                    ) : (
                      "-"
                    )}
                  </TableCell>

                  <Can
                    any={[
                      permissions.examBanks.update,
                      permissions.examBanks.delete,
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
                              {t("ExamBanks.table.ActionCenter.title")}
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <Can permission={permissions.examBanks.update}>
                              <DropdownMenuItem
                                onClick={() =>
                                  router.push(`edit-exambank/${item.id}`)
                                }
                              >
                                <Icon
                                  icon="heroicons:pencil"
                                  className="h-4 w-4 mx-2"
                                />
                                {t("ExamBanks.table.ActionCenter.edit")}
                              </DropdownMenuItem>
                            </Can>
                            <Can permission={permissions.examBanks.delete}>
                              <DropdownMenuItem onClick={() => {
                                setDeletedData(item);
                                setIsDeleteDialogOpen(true);
                              }}>
                                <Icon
                                  icon="heroicons:trash"
                                  className="h-4 w-4 mx-2"
                                />
                                {t("ExamBanks.table.ActionCenter.delete")}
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
        onConfirm={() => handleDeleteConfirmed(deletedData?.id)}
        title={t("ExamBanks.DeleteConfirmationDialog.title")}
        description={t("ExamBanks.DeleteConfirmationDialog.description", { name: deletedData?.course })}
        cancelText={t("ExamBanks.DeleteConfirmationDialog.cancelButtonText")}
        actionText={t("ExamBanks.DeleteConfirmationDialog.confirmButtonText")}
        loadingText={t("ExamBanks.DeleteConfirmationDialog.loadingText")}
        defaultToast={false}
        dir={locale === "ar" ? "rtl" : "ltr"}
      />
    </div>
  );
}
