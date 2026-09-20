import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const useAllUsersHook = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteSubscriptionId, setDeleteSubscriptionId] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [typeValue, setTypeValue] = useState(null);
  const [totalPaid ,setTotalPaid] = useState(null);

  const token = localStorage.getItem("token");

  const t = useTranslations();
  const locale = t("locale");

  const [deletingAll, setDeletingAll] = useState(false);
  const [exportingExcel, setExportingExcel] = useState(false);

  // Get Data
  async function getData(
    searchQuery = "",
    page = 1,
    fromDate,
    toDate,
    typeValue,
  ) {
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/all-users?search=${searchQuery}&page=${page}${fromDate ? `&from=${fromDate}` : ""}${toDate ? `&to=${toDate}` : ""}${typeValue ? `&type=${typeValue}` : ""}`,
        {
          next: { revalidate: 0 },
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        },
      );

      if (!res.ok) {
        throw new Error("Failed to fetch data");
      }

      const response = await res.json();

      setData(response.data);
      setPagination({
        last_page: response.meta.last_page,
        total: response.meta.total,
        current_page: response.meta.current_page,
        per_page: response.meta.per_page,
      });
      setTotalPaid(response.total_paid);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  // Delete Data
  async function deleteData(
    id,
    isHomeCourse,
    searchQuery = "",
    page = 1,
    fromDate = null,
    toDate = null,
    typeValue = null,
  ) {
    setDeletingId(id);
    try {
      const query = new URLSearchParams();
      if (isHomeCourse) {
        query.append("type", "home");
      }
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/users/${id}?${query.toString()}`,
        {
          method: "DELETE",
          headers: { authorization: `Bearer ${token}` },
        },
      );

      if (res.ok) {
        const response = await res.json();
        getData(searchQuery, page, fromDate, toDate, typeValue);
        toast.success(response.message || t("Users.toast.delete"), {
          position: "top-right",
          autoClose: 3000,
        });
      }
    } catch (error) {
      console.error("Deletion failed:", error);
    } finally {
      setDeletingId(null);
    }
  }


  // Delete All Students
  async function deleteAllStudents(password, selectedType = typeValue) {
    setDeletingAll(true);
    try {
      const payload = { password };
      if (selectedType) {
        payload.type = selectedType;
      }

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/users/delete-all`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            authorization: `Bearer ${token}`,
            "Accept-Language": locale,
          },
          body: JSON.stringify(payload),
        },
      );

      const response = await res.json();

      if (res.ok) {
        toast.success(
          response.message || t("Students.toast.deleteAllSuccess"),
          {
            position: "top-right",
            autoClose: 3000,
          },
        );
        // Refresh the list
        getData("", 1, null, null, selectedType);
        setPage(1);
        return { success: true };
      } else {
        toast.error(response.message || t("Students.toast.deleteAllError"), {
          position: "top-right",
          autoClose: 3000,
        });
        return { success: false, message: response.message };
      }
    } catch (error) {
      console.error("Delete all students failed:", error);
      toast.error(t("Students.toast.deleteAllError"), {
        position: "top-right",
        autoClose: 3000,
      });
      return { success: false, message: error.message };
    } finally {
      setDeletingAll(false);
    }
  }

  // Export Students to Excel
  async function exportExcel() {
    setExportingExcel(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/users/export-excel`,
        {
          method: "GET",
          headers: {
            authorization: `Bearer ${token}`,
            "Accept-Language": locale,
          },
        },
      );

      if (!res.ok) {
        throw new Error("Failed to export excel file");
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "students.xlsx";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success(t("Students.toast.exportSuccess"), {
        position: "top-right",
        autoClose: 3000,
      });
      return { success: true };
    } catch (error) {
      console.error("Excel export failed:", error);
      toast.error(t("Students.toast.exportError"), {
        position: "top-right",
        autoClose: 3000,
      });
      return { success: false, message: error.message };
    } finally {
      setExportingExcel(false);
    }
  }

  // remove subscription for user
  async function removeSubscription(subscriptionId) {
    setDeleteSubscriptionId(subscriptionId);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/subscriptions/${subscriptionId}`,
        {
          method: "DELETE",
          headers: { authorization: `Bearer ${token}` },
        },
      );

      if (res.ok) {
        setData((prevData) =>
          prevData.map((user) => ({
            ...user,
            subscriptions: user.subscriptions?.filter(
              (sub) => sub.id !== subscriptionId,
            ),
          })),
        );
        toast.success(t("Users.toast.removeSubscription"), {
          position: "top-right",
          autoClose: 3000,
        });
      }
    } catch (error) {
      console.error("Deletion failed:", error);
    } finally {
      setDeleteSubscriptionId(null);
    }
  }

  return {
    pagination,
    totalPaid,
    data,
    deletingId,
    loading,
    deleteData,
    removeSubscription,
    deleteSubscriptionId,
    getData,
    page,
    setPage,
    typeValue,
    setTypeValue,
    deletingAll,
    exportingExcel,
    deleteAllStudents,
    exportExcel,
  };
};
