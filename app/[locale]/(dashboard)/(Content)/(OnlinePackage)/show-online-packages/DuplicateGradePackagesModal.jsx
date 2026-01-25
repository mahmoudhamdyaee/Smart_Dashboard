"use client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Select from "react-select";
import { useTranslations } from "next-intl";
import { CircularProgress } from "@/components/ui/progress";
import { useState } from "react";

export default function DuplicateGradePackagesModal({
  isOpen,
  onClose,
  onConfirm,
  gradeOptions,
  isPending,
}) {
  const t = useTranslations();
  const [fromGrade, setFromGrade] = useState(null);
  const [toGrade, setToGrade] = useState(null);

  const handleConfirm = async () => {
    if (!fromGrade || !toGrade) {
      return;
    }
    const success = await onConfirm(fromGrade, toGrade);
    if (success) {
      setFromGrade(null);
      setToGrade(null);
      onClose();
    }
  };

  const handleCancel = () => {
    setFromGrade(null);
    setToGrade(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <Card className="p-6 w-[450px]">
        <h3 className="text-lg font-semibold mb-4">
          {t("OnlinePackage.duplicateGradeModal.title")}
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          {t("OnlinePackage.duplicateGradeModal.description")}
        </p>

        <div className="mb-4">
          <label className="block mb-2 text-sm font-medium">
            {t("OnlinePackage.duplicateGradeModal.fromGrade")}
          </label>
          <Select
            isClearable
            isSearchable={false}
            className="react-select"
            classNamePrefix="select"
            placeholder={t(
              "OnlinePackage.duplicateGradeModal.fromGradePlaceholder",
            )}
            options={gradeOptions}
            onChange={(selectedOption) => {
              setFromGrade(selectedOption?.value || null);
            }}
            value={
              gradeOptions.find((option) => option.value === fromGrade) || null
            }
            isDisabled={isPending}
          />
        </div>

        <div className="mb-4">
          <label className="block mb-2 text-sm font-medium">
            {t("OnlinePackage.duplicateGradeModal.toGrade")}
          </label>
          <Select
            isClearable
            isSearchable={false}
            className="react-select"
            classNamePrefix="select"
            placeholder={t(
              "OnlinePackage.duplicateGradeModal.toGradePlaceholder",
            )}
            options={gradeOptions}
            onChange={(selectedOption) => {
              setToGrade(selectedOption?.value || null);
            }}
            value={
              gradeOptions.find((option) => option.value === toGrade) || null
            }
            isDisabled={isPending}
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
            disabled={!fromGrade || !toGrade || isPending}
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
                {t("OnlinePackage.duplicateGradeModal.duplicating")}
              </div>
            ) : (
              t("OnlinePackage.duplicateGradeModal.confirm")
            )}
          </Button>
        </div>
      </Card>
    </div>
  );
}
