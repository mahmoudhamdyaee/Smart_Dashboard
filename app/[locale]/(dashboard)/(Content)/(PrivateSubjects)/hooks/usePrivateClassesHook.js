import { useTranslations } from "next-intl";
import { useCallback } from "react";
import { useState } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const usePrivateClassesHook = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const t = useTranslations();
  const locale = t("locale");

  // Get Data
  const getData =   async (searchQuery = "", page = 1) => {
      setLoading(true);
      const token = localStorage.getItem("token");
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/private-courses?search=${searchQuery}`,
          {
            next: { revalidate: 0 },
            headers: {
              "Accept-Language": locale,
              Accept: "application/json",
              authorization: `Bearer ${token}`,
            },
          }
        );

        if (!res.ok) {
          throw new Error("Failed to fetch data");
        }

        const response = await res.json();
        setData(response.data);
        // setPagination({
        //   last_page: response.meta.last_page,
        //   total: response.meta.total,
        // });
      } catch (error) {
        console.log(error);
        toast.error(t("PrivateClasses.toast.fetchError"));
      } finally {
        setLoading(false);
      }
    }

  const deleteData = async (id) => {
      setDeletingId(id);
      const token = localStorage.getItem("token");
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/mandubs/${id}`,
          {
            method: "DELETE",
            headers: { authorization: `Bearer ${token}` },
          }
        );

        if (res.ok) {
          setData((prev) => prev.filter((data) => data.id !== id));
          toast.success(t("Agents.toast.delete"), {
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

  return {
    data,
    loading,
    getData,
    deleteData,
    pagination,
    deletingId,
    setDeletingId,
  };
};
