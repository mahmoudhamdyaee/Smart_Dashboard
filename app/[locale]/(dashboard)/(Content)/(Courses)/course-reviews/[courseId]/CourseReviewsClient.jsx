"use client";
import React, { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import Select from "react-select";
import { Icon } from "@iconify/react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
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
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CircularProgress } from "@/components/ui/progress";
import DeleteConfirmationDialog from "@/components/delete-confirmation-dialog";
import Can, { useCan } from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";
import { useCourseReviewsHook } from "../../hooks/useCourseReviewsHook";
import CourseReviewModal from "./CourseReviewModal";

export default function CourseReviewsClient({ locale }) {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const t = useTranslations();
  const { can } = useCan();

  const courseId = params.courseId;
  const courseName = searchParams.get("course") || "";

  const {
    reviews,
    teachersOptions,
    loading,
    submitting,
    getCourseTeachers,
    getReviews,
    storeReview,
    updateReview,
    deleteReview,
  } = useCourseReviewsHook();

  const [selectedTeacherId, setSelectedTeacherId] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingReview, setEditingReview] = useState(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deletedReview, setDeletedReview] = useState(null);

  useEffect(() => {
    if (courseId) {
      getCourseTeachers(courseId);
    }
  }, [courseId]);

  useEffect(() => {
    if (courseId) {
      getReviews(courseId, selectedTeacherId);
    }
  }, [courseId, selectedTeacherId]);

  const handleOpenAdd = () => {
    setEditingReview(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (review) => {
    setEditingReview(review);
    setModalOpen(true);
  };

  const handleModalSubmit = async (values) => {
    let ok = false;
    if (editingReview) {
      ok = await updateReview(courseId, editingReview.id, values);
    } else {
      ok = await storeReview(courseId, values);
    }
    if (ok) {
      setModalOpen(false);
      setEditingReview(null);
    }
  };

  const handleDeleteConfirmed = async () => {
    if (!deletedReview) return;
    await deleteReview(courseId, deletedReview.id);
    setIsDeleteDialogOpen(false);
    setDeletedReview(null);
  };

  const canManage = can(permissions.courses.update);

  return (
    <section className="py-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-8">
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => router.back()}
          >
            <Icon
              icon={
                locale === "ar"
                  ? "heroicons:arrow-right"
                  : "heroicons:arrow-left"
              }
              className="h-5 w-5"
            />
          </Button>
          <div>
            <div className="text-2xl font-medium text-default-800">
              {t("Courses.reviews.pageTitle")}
              {courseName ? ` - ${courseName}` : ""}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {teachersOptions.length > 0 && (
            <div className="w-56">
              <Select
                isClearable
                options={teachersOptions}
                className="react-select"
                classNamePrefix="select"
                placeholder={t("Courses.reviews.filterByTeacher")}
                value={
                  teachersOptions.find(
                    (opt) => opt.value === selectedTeacherId,
                  ) || null
                }
                onChange={(option) =>
                  setSelectedTeacherId(option ? option.value : "")
                }
              />
            </div>
          )}

          <Can permission={permissions.courses.update}>
            <Button onClick={handleOpenAdd} className="flex items-center gap-2">
              <Icon icon="heroicons:plus" className="h-5 w-5" />
              {t("Courses.reviews.addReview")}
            </Button>
          </Can>
        </div>
      </div>

      {/* Table */}
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("Courses.reviews.table.title")}</TableHead>
              <TableHead>{t("Courses.reviews.table.teacher")}</TableHead>
              <TableHead>{t("Courses.reviews.table.access")}</TableHead>
              <TableHead>{t("Courses.reviews.table.preview")}</TableHead>
              {canManage && (
                <TableHead>{t("Courses.reviews.table.action")}</TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={canManage ? 5 : 4} className="text-center">
                  <div className="flex justify-center items-center h-[240px]">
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
            ) : reviews.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={canManage ? 5 : 4}
                  className="text-center py-12 text-muted-foreground"
                >
                  {t("Courses.reviews.table.noReviews")}
                </TableCell>
              </TableRow>
            ) : (
              reviews.map((review) => (
                <TableRow key={review.id}>
                  <TableCell className="font-medium text-card-foreground/80">
                    {review.title}
                  </TableCell>
                  <TableCell className="text-card-foreground/80">
                    {review.teacher_name || t("Courses.reviews.generalCourse")}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="soft"
                      color={review.is_free ? "success" : "secondary"}
                      className="text-xs whitespace-nowrap"
                    >
                      {review.is_free
                        ? t("Courses.reviews.access.free")
                        : t("Courses.reviews.access.paid")}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {review.view_url ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          window.open(
                            review.view_url,
                            "_blank",
                            "noopener,noreferrer",
                          )
                        }
                        className="inline-flex items-center gap-1.5"
                      >
                        <Icon
                          icon="heroicons:arrow-top-right-on-square"
                          className="h-4 w-4"
                        />
                        {t("Courses.reviews.previewBtn")}
                      </Button>
                    ) : (
                      "-"
                    )}
                  </TableCell>
                  {canManage && (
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
                            {t("Courses.ActionCenter.title")}
                          </DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => handleOpenEdit(review)}
                            className="cursor-pointer"
                          >
                            <Icon
                              icon="heroicons:pencil"
                              className="h-4 w-4 mx-2"
                            />
                            {t("Courses.ActionCenter.edit")}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setDeletedReview(review);
                              setIsDeleteDialogOpen(true);
                            }}
                            className="text-red-600 focus:text-red-600 cursor-pointer"
                          >
                            <Icon
                              icon="heroicons:trash"
                              className="h-4 w-4 mx-2"
                            />
                            {t("Courses.ActionCenter.delete")}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      <CourseReviewModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingReview(null);
        }}
        onSubmit={handleModalSubmit}
        initialData={editingReview}
        teachersOptions={teachersOptions}
        submitting={submitting}
        dir={locale === "ar" ? "rtl" : "ltr"}
      />

      <DeleteConfirmationDialog
        open={isDeleteDialogOpen}
        onClose={() => {
          setIsDeleteDialogOpen(false);
          setDeletedReview(null);
        }}
        onConfirm={handleDeleteConfirmed}
        title={t("Courses.reviews.deleteDialog.title")}
        description={t("Courses.reviews.deleteDialog.description")}
        cancelText={t("Courses.reviews.deleteDialog.cancelButtonText")}
        actionText={t("Courses.reviews.deleteDialog.confirmButtonText")}
        loadingText={t("Courses.reviews.deleteDialog.loadingText")}
        defaultToast={false}
        dir={locale === "ar" ? "rtl" : "ltr"}
      />

      <ToastContainer />
    </section>
  );
}
