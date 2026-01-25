"use client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Select from "react-select";
import { useTranslations } from "next-intl";
import { CircularProgress } from "@/components/ui/progress";
import { useState, useEffect } from "react";
import { useOnlinePackageHook } from "../hooks/useOnlinePackage";

export default function DeleteCoursePackagesModal({
  isOpen,
  onClose,
  onConfirm,
  gradeOptions,
  isPending,
}) {
  const t = useTranslations();
  const [selectedGrade, setSelectedGrade] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);

  const {
    coursesOptions,
    fetchCoursesByGrades,
    loadingCourses,
    setCoursesOptions,
  } = useOnlinePackageHook();

  useEffect(() => {
    if (selectedGrade) {
      fetchCoursesByGrades(selectedGrade);
    } else {
      setCoursesOptions([]);
      setSelectedCourse(null);
    }
  }, [selectedGrade]);

  const handleConfirm = async () => {
    if (!selectedGrade || !selectedCourse) {
      return;
    }
    const success = await onConfirm(selectedCourse, selectedGrade);
    if (success) {
      setSelectedGrade(null);
      setSelectedCourse(null);
      onClose();
    }
  };

  const handleCancel = () => {
    setSelectedGrade(null);
    setSelectedCourse(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <Card className="p-6 w-[400px]">
        <h3 className="text-lg font-semibold mb-4">
          {t("OnlinePackage.deleteCourseModal.title")}
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          {t("OnlinePackage.deleteCourseModal.description")}
        </p>

        <div className="mb-4">
          <label className="block mb-2 text-sm font-medium">
            {t("OnlinePackage.deleteCourseModal.selectGrade")}
          </label>
          <Select
            isClearable
            isSearchable={false}
            className="react-select"
            classNamePrefix="select"
            placeholder={t("OnlinePackage.deleteCourseModal.gradePlaceholder")}
            options={gradeOptions}
            onChange={(selectedOption) => {
              setSelectedGrade(selectedOption?.value || null);
              setSelectedCourse(null);
            }}
            value={
              gradeOptions.find((option) => option.value === selectedGrade) ||
              null
            }
            isDisabled={isPending}
          />
        </div>

        <div className="mb-4">
          <label className="block mb-2 text-sm font-medium">
            {t("OnlinePackage.deleteCourseModal.selectCourse")}
          </label>
          <Select
            isClearable
            isSearchable={false}
            className="react-select"
            classNamePrefix="select"
            placeholder={t("OnlinePackage.deleteCourseModal.coursePlaceholder")}
            options={coursesOptions}
            onChange={(selectedOption) => {
              setSelectedCourse(selectedOption?.value || null);
            }}
            value={
              coursesOptions.find(
                (option) => option.value === selectedCourse,
              ) || null
            }
            isDisabled={isPending || !selectedGrade || loadingCourses}
          />
        </div>

        <div className="flex justify-end gap-2">
          <Button
            variant="secondary"
            onClick={handleCancel}
            disabled={isPending}
          >
            {t("OnlinePackage.popup.cancel")}
          </Button>

          <Button
            variant="destructive"
            onClick={handleConfirm}
            disabled={!selectedGrade || !selectedCourse || isPending}
          >
            {isPending ? (
              <div className="flex items-center gap-2">
                <CircularProgress
                  value="50"
                  color="primary"
                  loading
                  size="xs"
                  className="w-4 h-4"
                />
                {t("OnlinePackage.deleteCourseModal.deleting")}
              </div>
            ) : (
              t("OnlinePackage.deleteCourseModal.confirm")
            )}
          </Button>
        </div>
      </Card>
    </div>
  );
}
