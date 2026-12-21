import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "react-toastify";

export const useAdminsHook = () => {
  const [data, setData] = useState(null);
  const [currentData, setCurrentData] = useState(null);
  const [roles, setRoles] = useState(null);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const t = useTranslations();
  const locale = t("locale");
  const router = useRouter();

  // Get Data
  async function getData() {
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/dashboard/admin`,
        {
          next: { revalidate: 0 },
          headers: {
            "Accept-Language": locale,
            Authorization: `Bearer ${token}`,
            "ngrok-skip-browser-warning": "skip-browser-warning",
            Accept: "application/json",
          },
        },
      );

      if (!res.ok) {
        toast.error(t("Admins.toast.error"), {
          position: "top-right",
          autoClose: 3000,
        });
      }

      const data = await res.json();
      setData(data.data);
    } catch (error) {
      toast.error(error.message || "Failed to load admins", {
        position: "top-right",
        autoClose: 3000,
      });
    } finally {
      setLoading(false);
    }
  }

  // Get Current Data For Edit
  async function getCurrentData(id) {
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/dashboard/admin/${id}`,
        {
          next: { revalidate: 0 },
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        },
      );

      if (!res.ok) {
        toast.error(t("Admins.toast.error"), {
          position: "top-right",
          autoClose: 3000,
        });
      }

      const data = await res.json();
      setCurrentData(data.data);
    } catch (error) {
      toast.error(error.message || "Failed to load admin", {
        position: "top-right",
        autoClose: 3000,
      });
    } finally {
      setLoading(false);
    }
  }

  // Get Roles for Assignment (Roles-only, no direct permissions)
  async function getRoles() {
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/dashboard/roles`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
            "Accept-Language": t("locale"),
          },
        },
      );

      if (!res.ok) {
        toast.error(t("Admins.toast.error"), {
          position: "top-right",
          autoClose: 3000,
        });
      }

      const data = await res.json();
      const rolesArray = Array.isArray(data) ? data : data?.data || [];
      const isAr = locale === "ar";
      const formatedRoles = rolesArray.map((role) => {
        const roleLabel = isAr
          ? role.translate_display_name_ar ||
            role.display_name_ar ||
            role.display_name ||
            role.name
          : role.translate_display_name_en ||
            role.display_name_en ||
            role.display_name ||
            role.name;

        return {
          value: role.id,
          name: role.name,
          label: roleLabel,
        };
      });
      setRoles(formatedRoles);
    } catch (error) {
      toast.error(error.message || "Failed to load roles", {
        position: "top-right",
        autoClose: 3000,
      });
    } finally {
      setLoading(false);
    }
  }

  // Store Admin
  const storeData = async (values) => {
    const formData = new FormData();
    formData.append("name", values["name"] ?? "");
    formData.append("email", values["email"] ?? "");
    formData.append("phone", values["phone"] ?? "");
    formData.append("password", values["password"] ?? "");

    values.roles?.forEach((role) => {
      const val = typeof role === "object" ? role.value : role;
      formData.append("roles[]", val ?? "");
    });
    if (values["image"] && values["image"][0]) {
      formData.append("image", values["image"][0]);
    }

    try {
      setLoading(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/dashboard/admin`,
        {
          body: formData,
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "ngrok-skip-browser-warning": "skip-browser-warning",
          },
        },
      );
      if (!res.ok) {
        toast.error(t("Admins.toast.error"), {
          position: "top-right",
          autoClose: 3000,
        });
      }
      const data = await res.json();
      toast.success(t("Admins.toast.create"), {
        position: "top-right",
        autoClose: 3000,
      });
      router.push("show-admins");
      return data;
    } catch (error) {
      toast.error(error.message || t("Admins.toast.error"), {
        position: "top-right",
        autoClose: 3000,
      });
    } finally {
      getData();
      setLoading(false);
    }
  };

  // Edit Admin
  const EditData = async (id, values) => {
    const formData = new FormData();
    formData.append("name", values["name"] ?? "");
    formData.append("email", values["email"] ?? "");
    formData.append("phone", values["phone"] ?? "");

    const password = values["password"]?.trim();
    if (password) {
      formData.append("password", password);
    }

    values.roles?.forEach((role) => {
      const val = typeof role === "object" ? role.value : role;
      formData.append("roles[]", val ?? "");
    });
    if (values["image"] && values["image"][0]) {
      formData.append("image", values["image"][0]);
    }

    try {
      setLoading(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/dashboard/admin/${id}`,
        {
          body: formData,
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "ngrok-skip-browser-warning": "skip-browser-warning",
            Accept: "application/json",
          },
          next: { revalidate: 0 },
        },
      );
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        toast.error(
          data?.errors?.password?.[0] || data?.message || t("Admins.toast.error"),
          {
            position: "top-right",
            autoClose: 3000,
          },
        );
      } else {
        toast.success(t("Admins.toast.update"), {
          position: "top-right",
          autoClose: 3000,
        });
        router.push("../show-admins");
      }

      return data;
    } catch (error) {
      toast.error(error.message || t("Admins.toast.error"), {
        position: "top-right",
        autoClose: 3000,
      });
    } finally {
      getData();
      setLoading(false);
    }
  };

  // Delete Admin
  async function deleteData(id) {
    const adminToDelete = data?.find((item) => item.id === id);
    if (adminToDelete?.roles?.some((r) => r.name === "super_admin")) {
      toast.error(t("Admins.toast.super_admin_delete_error"), {
        position: "top-right",
        autoClose: 3000,
      });
      return;
    }

    setDeletingId(id);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/dashboard/admin/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            "ngrok-skip-browser-warning": "skip-browser-warning",
          },
        },
      );

      if (res.ok) {
        setData((prev) => prev.filter((data) => data.id !== id));
        toast.success(t("Admins.toast.delete"), {
          position: "top-right",
          autoClose: 3000,
        });
      }
    } catch (error) {
      console.error("Deletion failed:", error);
      toast.error(error.message || t("Admins.toast.error"), {
        position: "top-right",
        autoClose: 3000,
      });
    } finally {
      setDeletingId(null);
    }
  }

  return {
    data,
    deletingId,
    loading,
    storeData,
    EditData,
    deleteData,
    currentData,
    getCurrentData,
    roles,
    getData,
    getRoles,
  };
};
