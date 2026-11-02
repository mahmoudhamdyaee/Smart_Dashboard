import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const STAGE_OPTIONS = [
  { value: 1, labelAr: "المرحلة الابتدائية", labelEn: "Primary School" },
  { value: 2, labelAr: "المرحلة المتوسطة", labelEn: "Intermediate School" },
  { value: 3, labelAr: "المرحلة الثانوية", labelEn: "High School" },
];

export const usePrivateSubjectsHook = () => {
  const [data, setData] = useState(null);
  const [currentData, setCurrentData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [gradesOptions, setGradesOptions] = useState([]);
  const [loadingGrades, setLoadingGrades] = useState(false);
  const [pagination, setPagination] = useState(null);

  const router = useRouter();
  const t = useTranslations();
  const locale = t("locale");

  const getStagesOptions = () => {
    const isAr = locale === "ar";
    return STAGE_OPTIONS.map((st) => ({
      value: st.value,
      label: isAr ? st.labelAr : st.labelEn,
    }));
  };

  // Get Subjects Data strictly requiring stageId
  async function getData(searchQuery = "", page = 1, stageId = null) {
    setLoading(true);
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    try {
      let url = `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/private-subjects?page=${page}&per_page=15`;
      if (searchQuery) url += `&search=${encodeURIComponent(searchQuery)}`;
      if (stageId) url += `&stage_id=${stageId}`;

      const res = await fetch(url, {
        next: { revalidate: 0 },
        headers: {
          "Accept-Language": locale,
          Accept: "application/json",
          authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        throw new Error("Failed to fetch data");
      }

      const response = await res.json();
      setData(response.data || []);
      if (response.meta) {
        setPagination({
          last_page: response.meta.last_page || 1,
          total:
            response.meta.total || (response.data ? response.data.length : 0),
        });
      }
    } catch (error) {
      console.error("fetch private subjects error:", error);
      toast.error(t("PrivateSubjects.toast.fetchError"));
    } finally {
      setLoading(false);
    }
  }

  // Get Current Data For Edit
  async function getCurrentData(id) {
    setLoading(true);
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/private-subjects/${id}`,
        {
          next: { revalidate: 0 },
          headers: {
            "Accept-Language": locale,
            authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        },
      );

      if (!res.ok) {
        throw new Error("Failed to fetch data");
      }

      const response = await res.json();
      setCurrentData(response.data);
      return response.data;
    } catch (error) {
      console.error(error);
      toast.error(t("PrivateSubjects.toast.fetchError"));
    } finally {
      setLoading(false);
    }
  }

  // Edit Subject Data (Name & Prices)
  const EditData = async (id, values, targetLocale = locale) => {
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    try {
      setLoading(true);
      const payload = {
        price_one:
          values.price_one !== undefined ? Number(values.price_one) : undefined,
        price_one_and_half:
          values.price_one_and_half !== undefined
            ? Number(values.price_one_and_half)
            : undefined,
        price_two:
          values.price_two !== undefined ? Number(values.price_two) : undefined,
        name_ar: values.name,
        name_en: values.name,
        name: values.name,
      };

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/update-private-subject-price/${id}`,
        {
          body: JSON.stringify(payload),
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Accept-Language": targetLocale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        },
      );
      const response = await res.json();

      if (!res.ok) {
        const errorMsg =
          response?.message || t("PrivateSubjects.toast.fetchError");
        toast.error(errorMsg);
        throw new Error(errorMsg);
      } else {
        toast.success(t("PrivateSubjects.toast.update"));
        router.push(`/${targetLocale}/show-private-classes`);
      }

      return response;
    } catch (error) {
      console.error("EditData error:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Get Grades Options
  async function fetchGrades() {
    setLoadingGrades(true);
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/user/private-courses/select-all-grades`,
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
        throw new Error("Failed to fetch grades");
      }

      const response = await res.json();
      setGradesOptions(response.data || []);
      return response.data || [];
    } catch (error) {
      console.error(error);
      toast.error(t("PrivateSubjects.toast.fetchError"));
    } finally {
      setLoadingGrades(false);
    }
  }

  // Store Data (Create Subject: Supports Stage or Grade pricing)
  const storeData = async (values, targetLocale = locale) => {
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    try {
      setLoading(true);

      const pricing_type =
        values.pricing_type || (values.stage_id ? "stage" : "grade");
      const payload = {
        pricing_type,
        name_ar: values.name || values.name_ar,
        name_en: values.name || values.name_en || "",
        name: values.name || values.name_ar,
        price_one: Number(values.price_one),
        price_one_and_half: Number(values.price_one_and_half),
        price_two: Number(values.price_two),
      };

      if (pricing_type === "stage") {
        payload.stage_id =
          values.stage_id?.value !== undefined
            ? Number(values.stage_id.value)
            : Number(values.stage_id);
      } else {
        payload.grade_id =
          values.grade_id?.value !== undefined
            ? Number(values.grade_id.value)
            : Number(values.grade_id);
      }

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/create-private-subject-price`,
        {
          body: JSON.stringify(payload),
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Accept-Language": targetLocale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        },
      );
      const response = await res.json();

      if (!res.ok) {
        const msg = response?.message || "Failed to create subject";
        toast.error(msg);
        throw new Error(msg);
      } else {
        toast.success(t("PrivateSubjects.toast.create"));
        router.push(`/${targetLocale}/show-private-classes`);
      }

      return response;
    } catch (error) {
      console.error("storeData error:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Delete Subject Data
  async function deleteData(id) {
    setDeletingId(id);
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/delete-private-subject-price/${id}`,
        {
          method: "DELETE",
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        },
      );

      if (res.ok) {
        setData((prev) => (prev ? prev.filter((item) => item.id !== id) : []));
        toast.success(t("PrivateSubjects.toast.delete"), {
          position: "top-right",
          autoClose: 3000,
        });
      } else {
        const response = await res.json();
        toast.error(
          response?.message || t("PrivateSubjects.toast.deleteError"),
          {
            position: "top-right",
            autoClose: 3000,
          },
        );
      }
    } catch (error) {
      console.error("Deletion failed:", error);
      toast.error(t("PrivateSubjects.toast.deleteError"), {
        position: "top-right",
        autoClose: 3000,
      });
    } finally {
      setDeletingId(null);
    }
  }

  // Fetch subjects list strictly requiring stageId
  async function fetchSubjectsList(per_page = 100, stageId = null) {
    if (!stageId) return [];
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/private-subjects?stage_id=${stageId}&per_page=${per_page}`,
        {
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        },
      );
      if (!res.ok) throw new Error("Failed to fetch subjects list");
      const response = await res.json();
      return response.data || [];
    } catch (error) {
      console.error("fetchSubjectsList error:", error);
      return [];
    }
  }

  return {
    data,
    loading,
    currentData,
    deletingId,
    gradesOptions,
    loadingGrades,
    getData,
    getCurrentData,
    EditData,
    storeData,
    fetchGrades,
    deleteData,
    pagination,
    getStagesOptions,
    fetchSubjectsList,
  };
};
