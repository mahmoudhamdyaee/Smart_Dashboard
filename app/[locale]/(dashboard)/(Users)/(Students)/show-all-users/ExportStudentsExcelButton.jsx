import React from "react";
import { Button } from "@/components/ui/button";
import { Icon } from "@iconify/react";
import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";

const ExportStudentsExcelButton = ({ allUsersHook }) => {
  const t = useTranslations();
  const { exportingExcel, exportExcel } = allUsersHook;

  return (
    <Button
      onClick={exportExcel}
      disabled={exportingExcel}
      variant="outline"
      className="flex items-center gap-2"
    >
      {exportingExcel ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Icon icon="heroicons:document-arrow-down" className="h-5 w-5" />
      )}
      {exportingExcel
        ? t("Students.exportExcel.loadingText")
        : t("Students.exportExcel.button")}
    </Button>
  );
};

export default ExportStudentsExcelButton;
