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
  const [onlineGradesOptions, setOnlineGradesOptions] = useState([]);
  const [loadingOnlineGrades, setLoadingOnlineGrades] = useState(false);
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
  const [loadingAddAvailability, setLoadingAddAvailability] = useState(false);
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
    if (!id) return;
    const authToken =
      typeof window !== "undefined" ? localStorage.getItem("token") : token;
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/users/${id}`,
        {
          next: { revalidate: 0 },
          headers: {
            authorization: `Bearer ${authToken}`,
            Accept: "application/json",
          },
        },
      );

      if (!res.ok) {
        throw new Error("Failed to fetch data");
      }

      const data = await res.json();

      setCurrentData(data.data || data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  // Fetch grades
  const fetchGrades = async () => {
    const authToken =
      typeof window !== "undefined" ? localStorage.getItem("token") : token;
    try {
      setLoadingGrades(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/grades`,
        {
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${authToken}`,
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

  // Fetch online grades for Online Teacher booking
  const fetchOnlineGrades = async () => {
    const authToken =
      typeof window !== "undefined" ? localStorage.getItem("token") : token;
    try {
      setLoadingOnlineGrades(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/online-grades`,
        {
          headers: {
            "Accept-Language": locale,
            authorization: `Bearer ${authToken}`,
            Accept: "application/json",
          },
        },
      );

      if (!res.ok) {
        throw new Error("Failed to fetch online grades");
      }

      const response = await res.json();
      const list = Array.isArray(response?.data) ? response.data : [];
      setOnlineGradesOptions(
        list.map((grade) => ({
          value: grade.id,
          label: grade.name || grade.grade || `#${grade.id}`,
        })),
      );
    } catch (error) {
      console.error("Error fetching online grades:", error);
    } finally {
      setLoadingOnlineGrades(false);
    }
  };

  // Get Cities select
  async function getCitiesData(locale) {
    const authToken =
      typeof window !== "undefined" ? localStorage.getItem("token") : token;
    setLoadingCities(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/cities`,
        {
          next: { revalidate: 0 },
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${authToken}`,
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
    const authToken =
      typeof window !== "undefined" ? localStorage.getItem("token") : token;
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
            authorization: `Bearer ${authToken}`,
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

      router.push(`show-all-users`);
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
    if (!gradeId) return;
    const authToken =
      typeof window !== "undefined" ? localStorage.getItem("token") : token;
    setLoadingCourses(true);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/grades/${gradeId}/courses`,
        {
          next: { revalidate: 0 },
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${authToken}`,
          },
        },
      );

      if (!res.ok) throw new Error("Failed to fetch data");

      const response = await res.json();
      const rawCourses = response.data || response || [];

      // Filter only active courses and format for React-Select
      const formattedCourses = (Array.isArray(rawCourses) ? rawCourses : [])
        .filter(
          (course) =>
            course.is_active === undefined ||
            course.is_active === 1 ||
            course.is_active === true ||
            course.is_active === "1",
        )
        .map((course) => ({
          value: course.id,
          label: course.name,
          teachers: Array.isArray(course.teachers) ? course.teachers : [],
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
    if (!gradeId) return;
    const authToken =
      typeof window !== "undefined" ? localStorage.getItem("token") : token;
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
            authorization: `Bearer ${authToken}`,
          },
        },
      );

      if (!res.ok) throw new Error("Failed to fetch data");

      const response = await res.json();
      const rawPackages = response.data || response || [];

      // Format
      const formattedCourses = (
        Array.isArray(rawPackages) ? rawPackages : []
      ).map((packages) => ({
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

  // Get package details (with courses and their teachers)
  async function getPackageDetails(packageId) {
    if (!packageId) return null;
    const authToken =
      typeof window !== "undefined" ? localStorage.getItem("token") : token;
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/packages/${packageId}`,
        {
          next: { revalidate: 0 },
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${authToken}`,
          },
        },
      );

      if (!res.ok) throw new Error("Failed to fetch package details");

      const response = await res.json();
      return response.data || response;
    } catch (error) {
      console.error("Error fetching package details:", error);
      return null;
    }
  }

  //   activate Data
  const activateData = async (values, locale, resetForm) => {
    const payload = {
      user_id: values.user_id,
      status: values.status,
    };
    if (values.status !== "free") {
      payload.custom_price = Number(values.custom_price) || null;
    }
    if (values.course_id) {
      payload.course_id = values.course_id?.value ?? values.course_id;
    }
    if (values.teacher_id) {
      payload.teacher_id = values.teacher_id?.value ?? values.teacher_id;
    }
    if (values.package_id) {
      payload.package_id = values.package_id?.value ?? values.package_id;
    }
    if (values.subscription_type) {
      payload.subscription_type =
        values.subscription_type?.value ?? values.subscription_type;
    }
    if (Array.isArray(values.teachers) && values.teachers.length > 0) {
      payload.teachers = values.teachers;
    }
    if (values.city?.value || values.city_id) {
      payload.city_id = values.city?.value ?? values.city_id;
    }
    if (values.address) {
      payload.address = values.address;
    }

    try {
      setLoading(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/users/subscribe`,
        {
          body: JSON.stringify(payload),
          method: "POST",
          headers: {
            "Content-Type": "application/json",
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
  async function getOnlineTeachers(searchQuery = "", userId = null, gradeId = null) {
    setLoadingOnlineTeachers(true);
    try {
      const userQuery = userId ? `&user_id=${userId}` : "";
      const gradeQuery = gradeId ? `&grade_id=${gradeId}` : "";

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/online-teachers?search=${searchQuery}${userQuery}${gradeQuery}&has_availabilities=false&per_page=100`,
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

  // Add Online Teacher Availability
  async function addTeacherAvailability({
    teacher_id,
    date,
    start_time,
    end_time,
    weekly_recurrence = false,
  }) {
    if (!teacher_id || !date || !start_time || !end_time) {
      toast.error(
        t("Students.subscribe.fillRequiredFieldsError") ||
          "Please fill all required fields",
      );
      return { success: false };
    }

    const authToken =
      typeof window !== "undefined" ? localStorage.getItem("token") : token;

    setLoadingAddAvailability(true);
    try {
      const payload = {
        teacher_id: Number(teacher_id),
        date,
        start_time,
        end_time,
        weekly_recurrence: Boolean(weekly_recurrence),
      };

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/online-teacher-availabilities`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify(payload),
        },
      );

      const data = await res.json();

      if (!res.ok || data?.status === 422 || data?.status === 400 || data?.success === false) {
        const errMsg =
          data?.message ||
          (data?.errors && Object.values(data.errors).flat().join(" ")) ||
          "Failed to add teacher availability";
        toast.error(errMsg);
        return { success: false, message: errMsg, data };
      }

      toast.success(data?.message || t("Students.subscribe.addSlotSuccess"));
      return { success: true, data };
    } catch (error) {
      console.error("Error adding teacher availability:", error);
      toast.error(error.message || "Failed to add teacher availability");
      return { success: false, error };
    } finally {
      setLoadingAddAvailability(false);
    }
  }

  // Book Online Lesson for Student
  async function bookOnlineLesson(values, locale, resetForm) {
    const authToken =
      typeof window !== "undefined" ? localStorage.getItem("token") : token;
    try {
      setLoading(true);
      const withoutInvoice = Boolean(values.without_invoice);
      const payload = {
        user_id: values.user_id,
        without_invoice: withoutInvoice,
        lessons: (values.lessons || []).map((item) => ({
          teacher_id: Number(item.teacher_id),
          grade_id: item.grade_id ? Number(item.grade_id) : null,
          course_id: Number(item.course_id),
          date: item.date,
          start_time: item.start_time,
          hours: Number(item.hours),
          custom_price:
            item.custom_price !== "" &&
            item.custom_price !== null &&
            item.custom_price !== undefined
              ? Number(item.custom_price)
              : null,
        })),
        success_url:
          `${process.env.NEXT_PUBLIC_Main_SITE_URL}/${t("locale")}/profile` ??
          "",
        error_url:
          `${process.env.NEXT_PUBLIC_Main_SITE_URL}/${t("locale")}/checkout` ??
          "",
      };
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/book-lesson`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${authToken}`,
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
        data?.Data?.InvoiceURL ||
        data?.InvoiceURL ||
        data?.data?.InvoiceURL ||
        null;

      if (withoutInvoice || !invoiceUrl) {
        if (resetForm) resetForm(null);
        return { success: true, invoiceUrl: null, without_invoice: true, data };
      }

      if (resetForm) resetForm(invoiceUrl);
      return { success: true, invoiceUrl, without_invoice: false, data };
    } catch (error) {
      console.error("Error booking online lesson:", error);
    } finally {
      setLoading(false);
    }
  }

  // --- Student Packages (Online / Daheh / VIP) Admin Booking Methods ---
  const [studentSubjects, setStudentSubjects] = useState([]);
  const [loadingStudentSubjects, setLoadingStudentSubjects] = useState(false);
  const [studentAvailablePackages, setStudentAvailablePackages] = useState([]);
  const [loadingStudentPackages, setLoadingStudentPackages] = useState(false);
  const [subscribingPackage, setSubscribingPackage] = useState(false);
  const [creatingQuickPackage, setCreatingQuickPackage] = useState(false);

  // 1. Get Available Subjects for Student
  async function getStudentAvailableSubjects(
    studentId,
    packageType = "",
    gradeId = null,
  ) {
    if (!studentId) return;
    setLoadingStudentSubjects(true);
    try {
      const params = new URLSearchParams();
      if (packageType) params.append("package_type", packageType);
      if (gradeId) params.append("grade_id", gradeId);
      const queryStr = params.toString() ? `?${params.toString()}` : "";
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/users/${studentId}/available-subjects${queryStr}`,
        {
          next: { revalidate: 0 },
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        },
      );

      if (res.ok) {
        const response = await res.json();
        const rawList = response.data || response || [];
        const formatted = (Array.isArray(rawList) ? rawList : []).map(
          (subj) => ({
            value: subj.course_id,
            id: subj.course_id,
            label: subj.course_name,
            name: subj.course_name,
            ...subj,
          }),
        );
        setStudentSubjects(formatted);
      }
    } catch (error) {
      console.error("Error fetching student available subjects:", error);
    } finally {
      setLoadingStudentSubjects(false);
    }
  }

  // 2. Get Available Packages / Sessions for Student with Day Filter
  async function getAvailableStudentPackages({
    studentId,
    courseId,
    type,
    weekDay = "",
    packageType = "",
    gradeId = null,
  }) {
    if (!studentId || !courseId || !type) {
      setStudentAvailablePackages([]);
      return;
    }
    setLoadingStudentPackages(true);
    try {
      const params = new URLSearchParams();
      params.append("student_id", studentId);
      params.append("course_id", courseId);
      params.append("type", type);
      if (weekDay && weekDay !== "all") params.append("week_day", weekDay);
      if (packageType) params.append("package_type", packageType);
      if (gradeId) params.append("grade_id", gradeId);

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/online-packages?${params.toString()}`,
        {
          next: { revalidate: 0 },
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        },
      );

      if (!res.ok) throw new Error("Failed to fetch available packages");

      const response = await res.json();
      const rawData = response.data?.data || response.data || response || [];
      const list = Array.isArray(rawData) ? rawData : [];
      setStudentAvailablePackages(list);
    } catch (error) {
      console.error("Error fetching available packages for student:", error);
      setStudentAvailablePackages([]);
    } finally {
      setLoadingStudentPackages(false);
    }
  }

  // 3. Subscribe Student to Package(s) and Generate Payment Link
  async function subscribeStudentPackage(
    {
      studentId,
      packageType,
      packageIds,
      parentPackageId = null,
      customPrice = null,
      cityId = null,
      address = null,
      teachers = null,
    },
    onSuccess,
  ) {
    if (!studentId || !packageIds || packageIds.length === 0) {
      toast.error(t("Students.subscribe.selectPackageError"));
      return;
    }

    setSubscribingPackage(true);
    try {
      const payload = {
        user_id: studentId,
        package_type: packageType,
        ...(parentPackageId
          ? { parent_id: parentPackageId, package_id: parentPackageId }
          : {}),
        package_ids: packageIds,
        ...(customPrice ? { custom_price: Number(customPrice) } : {}),
        ...(cityId ? { city_id: cityId } : {}),
        ...(address ? { address } : {}),
        ...(teachers && teachers.length > 0 ? { teachers } : {}),
        success_url: `${process.env.NEXT_PUBLIC_Main_SITE_URL || ""}/${locale}/profile`,
        error_url: `${process.env.NEXT_PUBLIC_Main_SITE_URL || ""}/${locale}/checkout`,
      };

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/users/subscribe-package`,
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

      if (!res.ok || data?.success === false || data?.status === 422) {
        const errMsg =
          data?.message ||
          (data?.errors && Object.values(data.errors).flat().join(" ")) ||
          "Failed to subscribe package";
        toast.error(errMsg);
        throw new Error(errMsg);
      }

      const paymentUrl =
        data?.data?.payment_url ||
        data?.payment_url ||
        data?.data?.InvoiceURL ||
        data?.InvoiceURL;

      if (onSuccess) onSuccess(paymentUrl);
      return { success: true, paymentUrl, data };
    } catch (error) {
      console.error("Error subscribing student to package:", error);
    } finally {
      setSubscribingPackage(false);
    }
  }

  // 4. Create Quick Online Package in-place without redirecting
  async function createQuickOnlinePackage(values) {
    const formData = new FormData();
    formData.append("type", values.type);
    formData.append("name", values.name || values.description || "");
    formData.append("price", values.price);
    formData.append("price_after_discount", values.price_after_discount);
    formData.append("description", values.description || values.name || "");
    formData.append("grade_id", values.grade_id);
    formData.append("stage_id", values.stage_id);
    formData.append("term_id", values.term_id);
    formData.append("course_id", values.course_id);
    formData.append("from_time", values.from_time);
    formData.append("to_time", values.to_time);
    formData.append("week_day", values.week_day);
    formData.append("number_of_sessions", values.number_of_sessions);
    formData.append("specialty", values.specialty ?? "Scientific");
    formData.append("email", values.email);
    formData.append("is_active", values.is_active === false ? 0 : 1);
    if (values.type === "multiple") {
      formData.append("limited_users", values.limited_users);
      formData.append("gender", values.gender);
    }

    setCreatingQuickPackage(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/online-packages`,
        {
          method: "POST",
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
          body: formData,
        },
      );
      const data = await res.json();
      if (!res.ok || data?.success === false || data?.status === 422) {
        const errMsg =
          data?.message ||
          (data?.errors && Object.values(data.errors).flat().join(" ")) ||
          "Failed to create online package";
        toast.error(errMsg);
        return { success: false, message: errMsg };
      }

      if (data?.message) toast.success(data.message);
      return { success: true, package: data?.data || data };
    } catch (error) {
      console.error("Error creating quick online package:", error);
      toast.error(error?.message || "Failed to create online package");
      return { success: false, message: error?.message };
    } finally {
      setCreatingQuickPackage(false);
    }
  }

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
    fetchOnlineGrades,
    onlineGradesOptions,
    loadingOnlineGrades,
    activateData,
    coursesData,
    getCourses,
    loadingCourses,
    getPackages,
    packagesData,
    getPackageDetails,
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
    loadingAddAvailability,
    addTeacherAvailability,
    bookOnlineLesson,
    // Package booking methods & states
    studentSubjects,
    loadingStudentSubjects,
    getStudentAvailableSubjects,
    studentAvailablePackages,
    loadingStudentPackages,
    getAvailableStudentPackages,
    subscribingPackage,
    subscribeStudentPackage,
    creatingQuickPackage,
    createQuickOnlinePackage,
  };
};
