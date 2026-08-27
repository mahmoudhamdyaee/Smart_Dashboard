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
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!password.trim()) {
      setError(t("Students.deleteAll.passwordRequired"));
      return;
    }
    setError("");
    const result = await onConfirm(password);
    if (result && result.success) {
      setPassword("");
      onClose();
    }
  };

  const handleClose = () => {
    setPassword("");
    setError("");
    onClose();
  };

  return (
    <AlertDialog open={open}>
      <AlertDialogContent dir={dir}>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 my-2">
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
