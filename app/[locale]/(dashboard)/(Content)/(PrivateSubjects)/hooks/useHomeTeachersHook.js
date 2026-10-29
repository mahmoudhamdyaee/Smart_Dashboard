import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const useHomeTeachersHook = () => {
  const [data, setData] = useState(null);
  const [currentTeacher, setCurrentTeacher] = useState(null);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [teachersSelect, setTeachersSelect] = useState([]);
  const [loadingSelect, setLoadingSelect] = useState(false);
  const [subjectsOptions, setSubjectsOptions] = useState([]);
  const [loadingSubjects, setLoadingSubjects] = useState(false);

  const t = useTranslations();
  const locale = t("locale");
  const router = useRouter();

  // Get Home Teachers list
  const getData = async (search = "", page = 1, stageId = null, privateSubjectId = null, isActive = null) => {
    setLoading(true);
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    try {
      let url = `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/home-teachers?page=${page}&per_page=15`;
      if (search) url += `&search=${encodeURIComponent(search)}`;
      if (stageId) url += `&stage_id=${stageId}`;
      if (privateSubjectId) url += `&private_subject_id=${privateSubjectId}`;
      if (isActive !== null && isActive !== "" && isActive !== undefined) {
        url += `&is_active=${isActive}`;
      }

      const res = await fetch(url, {
        next: { revalidate: 0 },
        headers: {
          "Accept-Language": locale,
          Accept: "application/json",
          authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        throw new Error("Failed to fetch home teachers");
      }

      const response = await res.json();
      setData(response.data || []);
      if (response.meta) {
        setPagination({
          last_page: response.meta.last_page || 1,
          total: response.meta.total || (response.data ? response.data.length : 0),
        });
      }
    } catch (error) {
      console.error("fetch home teachers error:", error);
      toast.error(t("HomeTeachers.toast.fetchError"));
    } finally {
      setLoading(false);
    }
  };

  // Get Teacher by ID for editing
  const getTeacherById = async (id) => {
    setLoading(true);
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/home-teachers/${id}`,
        {
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        }
      );

      if (!res.ok) throw new Error("Failed to fetch teacher details");

      const response = await res.json();
      const teacher = response.data || response;
      setCurrentTeacher(teacher);
      return teacher;
    } catch (error) {
      console.error("getTeacherById error:", error);
      toast.error(t("HomeTeachers.toast.fetchError"));
      return null;
    } finally {
      setLoading(false);
    }
  };

  // Fetch subjects options strictly requiring stage_id
  const fetchSubjectsOptions = async (stage_id = null) => {
    if (!stage_id || (Array.isArray(stage_id) && stage_id.length === 0)) {
      setSubjectsOptions([]);
      return [];
    }

    setLoadingSubjects(true);
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    try {
      const ids = Array.isArray(stage_id) ? stage_id : [stage_id];
      const responses = await Promise.all(
        ids.map((id) =>
          fetch(
            `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/private-subjects?stage_id=${id}&per_page=100`,
            {
              headers: {
                "Accept-Language": locale,
                Accept: "application/json",
                authorization: `Bearer ${token}`,
              },
            }
          ).then((r) => (r.ok ? r.json() : { data: [] }))
        )
      );

      // Merge and deduplicate by subject id
      const mergedMap = new Map();
      responses.forEach((res) => {
        const list = res.data || [];
        list.forEach((sub) => {
          let stageVal = sub.stage_id ? Number(sub.stage_id) : null;
          if (!stageVal && sub.grade_id) {
            const g = Number(sub.grade_id);
            stageVal = g <= 5 ? 1 : g <= 9 ? 2 : 3;
          }
          mergedMap.set(sub.id, {
            value: sub.id,
            label: `${sub.name_ar || sub.name}`,
            raw_name: sub.name_ar || sub.name,
            stage_id: stageVal,
            grade_id: sub.grade_id ? Number(sub.grade_id) : null,
          });
        });
      });

      const formatted = Array.from(mergedMap.values());
      setSubjectsOptions(formatted);
      return formatted;
    } catch (error) {
      console.error("fetchSubjectsOptions error:", error);
      return [];
    } finally {
      setLoadingSubjects(false);
    }
  };

  // Get Teachers for dropdown lookup
  const getTeachersSelect = async ({ stage_id, grade_id, private_subject_id } = {}) => {
    setLoadingSelect(true);
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    try {
      let url = `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/home-teachers/select?`;
      if (stage_id) url += `stage_id=${stage_id}&`;
      if (grade_id) url += `grade_id=${grade_id}&`;
      if (private_subject_id) url += `private_subject_id=${private_subject_id}&`;

      const res = await fetch(url, {
        headers: {
          "Accept-Language": locale,
          Accept: "application/json",
          authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        throw new Error("Failed to fetch teachers lookup");
      }

      const response = await res.json();
      const list = response.data || [];
      setTeachersSelect(list);
      return list;
    } catch (error) {
      console.error("fetch teachers select error:", error);
      return [];
    } finally {
      setLoadingSelect(false);
    }
  };

  // Store new Home Teacher
  const storeTeacher = async (values, redirect = true) => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    try {
      setLoading(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/home-teachers`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(values),
        }
      );
      const response = await res.json();

      if (!res.ok) {
        const msg = response?.message || "Failed to create home teacher";
        toast.error(msg);
        throw new Error(msg);
      } else {
        toast.success(t("HomeTeachers.toast.createSuccess"));
        if (redirect) {
          router.push(`/${locale}/show-home-teachers`);
        }
      }

      return response;
    } catch (error) {
      console.error("storeTeacher error:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Update Home Teacher
  const updateTeacher = async (id, values, redirect = true) => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    try {
      setLoading(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/home-teachers/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(values),
        }
      );
      const response = await res.json();

      if (!res.ok) {
        const msg = response?.message || "Failed to update home teacher";
        toast.error(msg);
        throw new Error(msg);
      } else {
        toast.success(t("HomeTeachers.toast.updateSuccess"));
        if (redirect) {
          router.push(`/${locale}/show-home-teachers`);
        }
      }

      return response;
    } catch (error) {
      console.error("updateTeacher error:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Delete Home Teacher
  const deleteTeacher = async (id) => {
    setDeletingId(id);
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/home-teachers/${id}`,
        {
          method: "DELETE",
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        }
      );

      if (res.ok) {
        setData((prev) => (prev ? prev.filter((item) => item.id !== id) : []));
        toast.success(t("HomeTeachers.toast.deleteSuccess"));
      } else {
        const response = await res.json();
        toast.error(response?.message || t("HomeTeachers.toast.deleteError"));
      }
    } catch (error) {
      console.error("delete teacher error:", error);
      toast.error(t("HomeTeachers.toast.deleteError"));
    } finally {
      setDeletingId(null);
    }
  };

  return {
    data,
    currentTeacher,
    loading,
    deletingId,
    pagination,
    teachersSelect,
    loadingSelect,
    subjectsOptions,
    loadingSubjects,
    getData,
    getTeacherById,
    fetchSubjectsOptions,
    getTeachersSelect,
    storeTeacher,
    updateTeacher,
    deleteTeacher,
  };
};
