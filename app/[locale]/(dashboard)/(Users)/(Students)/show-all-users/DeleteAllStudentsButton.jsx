import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Icon } from "@iconify/react";
import DeleteAllStudentsDialog from "./DeleteAllStudentsDialog";
import { useTranslations, useLocale } from "next-intl";

const DeleteAllStudentsButton = ({ allUsersHook }) => {
  const t = useTranslations();
  const locale = useLocale();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { deletingAll, deleteAllStudents, typeValue } = allUsersHook;

  return (
    <>
      <Button
        onClick={() => setIsDialogOpen(true)}
        color="destructive"
        className="flex items-center gap-2"
      >
        <Icon icon="heroicons:trash" className="h-5 w-5" />
        {t("Students.deleteAll.button")}
      </Button>

      <DeleteAllStudentsDialog
        open={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onConfirm={deleteAllStudents}
        isPending={deletingAll}
        dir={locale === "ar" ? "rtl" : "ltr"}
        typeValue={typeValue}
      />
    </>
  );
};

export default DeleteAllStudentsButton;
