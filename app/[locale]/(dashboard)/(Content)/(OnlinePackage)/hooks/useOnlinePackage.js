import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
const PER_PAGE = 15;

export const useOnlinePackageHook = () => {
  const [data, setData] = useState([]);
  const [currentData, setCurrentData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [gradesOptions, setGradesOptions] = useState([]);
  const [allGradeOptions, setAllGradeOptions] = useState([]);
  const [coursesOptions, setCoursesOptions] = useState([]);
  const [loadingGrades, setLoadingGrades] = useState(false);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [pagination, setPagination] = useState(null);

  const token = localStorage.getItem("token");
  const t = useTranslations();
  const locale = t("locale");
  const router = useRouter();

  async function getData(
    search = "",
    page = 1,
    typeValue,
    gradeId,
    courseId,
    weekDayValue
  ) {
    setLoading(true);
    try {
      const res = await fetch(
        `${
          process.env.NEXT_PUBLIC_BACKEND_BASE_URL
        }/api/admin/online-packages?search=${search}&page=${page}&per_page=${PER_PAGE}${
        (typeValue !== "null" && typeValue) ? `&type=${typeValue}` : ""
        }${gradeId ? `&grade_id=${gradeId}` : ""}${
          courseId ? `&course_id=${courseId}` : ""
        }${weekDayValue ? `&week_day=${weekDayValue}` : ""}`,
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

      setData(response.data.data);
      setPagination({
        last_page: response.data.meta.last_page,
        total: response.data.meta.total,
      });
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  // Delete Data
  async function deleteData(id) {
    setDeletingId(id);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/online-packages/${id}`,
        {
          method: "DELETE",
          headers: { authorization: `Bearer ${token}` },
        }
      );

      const data = await res.json();
      if (res.ok) {
        setData((prev) => prev.filter((item) => item.id !== id));
        toast.success(data?.message || t("OnlinePackage.toast.deleteSuccess"));
      } else {
        toast.error(data?.message || "Deletion failed");
      }
    } catch (error) {
      console.error("Deletion failed:", error);
      toast.error("An error occurred during deletion");
    } finally {
      setDeletingId(null);
    }
  }

  async function getCurrentData(id) {
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/online-packages/${id}`,
        {
          next: { revalidate: 0 },
          headers: {
            "Accept-Language": locale,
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

  // Fetch Grades
  const fetchGrades = async (stageId) => {
    try {
      setLoadingGrades(true);
      // Clear previous options to avoid flickering/mismatched data
      setGradesOptions([]);
      setCoursesOptions([]);

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/grades`,
        {
          headers: {
            "Accept-Language": locale,
            authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      if (!res.ok) {
        throw new Error("Failed to fetch grades");
      }

      const response = await res.json();
      const allGradeOptions = response.data.map((grade) => ({
        value: grade.id,
        label: grade.name,
      }));
      setAllGradeOptions(allGradeOptions);
      if (!stageId) {
        return;
      }
      const filteredGrades = response.data
        .filter((grade) => {
          if (stageId === 1) return grade.id >= 1 && grade.id <= 5;
          if (stageId === 2) return grade.id >= 6 && grade.id <= 9;
          if (stageId === 3) return grade.id >= 10 && grade.id <= 12;
          return false;
        })
        .map((grade) => ({
          value: grade.id,
          label: grade.name,
        }));

      setGradesOptions(filteredGrades);
    } catch (error) {
      console.error("Error fetching grades:", error);
    } finally {
      setLoadingGrades(false);
    }
  };

  // Fetch courses by grades
  const fetchCoursesByGrades = async (gradeId) => {
    if (!gradeId) {
      setCoursesOptions([]);
      return;
    }
    try {
      setLoadingCourses(true);
      setCoursesOptions([]);

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/grades/${gradeId}/courses`,
        {
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        }
      );

      if (!res.ok) {
        throw new Error("Failed to fetch courses by grades");
      }

      const response = await res.json();

      setCoursesOptions(
        response.data.map((course) => ({
          value: course.id,
          label: course.name,
        }))
      );
    } catch (error) {
      console.error("Error fetching courses by grades:", error);
    } finally {
      setLoadingCourses(false);
    }
  };

  const storeData = async (values) => {
    const formData = new FormData();
    formData.append("type", values["type"]);
    formData.append("name", values["description"]);
    formData.append("price", values["price"]);
    formData.append("price_after_discount", values["price_after_discount"]);
    formData.append("description", values["description"]);
    formData.append("grade_id", values["grade_id"]);
    formData.append("stage_id", values["stage_id"]);
    formData.append("term_id", values["term_id"]);
    formData.append("course_id", values["course_id"]);
    formData.append("from_time", values["from_time"]);
    formData.append("to_time", values["to_time"]);
    formData.append("week_day", values["week_day"]);
    formData.append("number_of_sessions", values["number_of_sessions"]);
    formData.append("specialty", values["specialty"] ?? "Scientific");
    formData.append("email", values["email"]);
    formData.append("is_active", values["is_active"] ? 1 : 0);
    if (values["type"] === "multiple") {
      formData.append("limited_users", values["limited_users"]);
      formData.append("gender", values["gender"]);
    }
    try {
      setIsPending(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/online-packages`,
        {
          body: formData,
          method: "POST",
          headers: {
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
        throw new Error("Failed to store online packages");
      } else {
        router.push(`show-online-packages`);
        toast.success(data?.message);
      }
      return data;
    } catch (error) {
      console.log(error);
    } finally {
      setIsPending(false);
    }
  };

  // Edit Data
  const EditData = async (id, values, searchParams) => {
    const formData = new FormData();
    formData.append("type", values["type"] ?? "single");
    formData.append("name", values["description"] ?? "");
    formData.append("price", values["price"] ?? "");
    formData.append(
      "price_after_discount",
      values["price_after_discount"] ?? ""
    );
    formData.append("description", values["description"] ?? "");
    formData.append("grade_id", values["grade_id"] ?? "");
    formData.append("stage_id", values["stage_id"] ?? "");
    formData.append("term_id", values["term_id"] ?? "");
    formData.append("course_id", values["course_id"] ?? "");
    formData.append("from_time", values["from_time"] ?? "");
    formData.append("to_time", values["to_time"] ?? "");
    formData.append("week_day", values["week_day"] ?? "");
    formData.append("number_of_sessions", values["number_of_sessions"] ?? "");
    formData.append("specialty", values["specialty"] ?? "Scientific");
    formData.append("email", values["email"] ?? "");
    formData.append("is_active", values["is_active"] ? 1 : 0);
    if (values["type"] === "multiple") {
      formData.append("limited_users", values["limited_users"]);
      formData.append("gender", values["gender"]);
    }
    formData.append("_method", "PUT");

    try {
      setIsPending(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/online-packages/${id}`,
        {
          body: formData,
          method: "POST",
          headers: {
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
        throw new Error("Failed to update online packages");
      } else {
        router.push(`/${locale}/show-online-packages?${new URLSearchParams(searchParams).toString()}`);
        toast.success(data?.message);
      }
      return data;
    } catch (error) {
      console.log(error);
    } finally {
      setIsPending(false);
    }
  };

  const duplicatePackage = async (id, times) => {
    try {
      setIsPending(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/duplicate/online-packages/${id}/${times}`,
        {
          method: "POST",
          headers: {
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
        throw new Error("Failed to update online packages");
      } else {
        router.push(`/${locale}/show-online-packages`);
        toast.success(data?.message);
        return true;
      }
    } catch (error) {
      console.log(error);
    } finally {
      setIsPending(false);
    }
  };

  const duplicatePackagesToGrade = async (fromGradeId, toGradeId) => {
    try {
      setIsPending(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/duplicate-grade/online-packages/${fromGradeId}/${toGradeId}`,
        {
          method: "POST",
          headers: {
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
        throw new Error("Failed to update online packages");
      } else {
        toast.success(data?.message);
        return true;
      }
    } catch (error) {
      console.log(error);
    } finally {
      setIsPending(false);
    }
  };

  async function deletePackagesInGrade(gradeId) {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/remove-grade/online-packages/${gradeId}`,
        {
          method: "DELETE",
          headers: { authorization: `Bearer ${token}` },
        }
      );

      const data = await res.json();
      if (res.ok) {
        toast.success(data?.message || t("OnlinePackage.toast.deleteSuccess"));
        return true;
      } else {
        toast.error(data?.message || "Deletion failed");
        return false;
      }
    } catch (error) {
      console.error("Deletion failed:", error);
      toast.error("An error occurred during deletion");
    } finally {
      setDeletingId(null);
    }
  }

  const duplicatePackagesCourse = async (from_course, to_course,grade_id) => {
    const formData = new FormData();
    formData.append("from_course", from_course);
    formData.append("to_course", to_course);
    formData.append("grade_id", grade_id);
    try {
      setIsPending(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/duplicate-course/online-packages`,
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );
      const data = await res.json();
      if (!res.ok) {
        if (data?.message) {
          toast.error(data?.message);
          throw Error(data?.message);
        }
        throw new Error("Failed to update online packages");
      } else {
        toast.success(data?.message);
        return true;
      }
    } catch (error) {
      console.log(error);
    } finally {
      setIsPending(false);
    }
  };

    async function deletePackageCourse(courseId, gradeId) {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/remove-course/online-packages/${courseId}/${gradeId}`,
        {
          method: "DELETE",
          headers: { authorization: `Bearer ${token}` },
        }
      );

      const data = await res.json();
      if (res.ok) {
        toast.success(data?.message || t("OnlinePackage.toast.deleteSuccess"));
        return true;
      } else {
        toast.error(data?.message || "Deletion failed");
        return false;
      }
    } catch (error) {
      console.error("Deletion failed:", error);
      toast.error("An error occurred during deletion");
    } finally {
      setDeletingId(null);
    }
  }

  return {
    data,
    loading,
    getData,
    deleteData,
    deletingId,
    pagination,
    storeData,
    currentData,
    gradesOptions,
    allGradeOptions,
    coursesOptions,
    loadingGrades,
    loadingCourses,
    fetchGrades,
    fetchCoursesByGrades,
    setCoursesOptions,
    setGradesOptions,
    isPending,
    EditData,
    getCurrentData,
    duplicatePackage,
    deletePackagesInGrade,
    duplicatePackagesToGrade,
    deletePackageCourse,
    duplicatePackagesCourse,
  };
};
