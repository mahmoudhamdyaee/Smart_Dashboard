import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useState } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const useStudentsHook = () => {
  const [data, setData] = useState(null);
  const [currentData, setCurrentData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [gradesOptions, setGradesOptions] = useState(null);
  const [loadingGrades, setLoadingGrades] = useState(false);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [loadingPackages, setLoadingPackages] = useState(false);
  const [coursesData, setCoursesData] = useState([]);
  const [packagesData, setPackagesData] = useState([]);
  const [loadingCites, setLoadingCities] = useState([]);
  const [citiesData, setCitiesData] = useState([]);
  const [onlineTeachersData, setOnlineTeachersData] = useState([]);
  const [loadingOnlineTeachers, setLoadingOnlineTeachers] = useState(false);
  const [availabilitySlots, setAvailabilitySlots] = useState([]);
  const [loadingAvailability, setLoadingAvailability] = useState(false);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);

  const token = localStorage.getItem("token");

  const t = useTranslations();
  const locale = t("locale");
  const router = useRouter();

  async function getData(locale, searchQuery = "", page = 1) {
    // console.log(" - Page Parameter:", page);
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/users?page=${page}&search=${searchQuery}`,
        {
          next: { revalidate: 0 },
          headers: {
            Accept: "application/json",
            authorization: `Bearer ${token}`,
            "Accept-Language": locale,
          },
        },
      );

      if (!res.ok) {
        throw new Error("Failed to fetch data");
      }

      const data = await res.json();
      // console.log("This is page", page);
      setData(data.data);
      setPagination({ last_page: data.meta.last_page, total: data.meta.total });
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  // useEffect(() => {
  //   getData(locale, "", page);
  // }, [locale, page]);

  //   Get Current Data For Edit
  async function getCurrentData(id) {
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/users/${id}`,
        {
          next: { revalidate: 0 },
          headers: {
            authorization: `Bearer ${token}`,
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

  // Fetch grades
  const fetchGrades = async () => {
    try {
      setLoadingGrades(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/grades`,
        {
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
      setGradesOptions(
        response.data.map((grade) => ({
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

  // Get Cities select
  async function getCitiesData(locale) {
    setLoadingCities(true);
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
        },
      );

      if (!res.ok) {
        throw new Error("Failed to fetch data");
      }

      const response = await res.json();

      // Transform data for React Select
      const formattedData = response.data.map((city) => ({
        value: city.id,
        label: city.name_ar,
      }));

      setCitiesData(formattedData);
    } catch (error) {
      console.error("Error fetching cities:", error);
    } finally {
      setLoadingCities(false);
    }
  }

  //   Store Data
  const storeData = async (values, locale) => {
    const formData = new FormData();
    formData.append("name", values["name"] ?? "");
    formData.append("email", values["email"] ?? "");
    formData.append("phone", values["phone"] ?? "");
    formData.append("password", values["password"] ?? "");
    formData.append("grade_id", values["grade_id"].value ?? "");
    formData.append("stage_id", values["stage_id"] ?? "");
    formData.append("specialty", values["speciality"]?.value ?? "");

    // formData.append("image", values["image"][0] ?? "");

    try {
      setLoading(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/users`,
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
        if (!res.ok) {
          if (data?.message) {
            toast.error(data?.message);
            throw Error(data?.message);
          }
        }
      } else {
      }

      router.push(`show-students`);
      return data;
    } catch (error) {
      console.log(error);
    } finally {
      getData(locale, "", page);
      setLoading(false);
    }
  };

  // course by grade
  async function getCourses(gradeId, locale) {
    setLoadingCourses(true);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/grades/${gradeId}/courses`,
        {
          next: { revalidate: 0 },
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        },
      );

      if (!res.ok) throw new Error("Failed to fetch data");

      const response = await res.json();

      // Filter only active courses and format for React-Select
      const formattedCourses = response.data
        .filter((course) => course.is_active === 1)
        .map((course) => ({
          value: course.id,
          label: course.name,
        }));

      setCoursesData(formattedCourses);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoadingCourses(false);
    }
  }
  // package by grade
  async function getPackages(gradeId, speciality, locale) {
    setLoadingPackages(true);
    const specialityParams =
      gradeId == 11 || gradeId == 12 ? `&grade_type=${speciality}` : "";
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/user/packages/by-grade?grade_id=${gradeId}${specialityParams}`,
        {
          next: { revalidate: 0 },
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        },
      );

      if (!res.ok) throw new Error("Failed to fetch data");

      const response = await res.json();

      // Format
      const formattedCourses = response.data.map((packages) => ({
        value: packages.id,
        label: packages.name,
        type: packages.type,
      }));

      setPackagesData(formattedCourses);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoadingPackages(false);
    }
  }

  //   activate Data
  const activateData = async (values, locale, resetForm) => {
    const formData = new FormData();

    formData.append("course_id", values["course_id"]?.value ?? "");
    formData.append("package_id", values["package_id"]?.value ?? "");
    formData.append("status", values["status"] ?? "");
    formData.append("user_id", values["user_id"] ?? "");
    formData.append("subscription_type", values["subscription_type"] ?? "");
    formData.append("custom_price", values["custom_price"] ?? "");
    formData.append("city_id", values["city"]?.value ?? "");
    formData.append("address", values["address"] ?? "");

    try {
      setLoading(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/users/subscribe`,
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
        toast.success(t("Students.toast.subscribeupdate"), {
          position: "top-right",
          autoClose: 3000,
        });

        if (resetForm) resetForm();
      }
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
    formData.append("phone", values["phone"] ?? "");
    formData.append("password", values["password"] ?? "");
    formData.append("grade_id", values["grade_id"].value ?? "");
    formData.append("stage_id", values["stage_id"] ?? "");
    formData.append("specialty", values["speciality"]?.value ?? "");

    // formData.append("image", values["image"][0] ?? "");
    try {
      setLoading(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/users/${id}?_method=PUT`,
        {
          body: formData,
          method: "POST",
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
          next: { revalidate: 0 },
        },
      );
      const data = await res.json();

      if (!res.ok) {
        if (!res.ok) {
          if (data?.message) {
            toast.error(data?.message);
            throw Error(data?.message);
          }
        }
      } else {
        toast.success(t("Students.toast.update"), {
          position: "top-right",
          autoClose: 3000,
        });
      }
      return data;
    } catch (error) {
      console.log(error);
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
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/users/${id}`,
        {
          method: "DELETE",
          headers: { authorization: `Bearer ${token}` },
        },
      );

      if (res.ok) {
        setData((prev) => prev.filter((data) => data.id !== id));
        toast.success(t("Students.toast.delete"), {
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

  // Fetch Online Teachers
  async function getOnlineTeachers(searchQuery = "", userId = null) {
    setLoadingOnlineTeachers(true);
    try {
      const userQuery = userId ? `&user_id=${userId}` : "";
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/online-teachers?search=${searchQuery}${userQuery}&per_page=100`,
        {
          next: { revalidate: 0 },
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        },
      );

      if (!res.ok) throw new Error("Failed to fetch online teachers");

      const response = await res.json();
      const formatted = (response.data || []).map((teacher) => ({
        id: teacher.id,
        value: teacher.id,
        name: teacher.name,
        label: teacher.name,
        ...teacher,
      }));
      setOnlineTeachersData(formatted);
    } catch (error) {
      console.error("Error fetching online teachers:", error);
    } finally {
      setLoadingOnlineTeachers(false);
    }
  }

  // Fetch Teacher Availability Slots
  async function getTeacherAvailability(teacherId, date) {
    if (!teacherId || !date) return;
    setLoadingAvailability(true);
    setAvailabilitySlots([]);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/user/teachers/${teacherId}/availability?date=${date}`,
        {
          next: { revalidate: 0 },
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        },
      );

      if (!res.ok) throw new Error("Failed to fetch teacher availability");

      const response = await res.json();
      setAvailabilitySlots(
        response.data?.available_slots || response.available_slots || [],
      );
    } catch (error) {
      console.error("Error fetching availability:", error);
    } finally {
      setLoadingAvailability(false);
    }
  }

  // Book Online Lesson for Student
  async function bookOnlineLesson(values, locale, resetForm) {
    try {
      setLoading(true);
      const payload = {
        user_id: values.user_id,
        teacher_id: values.teacher_id,
        date: values.date,
        start_time: values.start_time,
        hours: values.hours,
        success_url: `${process.env.NEXT_PUBLIC_Main_SITE_URL}/${t("locale")}/profile` ?? "",
        error_url: `${process.env.NEXT_PUBLIC_Main_SITE_URL}/${t("locale")}/checkout` ?? "",
      };
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/book-lesson`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        },
      );

      const data = await res.json();

      if (!res.ok || data?.IsSuccess === false) {
        const errMsg = data?.message || "Failed to book online lesson";
        toast.error(errMsg);
        throw new Error(errMsg);
      }

      toast.success(data?.message || t("Students.toast.subscribeupdate"), {
        position: "top-right",
        autoClose: 3000,
      });

      const invoiceUrl =
        data?.Data?.InvoiceURL || data?.InvoiceURL || data?.data?.InvoiceURL;

      if (resetForm) resetForm(invoiceUrl);
      return { success: true, invoiceUrl, data };
    } catch (error) {
      console.error("Error booking online lesson:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // getData(locale, "", page);
    getCitiesData(locale);
    fetchGrades();
  }, [locale]);

  return {
    pagination,
    data,
    deletingId,
    loading,
    storeData,
    EditData,
    deleteData,
    currentData,
    getCurrentData,
    fetchGrades,
    gradesOptions,
    loadingGrades,
    activateData,
    coursesData,
    getCourses,
    loadingCourses,
    getPackages,
    packagesData,
    getCitiesData,
    citiesData,
    loadingCites,
    getData,
    page,
    setPage,
    onlineTeachersData,
    loadingOnlineTeachers,
    getOnlineTeachers,
    availabilitySlots,
    loadingAvailability,
    getTeacherAvailability,
    bookOnlineLesson,
  };
};
