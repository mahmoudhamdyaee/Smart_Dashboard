"use client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Select from "react-select";
import { useTranslations } from "next-intl";
import { CircularProgress } from "@/components/ui/progress";
import { useState } from "react";

export default function DeleteGradePackagesModal({
  isOpen,
  onClose,
  onConfirm,
  gradeOptions,
  isPending,
}) {
  const t = useTranslations();
  const [selectedGrade, setSelectedGrade] = useState(null);

  const handleConfirm = async () => {
    if (!selectedGrade) {
      return;
    }
    const success = await onConfirm(selectedGrade);
    if (success) {
      setSelectedGrade(null);
      onClose();
    }
  };

  const handleCancel = () => {
    setSelectedGrade(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <Card className="p-6 w-[400px]">
        <h3 className="text-lg font-semibold mb-4">
          {t("OnlinePackage.deleteGradeModal.title")}
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          {t("OnlinePackage.deleteGradeModal.description")}
        </p>

        <div className="mb-4">
          <label className="block mb-2 text-sm font-medium">
            {t("OnlinePackage.deleteGradeModal.selectGrade")}
          </label>
          <Select
            isClearable
            isSearchable={false}
            className="react-select"
            classNamePrefix="select"
            placeholder={t("OnlinePackage.deleteGradeModal.gradePlaceholder")}
            options={gradeOptions}
            onChange={(selectedOption) => {
              setSelectedGrade(selectedOption?.value || null);
            }}
            value={
              gradeOptions.find((option) => option.value === selectedGrade) ||
              null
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
            variant="destructive"
            onClick={handleConfirm}
            disabled={!selectedGrade || isPending}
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
                {t("OnlinePackage.deleteGradeModal.deleting")}
              </div>
            ) : (
              t("OnlinePackage.deleteGradeModal.confirm")
            )}
          </Button>
        </div>
      </Card>
    </div>
  );
}
