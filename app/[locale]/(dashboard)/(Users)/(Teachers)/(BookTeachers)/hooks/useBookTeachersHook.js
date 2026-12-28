import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useState } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const useBookTeachersHook = () => {
  const [data, setData] = useState(null);
  const [currentData, setCurrentData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const token = localStorage.getItem("token");

  const t = useTranslations();
  const locale = t("locale");
  const router = useRouter();

  //   Get Data
  async function getData(locale, trashed = null) {
    setLoading(true);
    try {
      let url = `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/teachers/book_teacher/type`;
      if (trashed) {
        url += `?trashed=${encodeURIComponent(trashed)}`;
      }
      const res = await fetch(
        url,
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

      const data = await res.json();

      setData(data.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  //   Get Current Data For Edit
  async function getCurrentData(id) {
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/teachers/${id}`,
        {
          next: { revalidate: 0 },
          headers: {
            authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      if (!res.ok) {
        throw new Error("Failed to fetch data");
      }

      const data = await res.json();

      setCurrentData(data.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  //   Store Data
  const storeData = async (values, locale) => {
    const formData = new FormData();
    formData.append("name", values["name"] ?? "");
    formData.append("email", values["email"] ?? "");
    formData.append("password", values["password"] ?? "");
    formData.append("phone", values["phone"] ?? "");
    formData.append("type", "book_teacher ");

    try {
      setLoading(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/teachers`,
        {
          body: formData,
          method: "POST",
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        }
      );
      const data = await res.json();

      if (!res.ok) {
        if (data?.message) {
          toast.error(data?.message);
          throw Error(data?.message);
        }
      } else {
      }

      router.push(`show-book-teachers`);
      return data;
    } catch (error) {
      console.log(error);
    } finally {
      getData(locale);
      setLoading(false);
    }
  };

  // Edit Data
  const EditData = async (id, values, locale) => {
    const formData = new FormData();
    formData.append("name", values["name"] ?? "");
    formData.append("email", values["email"] ?? "");
    formData.append("password", values["password"] ?? "");
    formData.append("phone", values["phone"] ?? "");

    try {
      setLoading(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/teachers/${id}?_method=PUT`,
        {
          body: formData,
          method: "POST",
          headers: {
            authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );
      const data = await res.json();

      if (!res.ok) {
        if (data?.message) {
          toast.error(data?.message);
          throw Error(data?.message);
        }
      }

      toast.success(t("BookTeachers.toast.update"), {
        position: "top-right",
        autoClose: 3000,
      });

      return data;
    } catch (error) {
      console.error("Error updating teacher:", error);
    } finally {
      getData(locale);
      setLoading(false);
    }
  };

  // Delete Data
  async function deleteData(id) {
    setDeletingId(id);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/teachers/${id}`,
        {
          method: "DELETE",
          headers: { authorization: `Bearer ${token}` },
        }
      );

      if (res.ok) {
        setData((prev) => prev.filter((data) => data.id !== id));
        toast.success(t("BookTeachers.toast.delete"), {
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

  // Restore Data
  async function restoreData(id) {
    setDeletingId(id);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/teachers/${id}/restore`,
        {
          method: "POST",
          headers: {
            authorization: `Bearer ${token}`,
            "Accept-Language": locale,
            Accept: "application/json",
          },
        }
      );
      const result = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(result?.message || t("Teachers.restoreError"), {
          position: "top-right",
          autoClose: 3000,
        });
        return false;
      }
      toast.success(result?.message || t("Teachers.restoreSuccess"), {
        position: "top-right",
        autoClose: 3000,
      });
      return true;
    } catch (error) {
      console.error("Restore failed:", error);
      toast.error(t("Teachers.restoreError"), {
        position: "top-right",
        autoClose: 3000,
      });
      return false;
    } finally {
      setDeletingId(null);
    }
  }

  useEffect(() => {
    getData(locale);
  }, [locale]);

  return {
    data,
    deletingId,
    loading,
    storeData,
    EditData,
    deleteData,
    restoreData,
    getData,
    currentData,
    getCurrentData,
  };
};
