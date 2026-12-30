import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const useOnlineTeachersHook = () => {
  const [data, setData] = useState(null);
  const [gradesOptions, setGradesOptions] = useState([]);
  const [loadingGrades, setLoadingGrades] = useState(false);

  const [coursesOptions, setCoursesOptions] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const coursesRequestRef = useRef(0);
  const [gradeCoursesMap, setGradeCoursesMap] = useState({});
  const [loadingGradeCourses, setLoadingGradeCourses] = useState({});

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
  const [teachersList, setTeachersList] = useState([]);

  const token = localStorage.getItem("token");

  const t = useTranslations();
  const locale = t("locale");
  const router = useRouter();

  //   Get Data
  async function getData(
    locale,
    searchQuery = "",
    page = 1,
    per_page = 15,
    grade_id = null,
    course_id = null,
    course_names = [],
    trashed = null
  ) {
    setLoading(true);
    try {
      let url = `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/online-teachers?search=${encodeURIComponent(
        searchQuery
      )}&page=${page}&per_page=${per_page}`;

      if (grade_id) {
        url += `&grade_id=${grade_id}`;
      }
      if (course_id) {
        url += `&course_id=${course_id}`;
      }
      if (Array.isArray(course_names) && course_names.length > 0) {
        course_names.forEach((name) => {
          if (name) {
            url += `&course_names[]=${encodeURIComponent(name)}`;
          }
        });
      } else if (typeof course_names === "string" && course_names.trim()) {
        url += `&course_names[]=${encodeURIComponent(course_names.trim())}`;
      }
      if (trashed) {
        url += `&trashed=${encodeURIComponent(trashed)}`;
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
  const fetchGrades = async () => {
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

  // Fetch courses by grade
  const fetchCoursesByGrade = async (gradeId) => {
    const requestId = ++coursesRequestRef.current;
    if (!gradeId) {
      setCoursesOptions([]);
      setLoadingCourses(false);
      return [];
    }
    try {
      setLoadingCourses(true);
      setCoursesOptions([]);

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/online-grades/${gradeId}/courses`,
        {
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        }
      );

      if (!res.ok) {
        throw new Error("Failed to fetch courses by grade");
      }

      const response = await res.json();
      const resData = response.data || [];

      const options = resData.map((course) => ({
        value: course.id,
        label: course.name,
      }));
      if (requestId === coursesRequestRef.current) {
        setCoursesOptions(options);
      }
      return options;
    } catch (error) {
      console.error("Error fetching courses by grade:", error);
      if (requestId === coursesRequestRef.current) {
        setCoursesOptions([]);
      }
      return [];
    } finally {
      if (requestId === coursesRequestRef.current) {
        setLoadingCourses(false);
      }
    }
  };

  // Fetch courses map for a specific grade (to resolve (course_name, grade_id) -> course_id)
  const fetchCoursesMapForGrade = async (gradeId) => {
    if (!gradeId) return [];
    const key = String(gradeId);
    if (gradeCoursesMap[key]) return gradeCoursesMap[key];
    try {
      setLoadingGradeCourses((prev) => ({ ...prev, [key]: true }));
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/online-grades/${gradeId}/courses`,
        {
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        },
      );
      if (!res.ok) throw new Error("Failed to fetch courses for grade");
      const response = await res.json();
      const resData = response.data || [];
      setGradeCoursesMap((prev) => ({ ...prev, [key]: resData }));
      return resData;
    } catch (error) {
      console.error("Error fetching courses map for grade:", error);
      return [];
    } finally {
      setLoadingGradeCourses((prev) => ({ ...prev, [key]: false }));
    }
  };

  // Fetch unique course names
  const fetchUniqueCourses = async () => {
    const requestId = ++coursesRequestRef.current;
    try {
      setLoadingCourses(true);
      setCoursesOptions([]);
      const url = `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/online-courses/unique-names`;
      const res = await fetch(url, {
        headers: {
          "Accept-Language": locale,
          Accept: "application/json",
          authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        throw new Error("Failed to fetch unique course names");
      }

      const response = await res.json();
      const resData = response.data || [];

      const options = resData.map((item) => ({
        value: item.name,
        label: item.name,
      }));
      if (requestId === coursesRequestRef.current) {
        setCoursesOptions(options);
      }
      return options;
    } catch (error) {
      console.error("Error fetching unique course names:", error);
      if (requestId === coursesRequestRef.current) {
        setCoursesOptions([]);
      }
      return [];
    } finally {
      if (requestId === coursesRequestRef.current) {
        setLoadingCourses(false);
      }
    }
  };

  useEffect(() => {
    fetchGrades();
    fetchUniqueCourses();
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
    formData.append("type", "online_course");
    if (values["payment_link"]) {
      formData.append("payment_link", values["payment_link"]);
    }
    if (values["payment_method"]) {
      formData.append("payment_method", values["payment_method"]);
    }
    const genderVal = values["gender"]?.value ?? values["gender"] ?? "";
    if (genderVal) {
      formData.append("gender", genderVal);
    }

    /*
    // course_ids (old payload format commented out)
    if (values["course_ids"] && values["course_ids"].length > 0) {
      values["course_ids"].forEach((course, index) => {
        const id = course?.value ?? course?.id ?? course;
        formData.append(`course_ids[${index}]`, id);
      });
    }
    */

    // course_names: Array of strings
    if (values["course_names"] && Array.isArray(values["course_names"])) {
      values["course_names"].forEach((course, index) => {
        const name =
          typeof course === "object"
            ? course?.value || course?.label || course?.name
            : course;
        if (name) {
          formData.append(`course_names[${index}]`, name);
        }
      });
    }

    // grade_salary
    if (values["grade_salary"] && Array.isArray(values["grade_salary"])) {
      values["grade_salary"].forEach((entry, index) => {
        const gradeId = entry.grade_id ?? entry.gradeId ?? entry.value ?? "";
        const salary =
          entry.salary !== "" &&
          entry.salary !== null &&
          entry.salary !== undefined
            ? entry.salary
            : 0;
        const teacherSalary =
          entry.teacher_salary !== "" &&
          entry.teacher_salary !== null &&
          entry.teacher_salary !== undefined
            ? entry.teacher_salary
            : 0;
        formData.append(`grade_salary[${index}][grade_id]`, gradeId);
        formData.append(`grade_salary[${index}][salary]`, salary);
        formData.append(
          `grade_salary[${index}][teacher_salary]`,
          teacherSalary,
        );
      });
    }

    // course_salary (per-subject pricing)
    if (values["course_salary"] && Array.isArray(values["course_salary"])) {
      values["course_salary"].forEach((entry, index) => {
        const courseId = entry.course_id ?? "";
        const gradeId = entry.grade_id ?? "";
        const salary =
          entry.salary !== "" &&
          entry.salary !== null &&
          entry.salary !== undefined
            ? entry.salary
            : 0;
        const teacherSalary =
          entry.teacher_salary !== "" &&
          entry.teacher_salary !== null &&
          entry.teacher_salary !== undefined
            ? entry.teacher_salary
            : 0;
        if (courseId && gradeId) {
          formData.append(`course_salary[${index}][course_id]`, courseId);
          formData.append(`course_salary[${index}][grade_id]`, gradeId);
          formData.append(`course_salary[${index}][salary]`, salary);
          formData.append(
            `course_salary[${index}][teacher_salary]`,
            teacherSalary,
          );
        }
      });
    }

    if (
      values["supervised_teachers"] &&
      Array.isArray(values["supervised_teachers"])
    ) {
      values["supervised_teachers"].forEach((teacherId) => {
        formData.append("supervised_teachers[]", teacherId);
      });
    }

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
        router.push(`/${locale}/show-online-teachers`);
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
    // Only append password if it has a value
    if (values["password"] && values["password"].trim() !== "") {
      formData.append("password", values["password"]);
    }
    formData.append("years_of_experience", values["years_of_experience"] ?? "");
    formData.append("phone", values["phone"] ?? "");
    formData.append("type", "online_course");
    formData.append("payment_link", values["payment_link"] ?? "");
    formData.append("payment_method", values["payment_method"] ?? "");
    const genderVal = values["gender"]?.value ?? values["gender"] ?? "";
    if (genderVal) {
      formData.append("gender", genderVal);
    }

    /*
    // course_ids (old payload format commented out)
    if (values["course_ids"] && values["course_ids"].length > 0) {
      values["course_ids"].forEach((course, index) => {
        const cId = course?.value ?? course?.id ?? course;
        formData.append(`course_ids[${index}]`, cId);
      });
    } else {
      formData.append("course_ids", []);
    }
    */

    // course_names: Array of strings
    if (values["course_names"] && Array.isArray(values["course_names"])) {
      values["course_names"].forEach((course, index) => {
        const name =
          typeof course === "object"
            ? course?.value || course?.label || course?.name
            : course;
        if (name) {
          formData.append(`course_names[${index}]`, name);
        }
      });
    }

    // grade_salary
    if (values["grade_salary"] && Array.isArray(values["grade_salary"])) {
      values["grade_salary"].forEach((entry, index) => {
        const gradeId = entry.grade_id ?? entry.gradeId ?? entry.value ?? "";
        const salary =
          entry.salary !== "" &&
          entry.salary !== null &&
          entry.salary !== undefined
            ? entry.salary
            : 0;
        const teacherSalary =
          entry.teacher_salary !== "" &&
          entry.teacher_salary !== null &&
          entry.teacher_salary !== undefined
            ? entry.teacher_salary
            : 0;
        formData.append(`grade_salary[${index}][grade_id]`, gradeId);
        formData.append(`grade_salary[${index}][salary]`, salary);
        formData.append(
          `grade_salary[${index}][teacher_salary]`,
          teacherSalary,
        );
      });
    }

    // course_salary (per-subject pricing)
    if (values["course_salary"] && Array.isArray(values["course_salary"])) {
      values["course_salary"].forEach((entry, index) => {
        const courseId = entry.course_id ?? "";
        const gradeId = entry.grade_id ?? "";
        const salary =
          entry.salary !== "" &&
          entry.salary !== null &&
          entry.salary !== undefined
            ? entry.salary
            : 0;
        const teacherSalary =
          entry.teacher_salary !== "" &&
          entry.teacher_salary !== null &&
          entry.teacher_salary !== undefined
            ? entry.teacher_salary
            : 0;
        if (courseId && gradeId) {
          formData.append(`course_salary[${index}][course_id]`, courseId);
          formData.append(`course_salary[${index}][grade_id]`, gradeId);
          formData.append(`course_salary[${index}][salary]`, salary);
          formData.append(
            `course_salary[${index}][teacher_salary]`,
            teacherSalary,
          );
        }
      });
    }

    if (
      values["supervised_teachers"] &&
      Array.isArray(values["supervised_teachers"])
    ) {
      values["supervised_teachers"].forEach((teacherId) => {
        formData.append("supervised_teachers[]", teacherId);
      });
    }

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

      router.push(`/${locale}/show-online-teachers`);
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

  // login Data
  async function loginAsTeacher(phone, password) {
    const redirectUrl = `${process.env.NEXT_PUBLIC_Main_SITE_URL}/${locale}/profile?phone=${phone}&password=${password}`;
    window.open(redirectUrl, "_blank");
    setDeletingId(null);
  }

  // GET /api/admin/teachers/settlement-account
  async function fetchSettlementAccounts({
    page = settlementsPage || 1,
    month = "",
    fromDate = "",
    toDate = "",
    teacherId = "",
    type = "",
  } = {}) {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page });
      if (fromDate) params.append("from_date", fromDate);
      if (toDate) params.append("to_date", toDate);
      if (month) params.append("month", month);
      if (teacherId) params.append("teacher_id", teacherId);
      if (type) params.append("type", type);

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/teachers/settlement-account?${params.toString()}`,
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
        setSettlements(result.data || []);
        setSettlementsPagination(result.meta || {});
        setSettlementOptions({
          ...(result.options?.salary || { percentage_55: 0, percentage_45: 0 }),
          ...(result.options || {}),
          elementary: result.elementary || result.options?.elementary,
          middle: result.middle || result.options?.middle,
          high: result.high || result.options?.high,
        });
        setTeachersList(result.options?.teachers_list || []);
      }
    } catch (err) {
      console.error("Settlement fetch failed:", err);
    } finally {
      setLoading(false);
    }
  }

  // POST /api/admin/teachers/settlement (settle all or selected)
  async function settleAllAccounts({
    page = settlementsPage || 1,
    month = "",
    fromDate = "",
    toDate = "",
    teacherId = "",
    packageIds = [],
  } = {}) {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (month) params.append("month", month);
      if (fromDate) params.append("from_date", fromDate);
      if (toDate) params.append("to_date", toDate);
      if (teacherId) params.append("teacher_id", teacherId);
      const queryString = params.toString() ? `?${params.toString()}` : "";

      const bodyPayload = {
        package_ids: Array.isArray(packageIds) ? packageIds : [],
        ...(teacherId && { teacher_id: teacherId }),
        ...(month && { month }),
        ...(fromDate && { from_date: fromDate }),
        ...(toDate && { to_date: toDate }),
      };

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/teachers/settlement${queryString}`,
        {
          method: "POST",
          headers: {
            authorization: `Bearer ${token}`,
            "Accept-Language": locale,
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(bodyPayload),
        },
      );
      const result = await res.json();
      if (res.ok) {
        toast.success(result.message || t("settlements.toast.success"));
        fetchSettlementAccounts({
          page,
          month,
          fromDate,
          toDate,
          teacherId,
        });
        return true;
      } else {
        toast.error(result.message || t("settlements.toast.failed"));
        return false;
      }
    } catch (err) {
      toast.error(t("settlements.toast.failed"));
      return false;
    } finally {
      setLoading(false);
    }
  }

  // POST /api/admin/teachers/settlement-item
  async function settleSettlementItem({ type, id }) {
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/teachers/settlement-item`,
        {
          method: "POST",
          headers: {
            authorization: `Bearer ${token}`,
            "Accept-Language": locale,
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ type, id }),
        },
      );
      const result = await res.json();
      if (res.ok) {
        toast.success(result.message || t("settlements.toast.success"));
        return true;
      } else {
        toast.error(result.message || t("settlements.toast.failed"));
        return false;
      }
    } catch (err) {
      toast.error(t("settlements.toast.failed"));
      return false;
    } finally {
      setLoading(false);
    }
  }

  // async function settleOneAccount(
  //   id,
  //   page = 1,
  //   searchQuery = "",
  //   monthQuery = "",
  // ) {
  //   setLoading(true);
  //   try {
  //     const res = await fetch(
  //       `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/teachers/single-settlement/${id}${monthQuery ? `?month=${monthQuery}` : ""}`,
  //       {
  //         method: "POST",
  //         headers: {
  //           authorization: `Bearer ${token}`,
  //           "Accept-Language": locale,
  //           Accept: "application/json",
  //         },
  //       },
  //     );
  //     const result = await res.json();
  //     if (res.ok) {
  //       toast.success(result.message || t("settlements.toast.success"));
  //       fetchSettlementAccounts(
  //         page || settlementsPage,
  //         searchQuery,
  //         monthQuery,
  //       );
  //     } else {
  //       toast.error(result.message || t("settlements.toast.failed"));
  //     }
  //   } catch (err) {
  //     toast.error(t("settlements.toast.failed"));
  //   } finally {
  //     setLoading(false);
  //   }
  // }

  return {
    fetchSettlementAccounts,
    settlementOptions,
    settlements,
    settleAllAccounts,
    settleSettlementItem,
    teachersList,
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
    restoreData,
    currentData,
    getCurrentData,
    gradesOptions,
    coursesOptions,
    setCoursesOptions,
    fetchGrades,
    fetchUniqueCourses,
    fetchCoursesByGrade,
    loadingGrades,
    loadingCourses,
    gradeCoursesMap,
    loadingGradeCourses,
    fetchCoursesMapForGrade,
    getData,
    page,
    setPage,
    loginAsTeacher,
    // settleOneAccount,
  };
};
