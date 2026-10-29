import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const usePrivateClassesHook = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [settlingId, setSettlingId] = useState(null);
  const [metaStats, setMetaStats] = useState({
    total_revenue: 0,
    total_teacher_due: 0,
    total_platform_profit: 0,
    completed_count: 0,
    pending_count: 0,
  });

  const t = useTranslations();
  const locale = t("locale");
  const PER_PAGE = 15;

  // Get Data with all query parameters (supports both object and positional signatures)
  const getData = async (
    arg1 = {},
    argPage,
    argStartDate,
    argEndDate,
    argStatus
  ) => {
    let search = "";
    let page = 1;
    let startDate = null;
    let endDate = null;
    let status = "";
    let payment_status = "";
    let stage_id = "";
    let grade_id = "";
    let private_subject_id = "";
    let home_teacher_id = "";

    if (typeof arg1 === "object" && arg1 !== null && !Array.isArray(arg1)) {
      search = arg1.search || "";
      page = arg1.page || 1;
      startDate = arg1.startDate || null;
      endDate = arg1.endDate || null;
      status = arg1.status || "";
      payment_status = arg1.payment_status || "";
      stage_id = arg1.stage_id || "";
      grade_id = arg1.grade_id || "";
      private_subject_id = arg1.private_subject_id || "";
      home_teacher_id = arg1.home_teacher_id || "";
    } else {
      search = typeof arg1 === "string" ? arg1 : "";
      page = argPage || 1;
      startDate = argStartDate || null;
      endDate = argEndDate || null;
      status = argStatus === "approved" ? "completed" : argStatus || "";
    }
    setLoading(true);
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    try {
      let url = `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/private-courses?page=${page}&per_page=${PER_PAGE}`;
      if (search) url += `&search=${encodeURIComponent(search)}`;
      if (startDate) url += `&from=${startDate}`;
      if (endDate) url += `&to=${endDate}`;
      if (status && status !== "all") url += `&status=${status}`;
      if (payment_status && payment_status !== "all") url += `&payment_status=${payment_status}`;
      if (stage_id) url += `&stage_id=${stage_id}`;
      if (grade_id) url += `&grade_id=${grade_id}`;
      if (private_subject_id) url += `&private_subject_id=${private_subject_id}`;
      if (home_teacher_id) url += `&home_teacher_id=${home_teacher_id}`;

      const res = await fetch(url, {
        next: { revalidate: 0 },
        headers: {
          "Accept-Language": locale,
          Accept: "application/json",
          authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        throw new Error("Failed to fetch bookings data");
      }

      const response = await res.json();
      setData(response.data || []);

      if (response.meta) {
        setPagination({
          last_page: response.meta.last_page || 1,
          total: response.meta.total || (response.data ? response.data.length : 0),
        });
        setMetaStats({
          total_revenue: response.meta.total_revenue || 0,
          total_teacher_due: response.meta.total_teacher_due || 0,
          total_platform_profit: response.meta.total_platform_profit || 0,
          completed_count: response.meta.completed_count || 0,
          pending_count: response.meta.pending_count || 0,
        });
      }
    } catch (error) {
      console.error("getData error:", error);
      toast.error(t("PrivateClasses.toast.fetchError"));
    } finally {
      setLoading(false);
    }
  };

  // Create Booking from Dashboard
  const createBooking = async (values) => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    try {
      setLoading(true);

      const payload = {
        name: values.name,
        phone: values.phone,
        stage_id: Number(values.stage_id),
        grade_id: Number(values.grade_id),
        private_subject_id: Number(values.private_subject_id),
        home_teacher_id: Number(values.home_teacher_id),
        hours: Number(values.hours),
        date_time: values.date_time,
        address: values.address,
        governorate: values.governorate,
        payment_status: values.payment_status || "unpaid",
        success_url: "https://smartstudent.live/ar/profile",
        error_url: "https://smartstudent.live/ar/checkout",
      };

      if (values.student_id) payload.student_id = Number(values.student_id);
      if (values.city_id) payload.city_id = Number(values.city_id);
      if (values.custom_price) payload.custom_price = Number(values.custom_price);

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/private-courses`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      const response = await res.json();

      if (!res.ok) {
        const msg = response?.message || "Failed to create booking";
        toast.error(msg);
        throw new Error(msg);
      } else {
        toast.success(t("PrivateClasses.toast.createSuccess"));
      }

      return response;
    } catch (error) {
      console.error("createBooking error:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Settle Booking (زر تم)
  const settleBooking = async (id) => {
    setSettlingId(id);
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/private-courses/${id}/settle`,
        {
          method: "POST",
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        }
      );

      const response = await res.json();

      if (!res.ok) {
        if (res.status === 403) {
          toast.error(
            response?.message || t("PrivateClasses.toast.settleForbidden"),
            { autoClose: 5000 }
          );
        } else {
          toast.error(response?.message || "Failed to settle booking");
        }
        throw new Error(response?.message || "Failed to settle booking");
      } else {
        toast.success(
          response?.message || t("PrivateClasses.toast.settleSuccess"),
          { autoClose: 4000 }
        );

        // Update booking state locally
        setData((prev) =>
          prev
            ? prev.map((item) =>
                item.id === id
                  ? {
                      ...item,
                      status: "completed",
                      is_settled: true,
                      settled_at: response?.data?.settled_at || new Date().toISOString(),
                      settled_by_name: response?.data?.settled_by_name || "Admin",
                    }
                  : item
              )
            : prev
        );

        // Update stats
        setMetaStats((prev) => ({
          ...prev,
          completed_count: (prev?.completed_count || 0) + 1,
          pending_count: Math.max(0, (prev?.pending_count || 1) - 1),
        }));
      }

      return response;
    } catch (error) {
      console.error("settleBooking error:", error);
      throw error;
    } finally {
      setSettlingId(null);
    }
  };

  // Regenerate Payment Link
  const generatePaymentLink = async (id) => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/private-courses/${id}/generate-payment-link`,
        {
          method: "POST",
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        }
      );

      const response = await res.json();

      if (!res.ok) {
        toast.error(response?.message || "Failed to regenerate payment link");
        throw new Error(response?.message);
      }

      const payment_url = response?.payment_url || response?.data?.payment_url;
      if (payment_url) {
        setData((prev) =>
          prev
            ? prev.map((item) =>
                item.id === id ? { ...item, payment_url } : item
              )
            : prev
        );
        toast.success(t("PrivateClasses.toast.regenerateSuccess"));
      }
      return payment_url;
    } catch (error) {
      console.error("generatePaymentLink error:", error);
      throw error;
    }
  };

  // Delete Booking
  const deleteData = async (id) => {
    setDeletingId(id);
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/private-courses/${id}`,
        {
          method: "DELETE",
          headers: {
            "Accept-Language": locale,
            authorization: `Bearer ${token}`,
          },
        }
      );

      if (res.ok) {
        setData((prev) => (prev ? prev.filter((item) => item.id !== id) : []));
        toast.success(t("PrivateClasses.toast.deleteSuccess"), {
          position: "top-right",
          autoClose: 3000,
        });
      } else {
        const response = await res.json();
        toast.error(response?.message || "Failed to delete booking");
      }
    } catch (error) {
      console.error("delete booking failed:", error);
    } finally {
      setDeletingId(null);
    }
  };

  // Fetch subjects list strictly requiring stage_id
  const fetchSubjects = async (stage_id = null) => {
    if (!stage_id) return [];
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/private-subjects?stage_id=${stage_id}&per_page=100`,
        {
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        }
      );
      if (!res.ok) throw new Error("Failed to fetch subjects");
      const resData = await res.json();
      return resData.data || [];
    } catch (e) {
      console.error("fetchSubjects error:", e);
      return [];
    }
  };

  const [citiesOptions, setCitiesOptions] = useState([]);
  const [loadingCities, setLoadingCities] = useState(false);

  // Fetch cities from /api/admin/cities
  const fetchCities = async () => {
    setLoadingCities(true);
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/cities`,
        {
          next: { revalidate: 0 },
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        }
      );
      if (!res.ok) throw new Error("Failed to fetch cities");
      const response = await res.json();
      const rawList = response.data || [];
      const formatted = rawList.map((city) => ({
        value: city.name_ar || city.name,
        label: locale === "ar" ? (city.name_ar || city.name) : (city.name_en || city.name || city.name_ar),
        id: city.id,
        name_ar: city.name_ar,
        name_en: city.name_en,
      }));
      setCitiesOptions(formatted);
      return formatted;
    } catch (error) {
      console.error("fetchCities error:", error);
      setCitiesOptions([]);
      return [];
    } finally {
      setLoadingCities(false);
    }
  };

  return {
    data,
    loading,
    getData,
    createBooking,
    settleBooking,
    generatePaymentLink,
    deleteData,
    fetchSubjects,
    citiesOptions,
    loadingCities,
    fetchCities,
    pagination,
    deletingId,
    settlingId,
    metaStats,
    setDeletingId,
  };
};
