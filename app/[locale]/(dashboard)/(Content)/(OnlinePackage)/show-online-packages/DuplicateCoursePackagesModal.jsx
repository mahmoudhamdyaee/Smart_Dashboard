"use client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Select from "react-select";
import { useTranslations } from "next-intl";
import { CircularProgress } from "@/components/ui/progress";
import { useState, useEffect } from "react";
import { useOnlinePackageHook } from "../hooks/useOnlinePackage";

export default function DuplicateCoursePackagesModal({
  isOpen,
  onClose,
  onConfirm,
  gradeOptions,
  isPending,
}) {
  const t = useTranslations();
  const [selectedGrade, setSelectedGrade] = useState(null);
  const [fromCourse, setFromCourse] = useState(null);
  const [toCourse, setToCourse] = useState(null);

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
      setFromCourse(null);
      setToCourse(null);
    }
  }, [selectedGrade]);

  const handleConfirm = async () => {
    if (!selectedGrade || !fromCourse || !toCourse) {
      return;
    }
    const success = await onConfirm(fromCourse, toCourse, selectedGrade);
    if (success) {
      setSelectedGrade(null);
      setFromCourse(null);
      setToCourse(null);
      onClose();
    }
  };

  const handleCancel = () => {
    setSelectedGrade(null);
    setFromCourse(null);
    setToCourse(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <Card className="p-6 w-[450px]">
        <h3 className="text-lg font-semibold mb-4">
          {t("OnlinePackage.duplicateCourseModal.title")}
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          {t("OnlinePackage.duplicateCourseModal.description")}
        </p>

        <div className="mb-4">
          <label className="block mb-2 text-sm font-medium">
            {t("OnlinePackage.duplicateCourseModal.selectGrade")}
          </label>
          <Select
            isClearable
            isSearchable={false}
            className="react-select"
            classNamePrefix="select"
            placeholder={t(
              "OnlinePackage.duplicateCourseModal.gradePlaceholder",
            )}
            options={gradeOptions}
            onChange={(selectedOption) => {
              setSelectedGrade(selectedOption?.value || null);
              setFromCourse(null);
              setToCourse(null);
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
            {t("OnlinePackage.duplicateCourseModal.fromCourse")}
          </label>
          <Select
            isClearable
            isSearchable={false}
            className="react-select"
            classNamePrefix="select"
            placeholder={t(
              "OnlinePackage.duplicateCourseModal.fromCoursePlaceholder",
            )}
            options={coursesOptions}
            onChange={(selectedOption) => {
              setFromCourse(selectedOption?.value || null);
            }}
            value={
              coursesOptions.find((option) => option.value === fromCourse) ||
              null
            }
            isDisabled={isPending || !selectedGrade || loadingCourses}
          />
        </div>

        <div className="mb-4">
          <label className="block mb-2 text-sm font-medium">
            {t("OnlinePackage.duplicateCourseModal.toCourse")}
          </label>
          <Select
            isClearable
            isSearchable={false}
            className="react-select"
            classNamePrefix="select"
            placeholder={t(
              "OnlinePackage.duplicateCourseModal.toCoursePlaceholder",
            )}
            options={coursesOptions}
            onChange={(selectedOption) => {
              setToCourse(selectedOption?.value || null);
            }}
            value={
              coursesOptions.find((option) => option.value === toCourse) || null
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
            onClick={handleConfirm}
            disabled={!selectedGrade || !fromCourse || !toCourse || isPending}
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
                {t("OnlinePackage.duplicateCourseModal.duplicating")}
              </div>
            ) : (
              t("OnlinePackage.duplicateCourseModal.confirm")
            )}
          </Button>
        </div>
      </Card>
    </div>
  );
}
