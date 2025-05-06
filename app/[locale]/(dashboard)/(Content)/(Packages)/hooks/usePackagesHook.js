import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useState } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const usePackagesHook = () => {
  const [data, setData] = useState(null);
  const [currentData, setCurrentData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [booksOptions, setBooksOptions] = useState([]);
  const [gradesOptions, setGradesOptions] = useState(null);
  const [coursesOptions, setCoursesOptions] = useState(null);
  const [loadingGrades, setLoadingGrades] = useState(false);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [loadingBooks, setLoadingBooks] = useState(false);

  const token = localStorage.getItem("token");

  const t = useTranslations();
  const locale = t("locale");
  const router = useRouter();

  //   Get Data
  async function getData(locale, type) {
    console.log(type);
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/packages/${type}/type`,
        // `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/packages/${type}`,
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

      const data = await res.json();

      setData(data.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  //   Get Current Data For Edit
  async function getCurrentData(id) {
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/packages/${id}`,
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
  // const fetchGrades = async (locale) => {
  //   try {
  //     setLoadingGrades(true);
  //     const res = await fetch(
  //       `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/grades`,
  //       {
  //         headers: {
  //           "Accept-Language": locale,
  //           authorization: `Bearer ${token}`,
  //           Accept: "application/json",
  //         },
  //       }
  //     );

  //     if (!res.ok) {
  //       throw new Error("Failed to fetch grades");
  //     }

  //     const response = await res.json();

  //     // Map grades into desired format for react-select
  //     setGradesOptions(
  //       response.data.map((grade) => ({
  //         value: grade.id,
  //         label: grade.name,
  //       }))
  //     );
  //   } catch (error) {
  //     console.error("Error fetching grades:", error);
  //   } finally {
  //     setLoadingGrades(false);
  //   }
  // };

  // Fetch courses by grades
  const fetchCoursesByGrades = async (gradeId) => {
    try {
      setLoadingCourses(true);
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
        response.data
          .filter((course) => course.is_active === 1)
          .map((course) => ({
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

  // Fetch books by grades
  const fetchBooksByGrades = async (gradeId) => {
    try {
      setLoadingBooks(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/books/grade/${gradeId}`,
        {
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        }
      );

      if (!res.ok) {
        throw new Error("Failed to fetch books by grades");
      }

      const response = await res.json();

      const activeBooks = response.data.filter((book) => book.is_active === 1);
      setBooksOptions(
        activeBooks?.map((book) => ({
          value: book.id,
          label: book.name,
        }))
      );
    } catch (error) {
      console.error("Error fetching books by grades:", error);
    } finally {
      setLoadingBooks(false);
    }
  };

  // Fetch  Options on Mount
  // useEffect(() => {
  //   fetchCoursesByGrades(gradeId, locale);
  //   fetchBooksByGrades(gradeId, locale);
  // }, []);

  //   Store Data
  const storeData = async (values) => {
    const formData = new FormData();
    formData.append("name_en", values["name_en"] ?? "");
    formData.append("name_ar", values["name_ar"] ?? "");
    formData.append("description_en", values["description_en"] ?? "");
    formData.append("description_ar", values["description_ar"] ?? "");
    formData.append("offer_price", values["offer_price"] ?? "");
    formData.append("price", values["price"] ?? "");
    formData.append("is_active", values["is_active"] ?? "");
    formData.append("grade_id", values["grade_id"]?.value ?? "");
    formData.append("stage_id", values["stage_id"] ?? "");
    formData.append("type", values["type"] ?? "");
    formData.append("expiry_day", values["expiry_day"] ?? "");

    // courses
    values.courses?.map((courseId) => {
      formData.append("course_ids[]", courseId);
    });
    // books
    values.books?.map((bookId) => {
      formData.append("book_ids[]", bookId);
    });
    try {
      setLoading(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/packages`,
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
        throw new Error("Failed to fetch categories");
      } else {
      }

      router.push(`show-packages`);
      return data;
    } catch (error) {
      console.log(error);
    } finally {
      getData(locale);
      setLoading(false);
    }
  };

  // Edit Data
  const EditData = async (id, values) => {
    const formData = new FormData();
    formData.append("name_en", values["name_en"] ?? "");
    formData.append("name_ar", values["name_ar"] ?? "");
    formData.append("description_en", values["description_en"] ?? "");
    formData.append("description_ar", values["description_ar"] ?? "");
    formData.append("offer_price", values["offer_price"] ?? "");
    formData.append("price", values["price"] ?? "");
    formData.append("is_active", values["is_active"] ?? "");
    // formData.append("grade_id", values["grade_id"]?.value ?? "");
    // formData.append("stage_id", values["stage_id"].value ?? "");
    // formData.append("type", values["type"].value ?? "");
    // formData.append("expiry_day", values["expiry_day"] ?? "");

    // courses
    values.courses.map((courseId) => {
      formData.append("course_ids[]", courseId);
    });
    // books
    values.books.map((bookId) => {
      formData.append("book_ids[]", bookId);
    });
    try {
      setLoading(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/packages/${id}?_method=PUT`,
        {
          body: formData,
          method: "POST",
          headers: {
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
        toast.success(t("Packages.toast.update"), {
          position: "top-right",
          autoClose: 3000,
        });
      }
      return data;
    } catch (error) {
      console.log(error);
    } finally {
      getData(locale);
      setLoading(false);
    }
  };

  // Delete Data
  async function deleteData(id) {
    setDeletingId(id);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/packages/${id}`,
        {
          method: "DELETE",
          headers: { authorization: `Bearer ${token}` },
        }
      );

      if (res.ok) {
        setData((prev) => prev.filter((data) => data.id !== id));
        toast.success(t("Packages.toast.delete"), {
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

  useEffect(() => {
    getData(locale);
  }, [locale]);

  return {
    data,
    deletingId,
    loading,
    storeData,
    EditData,
    deleteData,
    currentData,
    getCurrentData,
    fetchBooksByGrades,
    gradesOptions,
    coursesOptions,
    fetchCoursesByGrades,
    booksOptions,
    loadingGrades,
    loadingCourses,
    loadingBooks,
    getData,
  };
};
