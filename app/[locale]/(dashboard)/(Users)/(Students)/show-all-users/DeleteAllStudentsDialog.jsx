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

const DeleteAllStudentsDialog = ({
  open,
  onClose,
  onConfirm,
  isPending,
  dir = "rtl",
  typeValue,
}) => {
  const t = useTranslations();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const typeLabel = typeValue ? t(`Students.deleteAll.types.${typeValue}`) : "";

  const dialogTitle = typeLabel
    ? t("Students.deleteAll.dialogTitleWithType", { type: typeLabel })
    : t("Students.deleteAll.dialogTitle");

  const dialogDescription = typeLabel
    ? t("Students.deleteAll.dialogDescriptionWithType", { type: typeLabel })
    : t("Students.deleteAll.dialogDescription");

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!password.trim()) {
      setError(t("Students.deleteAll.passwordRequired"));
      return;
    }
    setError("");
    const result = await onConfirm(password, typeValue);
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
          <AlertDialogTitle>{dialogTitle}</AlertDialogTitle>
          <AlertDialogDescription>
            {dialogDescription}
          </AlertDialogDescription>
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
              className={error ? "border-destructive focus:border-destructive" : ""}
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
          <AlertDialogCancel onClick={handleClose} disabled={isPending} color="secondary">
            {t("Students.deleteAll.cancelButtonText")}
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
            {isPending ? t("Students.deleteAll.loadingText") : t("Students.deleteAll.confirmButtonText")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DeleteAllStudentsDialog;
