import { Button } from "@/components/ui/button";
import { Icon } from "@iconify/react";
import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useExportCollectedOrdersHook } from "../hooks/useExportCollectedOrdersHook";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

const ExportCollectedOrdersButton = () => {
  const t = useTranslations();
  const { exportingExcel, exportExcel } = useExportCollectedOrdersHook();

  return (
    <Can permission={permissions.orderBooks.export}>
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
          ? t("Orders.collected.exportExcel.loadingText")
          : t("Orders.collected.exportExcel.button")}
      </Button>
    </Can>
  );
};

export default ExportCollectedOrdersButton;
