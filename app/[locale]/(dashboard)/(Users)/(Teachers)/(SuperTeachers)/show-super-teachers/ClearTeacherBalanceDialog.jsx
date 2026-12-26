import React, { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";

const ClearTeacherBalanceDialog = ({
  open,
  onClose,
  onConfirm,
  isPending,
  title,
  description,
  cancelText,
  confirmText,
  loadingText,
  dir = "rtl",
}) => {
  const t = useTranslations();
  const [password, setPassword] = useState("");
  const [academicYear, setAcademicYear] = useState("");
  const [termId, setTermId] = useState("");
  const [periodLabel, setPeriodLabel] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  const resetFields = () => {
    setPassword("");
    setAcademicYear("");
    setTermId("");
    setPeriodLabel("");
    setNotes("");
    setError("");
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!password.trim()) {
      setError(t("Students.deleteAll.passwordRequired"));
      return;
    }
    setError("");
    const metadata = {};
    if (academicYear.trim()) metadata.academic_year = academicYear.trim();
    if (termId) metadata.term_id = Number(termId);
    if (periodLabel.trim()) metadata.period_label = periodLabel.trim();
    if (notes.trim()) metadata.notes = notes.trim();

    const result = await onConfirm(password, metadata);
    if (result && result.success) {
      resetFields();
      onClose();
    }
  };

  const handleClose = () => {
    resetFields();
    onClose();
  };

  return (
    <AlertDialog open={open}>
      <AlertDialogContent dir={dir}>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>

        <form onSubmit={handleSubmit} className="space-y-3 my-2">
          <div>
            <Input
              type="password"
              placeholder={t("Students.deleteAll.passwordPlaceholder")}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (e.target.value.trim()) {
                  setError("");
                }
              }}
              disabled={isPending}
              className={
                error ? "border-destructive focus:border-destructive" : ""
              }
            />
            {error && (
              <p className="text-xs text-destructive mt-1 font-medium">
                {error}
              </p>
            )}
          </div>

          <div className="pt-2 border-t border-border/60 space-y-2.5">
            <p className="text-[11px] font-medium text-muted-foreground">
              {t("TeacherArchive.clearDialog.optionalHeading")}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <Input
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                placeholder={t("TeacherArchive.clearDialog.academicYearPlaceholder")}
                disabled={isPending}
                dir="ltr"
                className="h-9 text-xs"
              />
              <select
                value={termId}
                onChange={(e) => setTermId(e.target.value)}
                disabled={isPending}
                className="flex h-9 w-full rounded-md border border-input bg-background px-2.5 py-1 text-xs shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="">{t("TeacherArchive.clearDialog.termPlaceholder")}</option>
                <option value="1">{t("TeacherArchive.terms.term1")}</option>
                <option value="2">{t("TeacherArchive.terms.term2")}</option>
              </select>
            </div>
            <Input
              value={periodLabel}
              onChange={(e) => setPeriodLabel(e.target.value)}
              placeholder={t("TeacherArchive.clearDialog.periodLabelPlaceholder")}
              disabled={isPending}
              className="h-9 text-xs"
            />
            <Input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t("TeacherArchive.clearDialog.notesPlaceholder")}
              disabled={isPending}
              className="h-9 text-xs"
            />
          </div>
          <button type="submit" className="hidden" />
        </form>

        <AlertDialogFooter className="gap-2">
          <AlertDialogCancel
            onClick={handleClose}
            disabled={isPending}
            color="secondary"
          >
            {cancelText || t("SuperTeachers.clearSingleDialog.cancel")}
          </AlertDialogCancel>
          <AlertDialogAction
            className={isPending ? "pointer-events-none" : ""}
            color="destructive"
            onClick={(e) => {
              e.preventDefault();
              handleSubmit();
            }}
          >
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isPending
              ? loadingText || t("SuperTeachers.clearSingleDialog.loading")
              : confirmText || t("SuperTeachers.clearSingleDialog.confirm")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default ClearTeacherBalanceDialog;
