import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const useBooksHook = () => {
  const params = useParams();
  const searchParams = useSearchParams();
  const id = params.id;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [teacherOptions, setTeacherOptions] = useState([]);
  const [loadingTeachers, setLoadingTeachers] = useState(false);
  const [currentData, setCurrentData] = useState([]);
  const token = localStorage.getItem("token");

  const t = useTranslations();
  const locale = t("locale");
  const router = useRouter();

  // get grades books data
  async function getData(id, locale) {
    setLoading(true);
    // console.log("Fetching books for ID:", id);

    try {
      if (id) {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/grades/${id}/books`,
          {
            next: { revalidate: 0 },
            headers: {
              "Accept-Language": locale,
              Accept: "application/json",
              authorization: `Bearer ${token}`,
            },
          }
        );

        if (!res.ok) throw new Error("Failed to fetch data");

        const response = await res.json();
        setData(response.data);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  }

  //   Get Current Data For Edit
  async function getCurrentData(bookId) {
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/books/${bookId}`,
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

  // edit  data
  const EditData = async (bookId, values, locale, grade_id) => {
    const formData = new FormData();
    formData.append("print_price", values["print_price"] ?? "");
    formData.append("price", values["price"] ?? "");
    formData.append("teacher_id", values["teacher_id"] ?? "");
    formData.append("teacher_profit", values["teacher_profit"] ?? "");
    formData.append("file_sample", values["file_sample"]?.[0] ?? "");

    try {
      setLoading(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/books/${bookId}?_method=PUT`,
        {
          body: formData,
          method: "POST",
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
          next: { revalidate: 0 },
        }
      );
      const data = await res.json();

      if (!res.ok) {
        if (data?.message) {
          toast.error(data?.message);
          throw Error(data?.message);
        }
        throw new Error("Failed to fetch data");
      } else {
        toast.success(t("Books.toast.update"), {
          position: "top-right",
          autoClose: 3000,
        });
        router.push(`/${locale}/show-books/${grade_id}`);
      }

      getCurrentData(bookId, locale);
    } catch (error) {
      console.log(error);
    } finally {
      getData(locale);
      setLoading(false);
    }
  };

  // get teachers data
  const fetchTeachers = async (teachertype) => {
    try {
      setLoadingTeachers(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/teachers/${teachertype}/type`,
        {
          headers: { authorization: `Bearer ${token}` },
        }
      );
      if (!res.ok) throw new Error("Failed to fetch teachers");
      const result = await res.json();
      const options = result.data.map((teacher) => ({
        label: teacher.name,
        value: teacher.id,
      }));
      setTeacherOptions(options);
    } catch (error) {
      console.error("Error fetching teachers:", error);
    } finally {
      setLoadingTeachers(false);
    }
  };

  // handle toggle
  async function handleToggle(bookId) {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/books/${bookId}/toggle`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      if (!res.ok) {
        throw new Error("Failed to toggle course status");
      }

      setData((prevData) =>
        prevData.map((item) =>
          item.id === bookId ? { ...item, is_active: !item.is_active } : item
        )
      );
    } catch (error) {
      console.error("Error toggling book:", error);
    }
  }

  const [gradesOptions, setGradesOptions] = useState([]);
  const [loadingGrades, setLoadingGrades] = useState(false);

  // Fetch Grades
  const fetchGrades = async (locale) => {
    try {
      setLoadingGrades(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/grades`,
        {
          headers: {
            "Accept-Language": locale || "ar",
            authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      if (!res.ok) throw new Error("Failed to fetch grades");

      const response = await res.json();
      setGradesOptions(
        response.data.map((g) => ({
          value: g.id,
          label: g.name,
          stage_id: g.stage_id,
        }))
      );
    } catch (error) {
      console.error("Error fetching grades:", error);
    } finally {
      setLoadingGrades(false);
    }
  };

  // Store book data
  const storeData = async (values, locale, grade_id) => {
    const formData = new FormData();
    formData.append("name_en", values["name_en"] ?? "");
    formData.append("name_ar", values["name_ar"] ?? "");
    if (values["type"]) {
      formData.append("type", values["type"]?.value ?? values["type"]);
    }
    formData.append("print_price", values["print_price"] ?? "");
    formData.append("price", values["price"] ?? "");
    if (values["teacher_id"]) {
      formData.append("teacher_id", values["teacher_id"]);
    }
    if (values["teacher_profit"]) {
      formData.append("teacher_profit", values["teacher_profit"]);
    }
    formData.append("term_id", values["term_id"] ?? "");
    formData.append("grade_id", values["grade_id"] ?? grade_id ?? "");
    formData.append("stage_id", values["stage_id"] ?? "");
    if (values["offer"]) {
      formData.append("offer", values["offer"]);
    }
    if (values["image"]?.[0]) {
      formData.append("image", values["image"][0]);
    }
    if (values["file_sample"]?.[0]) {
      formData.append("file_sample", values["file_sample"][0]);
    }

    try {
      setLoading(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/books`,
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
        throw new Error("Failed to store data");
      } else {
        toast.success(t("Books.toast.store") || "Book created successfully!", {
          position: "top-right",
          autoClose: 3000,
        });
        const targetGradeId = values["grade_id"] || grade_id;
        if (targetGradeId) {
          router.push(`/${locale}/show-books/${targetGradeId}`);
        } else {
          router.push(`/${locale}/show-grades-books`);
        }
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getData(id, locale);
    fetchTeachers();
    fetchGrades(locale);
  }, []);

  return {
    getData,
    data,
    loading,
    handleToggle,
    loadingTeachers,
    EditData,
    storeData,
    getCurrentData,
    teacherOptions,
    currentData,
    fetchTeachers,
    gradesOptions,
    loadingGrades,
    fetchGrades,
  };
};

