import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useState } from "react";
import toast from "react-hot-toast";
import "react-toastify/dist/ReactToastify.css";

export const useBranchesHook = () => {
    const [data, setData] = useState(null);
    const [currentData, setCurrentData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const token = localStorage.getItem("token");

    const t = useTranslations();
    const locale = t('locale');
    const router = useRouter();

    // Get Data
    async function getData(locale) {
        setLoading(true);
        try {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/branches`,
                {
                    next: { revalidate: 0 },
                    headers: {
                        Accept: "application/json",
                        "Accept-Language": locale,
                        authorization: `Bearer ${token}`,
                    },
                }
            );

            if (!res.ok) {
                throw new Error("Failed to fetch data");
            }

            const data = await res.json();
            // console.log("getData response:", data); 
            setData(data.data);
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    }

    // Get Current Data For Edit
    async function getCurrentData(id) {
        setLoading(true);
        try {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/branches/${id}`,
                {
                    next: { revalidate: 0 },
                    headers: {
                        Accept: "application/json",
                        authorization: `Bearer ${token}`,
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

    // Edit Data
    const EditData = async (id, values, locale) => {
        const body = new URLSearchParams({
            title_en: values["title_en"] ?? "",
            title_ar: values["title_ar"] ?? "",
            description_en: values["description_en"] ?? "",
            description_ar: values["description_ar"] ?? "",
            lat: values["lat"] ?? "",
            lng: values["lng"] ?? "",
            phone: values["phone"] ?? "",
            password: values["password"] ?? "",
        }).toString();

        // for (const [key, value] of formData.entries()) {
        //     console.log(key, value);
        // }

        try {
            setLoading(true);
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/branches/${id}`,
                {
                    body,
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded",
                        Accept: "application/json",
                        authorization: `Bearer ${token}`,
                        "Accept-Language": locale,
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
                toast.success(t("Branches.EditBranches.toast.update"), {
                    position: "top-right",
                    autoClose: 3000,
                });
                router.push(`/${locale}/show-branches`);
            }

            return data;
        } catch (error) {
            console.error("Error updating city:", error);
        } finally {
            getData(locale);
            setLoading(false);
        }
    };

    // Store Data
    const storeData = async (values, locale) => {
        const formData = new FormData();
        formData.append("title_en", values["title_en"] ?? "");
        formData.append("title_ar", values["title_ar"] ?? "");
        formData.append("description_en", values["description_en"] ?? "");
        formData.append("description_ar", values["description_ar"] ?? "");
        formData.append("lat", values["lat"] ?? "");
        formData.append("lng", values["lng"] ?? "");
        formData.append("phone", values["phone"] ?? "");
        formData.append("password", values["password"] ?? "");

        // for (const [key, value] of formData.entries()) {
        //     console.log(key, value);
        // }

        try {
            setLoading(true);
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/branches`,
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
                toast.success(t("Branches.StoreBranches.toast.create"), {
                    position: "top-right",
                    autoClose: 3000,
                });
                router.push(`/${locale}/show-branches`);
            }

            return data;
        } catch (error) {
            console.log(error);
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
                `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/branches/${id}`,
                {
                    method: "DELETE",
                    headers: { authorization: `Bearer ${token}` },
                }
            );

            if (res.ok) {
                setData((prev) => prev.filter((data) => data.id !== id));
                toast.success(t("Branches.toast.delete"), {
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

    useEffect(() => {
        getData(locale);
    }, [locale]);

    return {
        getData,
        data,
        deletingId,
        loading,
        storeData,
        deleteData,
        currentData,
        getCurrentData,
        EditData,
    };
};
