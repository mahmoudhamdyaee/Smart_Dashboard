import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const useExportCollectedOrdersHook = () => {
  const [exportingExcel, setExportingExcel] = useState(false);

  const t = useTranslations();
  const locale = t("locale");

  // Export Collected Orders to Excel
  async function exportExcel() {
    setExportingExcel(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/order-books/export-collected`,
        {
          method: "GET",
          headers: {
            authorization: `Bearer ${token}`,
            "Accept-Language": locale,
          },
        }
      );

      if (!res.ok) {
        throw new Error("Failed to export excel file");
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;

      const contentDisposition = res.headers.get("content-disposition");
      let filename = "collected-orders.xlsx";
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(
          /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/
        );
        if (filenameMatch && filenameMatch[1]) {
          filename = filenameMatch[1].replace(/['"]/g, "").trim();
        }
      }
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      return { success: true };
    } catch (error) {
      console.error("Excel export failed:", error);
      toast.error(t("Orders.collected.toast.exportError"), {
        position: "top-right",
        autoClose: 3000,
      });
      return { success: false, message: error.message };
    } finally {
      setExportingExcel(false);
    }
  }

  return {
    exportingExcel,
    exportExcel,
  };
};
