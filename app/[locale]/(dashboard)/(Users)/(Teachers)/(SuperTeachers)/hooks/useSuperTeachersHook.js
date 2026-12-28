import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useState } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const useSuperTeachersHook = () => {
  const [data, setData] = useState(null);
  const [gradesOptions, setGradesOptions] = useState([]);
  const [loadingGrades, setLoadingGrades] = useState(false);

  const [coursesOptions, setCoursesOptions] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(false);

  const [currentData, setCurrentData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);

  const token = localStorage.getItem("token");

  const t = useTranslations();
  const locale = t("locale");
  const router = useRouter();

  //   Get Data
  async function getData(locale, searchQuery = "", page = 1, trashed = null) {
    setLoading(true);
    try {
      let url = `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/teachers?search=${encodeURIComponent(searchQuery)}&page=${page}`;
      if (trashed) {
        url += `&trashed=${encodeURIComponent(trashed)}`;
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
        },
      );

      if (!res.ok) {
        throw new Error("Failed to fetch data");
      }

      const data = await res.json();

      setData(data.data);
      setPagination({ last_page: data.meta.last_page, total: data.meta.total });
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  // Fetch all grades
  const fetchGrades = async (locale) => {
    try {
      setLoadingGrades(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/grades`,
        {
          headers: {
            "Accept-Language": locale,
            authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        },
      );

      if (!res.ok) {
        throw new Error("Failed to fetch grades");
      }

      const response = await res.json();
      const resData = response.data || [];

      setGradesOptions(
        resData.map((grade) => ({
          value: grade.id,
          label: grade.name,
        })),
      );
    } catch (error) {
      console.error("Error fetching grades:", error);
    } finally {
      setLoadingGrades(false);
    }
  };

  // Fetch courses by grade_id and optional type
  const fetchCoursesByGrade = async (gradeId, locale, type = null) => {
    if (!gradeId) {
      setCoursesOptions([]);
      return;
    }
    if ((gradeId == "11" || gradeId == "12") && !type) {
      setCoursesOptions([]);
      return;
    }
    try {
      setLoadingCourses(true);
      let url = "";
      if ((gradeId == "11" || gradeId == "12") && type) {
        url = `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/grades/${gradeId}/${type}`;
      } else {
        url = `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/grades/${gradeId}/courses`;
      }

      const res = await fetch(url, {
        headers: {
          "Accept-Language": locale,
          Accept: "application/json",
          authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        throw new Error("Failed to fetch courses by grade");
      }

      const response = await res.json();
      const resData = response.data || [];

      setCoursesOptions(
        resData.map((course) => ({
          value: course.id,
          label: course.name,
        })),
      );
    } catch (error) {
      console.error("Error fetching courses by grade:", error);
    } finally {
      setLoadingCourses(false);
    }
  };

  useEffect(() => {
    fetchGrades(locale);
  }, []);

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
            "Accept-Language": locale,
          },
        },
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
    formData.append("bio_ar", values["bio_ar"] ?? "");
    formData.append("bio_en", values["bio_en"] ?? "");
    formData.append("description_ar", values["description_ar"] ?? "");
    formData.append("description_en", values["description_en"] ?? "");
    formData.append("years_of_experience", values["years_of_experience"] ?? "");
    formData.append("video_profit_rate", values["video_profit_rate"] ?? "");
    formData.append(
      "gender",
      values["gender"]?.value ?? values["gender"] ?? "",
    );
    formData.append("type", "recorded_course");
    if (values["payment_link"]) {
      formData.append("payment_link", values["payment_link"]);
    }
    if (values["payment_method"]) {
      formData.append("payment_method", values["payment_method"]);
    }

    // course_ids
    if (values["course_ids"]) {
      values["course_ids"].forEach((course, index) => {
        const id = course?.value ?? course;
        formData.append(`course_ids[${index}]`, id);
      });
    }

    // grades
    // if (values["grade_id"]?.value) {
    //   formData.append("grades[0]", values["grade_id"].value);
    // }

    if (
      values["image"] &&
      values["image"].length > 0 &&
      typeof values["image"] !== "string"
    ) {
      formData.append("image", values["image"][0]);
    }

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
        },
      );
      const data = await res.json();

      if (!res.ok) {
        if (data?.message) {
          toast.error(data?.message);
          throw Error(data?.message);
        }
      } else {
        router.push(`/${locale}/show-super-teachers`);
        return data;
      }
    } catch (error) {
      console.log(error);
    } finally {
      getData(locale, "", page);
      setLoading(false);
    }
  };

  // Edit Data
  const EditData = async (id, values, locale) => {
    const formData = new FormData();
    formData.append("name", values["name"] ?? "");
    formData.append("email", values["email"] ?? "");
    if (values["password"]) {
      formData.append("password", values["password"]);
    }
    formData.append("phone", values["phone"] ?? "");
    formData.append("bio_ar", values["bio_ar"] ?? "");
    formData.append("bio_en", values["bio_en"] ?? "");
    formData.append("description_ar", values["description_ar"] ?? "");
    formData.append("description_en", values["description_en"] ?? "");
    formData.append("years_of_experience", values["years_of_experience"] ?? "");
    formData.append("video_profit_rate", values["video_profit_rate"] ?? "");
    formData.append(
      "gender",
      values["gender"]?.value ?? values["gender"] ?? "",
    );
    formData.append("type", "recorded_course");
    formData.append("payment_link", values["payment_link"] ?? "");
    formData.append("payment_method", values["payment_method"] ?? "");

    // course_ids
    if (values["course_ids"]) {
      values["course_ids"].forEach((course, index) => {
        const id = course?.value ?? course;
        formData.append(`course_ids[${index}]`, id);
      });
    }
    else{
      formData.append("course_ids", []);
    }

    // grades
    // if (values["grade_id"]?.value) {
    //   formData.append("grades[0]", values["grade_id"].value);
    // }

    if (
      values["image"] &&
      values["image"].length > 0 &&
      typeof values["image"] !== "string"
    ) {
      formData.append("image", values["image"][0]);
    }

    try {
      setLoading(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/teachers/${id}?_method=PUT`,
        {
          body: formData,
          method: "POST",
          headers: {
            "Accept-Language": locale,
            authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        },
      );
      const data = await res.json();

      if (!res.ok) {
        if (data?.message) {
          toast.error(data?.message);
          throw Error(data?.message);
        }
      }

      toast.success(t("SuperTeachers.toast.update"));

      router.push(`/${locale}/show-super-teachers`);
      return data;
    } catch (error) {
      console.error("Error updating teacher:", error);
    } finally {
      getData(locale, "", page);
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
        },
      );

      if (res.ok) {
        setData((prev) => prev.filter((data) => data.id !== id));
        toast.success(t("SuperTeachers.toast.delete"));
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
        },
      );
      const result = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(result?.message || t("Teachers.restoreError"));
        return false;
      }
      toast.success(result?.message || t("Teachers.restoreSuccess"));
      return true;
    } catch (error) {
      console.error("Restore failed:", error);
      toast.error(t("Teachers.restoreError"));
      return false;
    } finally {
      setDeletingId(null);
    }
  }
  // login Data
  async function loginAsTeacher(phone, password) {
    const redirectUrl = `${process.env.NEXT_PUBLIC_Main_SITE_URL}/${locale}/profile?phone=${phone}&password=${password}`;
    window.open(redirectUrl, "_blank");
    setDeletingId(null);
  }

  const [clearingBalance, setClearingBalance] = useState(false);

  // Clear Single Teacher Balance
  async function clearSingleTeacherBalance(id, password, metadata = {}) {
    setClearingBalance(true);
    try {
      const payload = { password };
      if (metadata?.academic_year) payload.academic_year = metadata.academic_year;
      if (metadata?.term_id) payload.term_id = metadata.term_id;
      if (metadata?.period_label) payload.period_label = metadata.period_label;
      if (metadata?.notes) payload.notes = metadata.notes;

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/teachers/${id}/clear-balance`,
        {
          method: "POST",
          headers: {
            authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "Accept-Language": locale,
            Accept: "application/json",
          },
          body: JSON.stringify(payload),
        },
      );
      const result = await res.json();
      if (res.ok) {
        toast.success(result.message);
        getData(locale, "", page);
        return { success: true };
      } else {
        toast.error(result.message);
        return { success: false, message: result.message };
      }
    } catch (err) {
      console.error(err);
      toast.error("حدث خطأ أثناء تصفير رصيد المدرس");
      return { success: false, message: err.message };
    } finally {
      setClearingBalance(false);
    }
  }

  // Clear All Recorded Teachers Balances
  async function clearAllRecordedBalances(password, metadata = {}) {
    setClearingBalance(true);
    try {
      const payload = { password };
      if (metadata?.academic_year) payload.academic_year = metadata.academic_year;
      if (metadata?.term_id) payload.term_id = metadata.term_id;
      if (metadata?.period_label) payload.period_label = metadata.period_label;
      if (metadata?.notes) payload.notes = metadata.notes;

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/teachers/clear-recorded-balances`,
        {
          method: "POST",
          headers: {
            authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "Accept-Language": locale,
            Accept: "application/json",
          },
          body: JSON.stringify(payload),
        },
      );
      const result = await res.json();
      if (res.ok) {
        toast.success(result.message);
        getData(locale, "", page);
        return { success: true };
      } else {
        toast.error(result.message);
        return { success: false, message: result.message };
      }
    } catch (err) {
      console.error(err);
      toast.error("حدث خطأ أثناء تصفير أرصدة مدرسين الكورسات المسجلة");
      return { success: false, message: err.message };
    } finally {
      setClearingBalance(false);
    }
  }

  return {
    pagination,
    data,
    deletingId,
    loading,
    clearingBalance,
    storeData,
    EditData,
    deleteData,
    restoreData,
    currentData,
    getCurrentData,
    gradesOptions,
    coursesOptions,
    setCoursesOptions,
    fetchGrades,
    fetchCoursesByGrade,
    loadingGrades,
    loadingCourses,
    getData,
    page,
    setPage,
    loginAsTeacher,
    clearSingleTeacherBalance,
    clearAllRecordedBalances,
  };
};
