import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import permissionsJson from "@/src/permissions/permissions.json";
import { useSession } from "next-auth/react";

const allCatalogPermissions = Object.values(permissionsJson).flatMap((group) =>
  group.map((item) => ({
    name: item.id,
    id: item.id,
    display_name_en: item.name_en,
    display_name_ar: item.name_ar,
  }))
);

export const normalizeSections = (raw) => {
  const sections = Array.isArray(raw) ? raw : raw?.sections || [];
  return sections
    .flatMap((s) =>
      (s.groups || []).map((g) => ({
        key: g.key,
        title_en: g.title_en ?? g.name_en,
        title_ar: g.title_ar ?? g.name_ar,
        section_en: s.title_en ?? s.name_en,
        section_ar: s.title_ar ?? s.name_ar,
        items: g.permissions || [],
      }))
    )
    .filter((g) => g.items.length > 0);
};

export const useRolesHook = () => {
  const [data, setData] = useState(null);
  const [currentData, setCurrentData] = useState(null);
  const [permissions, setPermissions] = useState(allCatalogPermissions);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const t = useTranslations();
  const locale = t("locale");
  const router = useRouter();
  const { update: updateSession } = useSession();

  // Get Roles
  async function getData() {
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/dashboard/roles`,
        {
          next: { revalidate: 0 },
          headers: {
            "Accept-Language": locale,
            Authorization: `Bearer ${token}`,
            "ngrok-skip-browser-warning": "skip-browser-warning",
            Accept: "application/json",
          },
        }
      );

      if (!res.ok) {
        throw new Error("Failed to fetch roles data");
      }

      const data = await res.json();
      setData(data.data);
    } catch (error) {
      toast.error(error.message || "Failed to load roles", {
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
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/dashboard/roles/${id}`,
        {
          next: { revalidate: 0 },
          headers: {
            Authorization: `Bearer ${token}`,
            "ngrok-skip-browser-warning": "skip-browser-warning",
            Accept: "application/json",
            "Accept-Language": t("locale"),
          },
        }
      );

      if (!res.ok) {
        throw new Error("Failed to fetch role data");
      }

      const data = await res.json();
      setCurrentData(data);
    } catch (error) {
      toast.error(error.message || "Failed to load role", {
        position: "top-right",
        autoClose: 3000,
      });
    } finally {
      setLoading(false);
    }
  }

  // Get Permissions Catalog (canonical catalog with backend ID sync)
  async function getPermissions() {
    setLoading(true);
    try {
      let catalogList = [...allCatalogPermissions];
      if (token) {
        try {
          const res = await fetch(
            `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/dashboard/permissions`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
                "ngrok-skip-browser-warning": "skip-browser-warning",
                Accept: "application/json",
                "Accept-Language": t("locale"),
              },
            }
          );

          if (res.ok) {
            const apiRes = await res.json();
            const apiPerms = apiRes?.data || [];
            if (Array.isArray(apiPerms) && apiPerms.length > 0) {
              const idMap = new Map();
              apiPerms.forEach((p) => {
                if (p.name) idMap.set(p.name, p.id);
              });
              catalogList = catalogList.map((p) => ({
                ...p,
                backendId: idMap.get(p.name) || p.name,
              }));
            }
          }
        } catch (e) {
          console.warn("Using local canonical permissions catalog:", e);
        }
      }
      setPermissions(catalogList);
    } finally {
      setLoading(false);
    }
  }

  // Store Role
  const storeData = async (values) => {
    const formData = new FormData();
    formData.append("name", values["translate_display_name_ar"] ?? "");
    formData.append("display_name_en", values["translate_display_name_en"] ?? "");
    formData.append("display_name_ar", values["translate_display_name_ar"] ?? "");

    const perms = values.permissions || [];
    perms.forEach((permission) => {
      const val = typeof permission === "object" ? (permission.value ?? permission.name) : permission;
      formData.append("permissions[]", val ?? "");
    });

    try {
      setLoading(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/dashboard/roles`,
        {
          body: formData,
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "ngrok-skip-browser-warning": "skip-browser-warning",
          },
        }
      );

      if (res.status === 422) {
        const errorData = await res.json();
        toast.error(errorData.message || t("Roles.toast.error"), {
          position: "top-right",
          autoClose: 3000,
        });
      } else if (!res.ok) {
        toast.error(t("Roles.toast.error"), {
          position: "top-right",
          autoClose: 3000,
        });
      } else {
        const data = await res.json();
        toast.success(t("Roles.toast.create"), {
          position: "top-right",
          autoClose: 3000,
        });
        updateSession?.();
        router.push("show-roles");
        return data;
      }
    } catch (error) {
      toast.error(error.message || t("Roles.toast.error"), {
        position: "top-right",
        autoClose: 3000,
      });
    } finally {
      getData();
      setLoading(false);
    }
  };

  // Edit Role
  const EditData = async (id, values) => {
    const formData = new FormData();
    formData.append("name", values["translate_display_name_ar"] ?? "");
    formData.append("display_name_en", values["translate_display_name_en"] ?? "");
    formData.append("display_name_ar", values["translate_display_name_ar"] ?? "");

    const perms = values.permissions || [];
    perms.forEach((permission) => {
      const val = typeof permission === "object" ? (permission.value ?? permission.name) : permission;
      formData.append("permissions[]", val ?? "");
    });

    try {
      setLoading(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/dashboard/roles/${id}`,
        {
          body: formData,
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "ngrok-skip-browser-warning": "skip-browser-warning",
          },
          next: { revalidate: 0 },
        }
      );

      if (!res.ok) {
        toast.error(t("Roles.toast.error"), {
          position: "top-right",
          autoClose: 3000,
        });
      } else {
        toast.success(t("Roles.toast.update"), {
          position: "top-right",
          autoClose: 3000,
        });
        updateSession?.();
        
        router.push("../show-roles");
      }
      const data = await res.json();
      return data;
    } catch (error) {
      toast.error(error.message || t("Roles.toast.error"), {
        position: "top-right",
        autoClose: 3000,
      });
    } finally {
      getData();
      setLoading(false);
    }
  };

  // Delete Role
  async function deleteData(id) {
    const roleToDelete = data?.find((r) => r.id === id);
    if (roleToDelete?.name === "super_admin") {
      toast.error(
        t("Roles.toast.super_role_delete_error"),
        {
          position: "top-right",
          autoClose: 3000,
        }
      );
      return;
    }

    setDeletingId(id);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/dashboard/roles/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            "ngrok-skip-browser-warning": "skip-browser-warning",
          },
        }
      );

      if (res.ok) {
        setData((prev) => prev.filter((item) => item.id !== id));
        toast.success(t("Roles.toast.delete"), {
          position: "top-right",
          autoClose: 3000,
        });
        updateSession?.();
      } else {
        toast.error(t("Roles.toast.error"), {
          position: "top-right",
          autoClose: 3000,
        });
      }
    } catch (error) {
      console.error("Deletion failed:", error);
      toast.error(error.message || t("Roles.toast.error"), {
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
    getData,
    getPermissions,
    permissions,
    normalizeSections,
    // sections: SECTIONS,
    // groups: GROUPS,
  };
};
