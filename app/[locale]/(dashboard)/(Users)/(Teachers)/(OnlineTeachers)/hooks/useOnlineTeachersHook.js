import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useState } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const useOnlineTeachersHook = () => {
  const [data, setData] = useState(null);
  const [uniqueCourseNames, setUniqueCourseNames] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(false);

  const [gradesOptions, setGradesOptions] = useState([]);
  const [loadingGrades, setLoadingGrades] = useState(false);

  const [currentData, setCurrentData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);

  const [settlements, setSettlements] = useState([]);
  const [settlementsPagination, setSettlementsPagination] = useState({});
  const [settlementsPage, setSettlementsPage] = useState(1);
  const [settlementOptions, setSettlementOptions] = useState({
    percentage_55: 0,
    percentage_45: 0,
  });

  const token = localStorage.getItem("token");

  const t = useTranslations();
  const locale = t("locale");
  const router = useRouter();

  //   Get Data
  async function getData(locale, searchQuery = "", page = 1, per_page = 15) {
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/online-teachers?search=${searchQuery}&page=${page}&per_page=${per_page}`,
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

  const fetchUniqueCourseNames = async (locale) => {
    try {
      setLoadingCourses(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/online-courses/unique-names`,
        {
          headers: {
            "Accept-Language": locale,
            authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        },
      );

      if (!res.ok) {
        throw new Error("Failed to fetch unique course names");
      }

      const response = await res.json();
      setUniqueCourseNames(
        response.data.map((course) => ({
          value: course.name,
          label: course.name,
        })),
      );
    } catch (error) {
      console.error("Error fetching unique course names:", error);
    } finally {
      setLoadingCourses(false);
    }
  };

  // Fetch grades by course name
  const fetchGradesByCourse = async (courseName, locale) => {
    try {
      setLoadingGrades(true);

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/grades/online-course?course_name=${courseName}`,
        {
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        },
      );

      if (!res.ok) {
        throw new Error("Failed to fetch grades by course");
      }

      const response = await res.json();

      setGradesOptions(
        response.data.map((grade) => ({
          value: grade.id,
          label: grade.name,
        })),
      );
    } catch (error) {
      console.error("Error fetching grades by course:", error);
    } finally {
      setLoadingGrades(false);
    }
  };

  useEffect(() => {
    fetchUniqueCourseNames(locale);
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
            "Accept-Language": locale,
            Accept: "application/json",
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
    formData.append("years_of_experience", values["years_of_experience"] ?? "");
    // formData.append("salary", values["salary"] ?? "");
    formData.append("video_profit_rate", values["video_profit_rate"] ?? "");
    formData.append("course_name", values["course_name"].value ?? "");
    values["grade_salary"]?.forEach((entry, index) => {
      formData.append(`grade_salary[${index}][grade_id]`, entry.grade_id);
      formData.append(`grade_salary[${index}][salary]`, entry.salary);
      formData.append(
        `grade_salary[${index}][teacher_salary]`,
        entry.teacher_salary,
      );
    });

    formData.append("type", "online_course");
    values["grades"]?.map((grade) => formData.append("grades[]", grade.value));
    if (values["supervised_teachers"] && Array.isArray(values["supervised_teachers"])) {
      values["supervised_teachers"].forEach((teacherId) => {
        formData.append("supervised_teachers[]", teacherId);
      });
    }
    formData.append("image", values["image"][0] ?? "");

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
      }

      router.push(`show-online-teachers`);
      return data;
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
    // Only append password if it has a value
    if (values["password"] && values["password"].trim() !== "") {
      formData.append("password", values["password"]);
    }
    formData.append("years_of_experience", values["years_of_experience"] ?? "");
    values["grade_salary"]?.forEach((entry, index) => {
      formData.append(`grade_salary[${index}][grade_id]`, entry.grade_id);
      formData.append(`grade_salary[${index}][salary]`, entry.salary);
      formData.append(
        `grade_salary[${index}][teacher_salary]`,
        entry.teacher_salary ?? "",
      );
    });

    formData.append("phone", values["phone"] ?? "");
    formData.append("video_profit_rate", values["video_profit_rate"] ?? "");
    formData.append("course_name", values["course_name"]?.value ?? "");
    formData.append("type", "online_course");

    values["grades"]?.map((grade) => formData.append("grades[]", grade.value));
    if (values["supervised_teachers"] && Array.isArray(values["supervised_teachers"])) {
      values["supervised_teachers"].forEach((teacherId) => {
        formData.append("supervised_teachers[]", teacherId);
      });
    }
    if (values["image"] && values["image"].length > 0) {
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
            authorization: `Bearer ${token}`,
            "Accept-Language": locale,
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

      toast.success(t("onlineTeacher.toast.update"), {
        position: "top-right",
        autoClose: 3000,
      });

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
          headers: {
            authorization: `Bearer ${token}`,
            "Accept-Language": locale,
          },
        },
      );

      if (res.ok) {
        setData((prev) => prev.filter((data) => data.id !== id));
        toast.success(t("onlineTeacher.toast.delete"), {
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
  // login Data
  async function loginAsTeacher(phone, password) {
    const redirectUrl = `${process.env.NEXT_PUBLIC_Main_SITE_URL}/${locale}/profile?phone=${phone}&password=${password}`;
    window.open(redirectUrl, "_blank");
    setDeletingId(null);
  }

  // useEffect(() => {
  //   getData(locale);
  // }, [locale, page]);

  // Inside useOnlineTeachersHook

  // GET /api/admin/teachers/settlement-account
  async function fetchSettlementAccounts(
    page = 1,
    searchQuery = "",
    fromDateQuery = "",
    toDateQuery = "",
  ) {
    setLoading(true);
    try {
      // Build query parameters
      let queryParams = `page=${page}`;

      if (searchQuery) {
        queryParams += `&name=${encodeURIComponent(searchQuery)}`;
      }

      if (fromDateQuery) {
        queryParams += `&from_date=${fromDateQuery}`;
      }

      if (toDateQuery) {
        queryParams += `&to_date=${toDateQuery}`;
      }

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/teachers/settlement-account?${queryParams}`,
        {
          headers: {
            authorization: `Bearer ${token}`,
            Accept: "application/json",
            "Accept-Language": locale,
          },
        },
      );
      const result = await res.json();
      if (res.ok) {
        setSettlements(result.data);
        setSettlementsPagination(result.meta);
        setSettlementOptions(result.options);
      }
    } catch (err) {
      console.error("Settlement fetch failed:", err);
    } finally {
      setLoading(false);
    }
  }

  // POST /api/admin/teachers/settlement (settle all)
  async function settleAllAccounts(searchQuery, fromDateQuery, toDateQuery) {
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/teachers/settlement`,
        {
          method: "POST",
          headers: {
            authorization: `Bearer ${token}`,
            "Accept-Language": locale,
            Accept: "application/json",
          },
        },
      );
      const result = await res.json();
      if (res.ok) {
        toast.success(t("settlements.toast.success"));
        fetchSettlementAccounts(
          settlementsPage,
          searchQuery,
          fromDateQuery,
          toDateQuery,
        );
      } else {
        toast.error(result.message || t("settlements.toast.failed"));
      }
    } catch (err) {
      toast.error(t("settlements.toast.failed"));
    } finally {
      setLoading(false);
    }
  }
  async function settleOneAccount(id, searchQuery, fromDateQuery, toDateQuery) {
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/teachers/single-settlement/${id}`,
        {
          method: "POST",
          headers: {
            authorization: `Bearer ${token}`,
            "Accept-Language": locale,
            Accept: "application/json",
          },
        },
      );
      const result = await res.json();
      if (res.ok) {
        toast.success(result.message || t("settlements.toast.success"));
        fetchSettlementAccounts(
          settlementsPage,
          searchQuery,
          fromDateQuery,
          toDateQuery,
        );
      } else {
        toast.error(result.message || t("settlements.toast.failed"));
      }
    } catch (err) {
      toast.error(t("settlements.toast.failed"));
    } finally {
      setLoading(false);
    }
  }

  // Clear All Online Teachers Balances
  // async function clearAllOnlineBalances() {
  //   setLoading(true);
  //   try {
  //     const res = await fetch(
  //       `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/teachers/clear-online-balances`,
  //       {
  //         method: "POST",
  //         headers: {
  //           authorization: `Bearer ${token}`,
  //           "Accept-Language": locale,
  //           Accept: "application/json",
  //         },
  //       }
  //     );
  //     const result = await res.json();
  //     if (res.ok) {
  //       toast.success(result.message);
  //       getData(locale, "", page);
  //     } else {
  //       toast.error(result.message);
  //     }
  //   } catch (err) {
  //     console.error(err);
  //     toast.error("حدث خطأ أثناء تصفير أرصدة المدرسين الأونلاين");
  //   } finally {
  //     setLoading(false);
  //   }
  // }

  // // Clear Single Teacher Balance
  // async function clearSingleTeacherBalance(id) {
  //   setLoading(true);
  //   try {
  //     const res = await fetch(
  //       `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/teachers/${id}/clear-balance`,
  //       {
  //         method: "POST",
  //         headers: {
  //           authorization: `Bearer ${token}`,
  //           "Accept-Language": locale,
  //           Accept: "application/json",
  //         },
  //       }
  //     );
  //     const result = await res.json();
  //     if (res.ok) {
  //       toast.success(result.message);
  //       getData(locale, "", page);
  //     } else {
  //       toast.error(result.message);
  //     }
  //   } catch (err) {
  //     console.error(err);
  //     toast.error("حدث خطأ أثناء تصفير رصيد المدرس");
  //   } finally {
  //     setLoading(false);
  //   }
  // }

  return {
    fetchSettlementAccounts,
    settlementOptions,
    settlements,
    settleAllAccounts,
    settlementsPagination,
    settlementsPage,
    setSettlementsPage,
    pagination,
    data,
    deletingId,
    loading,
    storeData,
    EditData,
    deleteData,
    currentData,
    getCurrentData,
    uniqueCourseNames,
    gradesOptions,
    fetchGradesByCourse,
    loadingGrades,
    loadingCourses,
    getData,
    page,
    setPage,
    loginAsTeacher,
    settleOneAccount,
    // clearAllOnlineBalances,
    // clearSingleTeacherBalance,
  };
};
