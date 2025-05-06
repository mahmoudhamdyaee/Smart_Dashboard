import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useState } from "react";
import { toast } from "react-toastify";

export const usePreviousExamsHook = () => {
  const [data, setData] = useState(null);
  const [currentData, setCurrentData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [gradesOptions, setGradesOptions] = useState(null);
  const [coursesOptions, setCoursesOptions] = useState(null);
  const [loadingGrades, setLoadingGrades] = useState(false);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [filteredData, setFilteredData] = useState(null);

  const token = localStorage.getItem("token");

  const t = useTranslations();
  const locale = t("locale");
  const router = useRouter();

  //   Get Data
  async function getData(locale) {
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/previous-exams`,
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
  // Fetch Grades
  const fetchGrades = async (locale) => {
    try {
      setLoadingGrades(true); // Use specific state for grades loading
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

      // Map grades into desired format for react-select
      setGradesOptions(
        response.data.map((grade) => ({
          value: grade.id,
          label: grade.name,
        }))
      );
    } catch (error) {
      console.error("Error fetching grades:", error);
    } finally {
      setLoadingGrades(false);
    }
  };

  // Fetch courses by grades
  const fetchCoursesByGrades = async (gradeId) => {
    try {
      setLoadingCourses(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/grade/${gradeId}/course`,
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

  useEffect(() => {
    fetchGrades(locale);
  }, []);

  //   Get Current Data For Edit
  async function getCurrentData(id) {
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/previous-exams/${id}`,
        {
          next: { revalidate: 0 },
          headers: {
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

  //   Store Data
  const storeData = async (values, locale) => {
    const formData = new FormData();

    // formData.append("title_en", values["title_en"] ?? "");
    // formData.append("title_ar", values["title_ar"] ?? "");
    // formData.append("image", values["image"][0] ?? "");

    formData.append("grade_id", values["grade_id"]?.value ?? "");
    formData.append("course_id", values["course_id"]?.value ?? "");

    if (values.previous_solved && values.previous_solved[0]) {
      formData.append("previous_solved", values.previous_solved[0] ?? "");
    }
    if (values.previous_unsolved && values.previous_unsolved[0]) {
      formData.append("previous_unsolved", values.previous_unsolved[0] ?? "");
    }

    // if (values.short_second && values.short_second[0]) {
    //   formData.append("short_second", values.short_second[0]);
    // }

    // if (values.solved_exams && values.solved_exams[0]) {
    //   formData.append("solved_exams", values.solved_exams[0]);
    // }

    // if (values.unsolved_exams && values.unsolved_exams[0]) {
    //   formData.append("unsolved_exams", values.unsolved_exams[0]);
    // }

    // if (values.final_review && values.final_review[0]) {
    //   formData.append("final_review", values.final_review[0]);
    // }

    try {
      setLoading(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/previous-exams`,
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
        router.push(`show-previous-exams`);
      }

      return data;
    } catch (error) {
      console.log(error);
    } finally {
      getData(locale);
      setLoading(false);
    }
  };

  // Edit Data
  const EditData = async (id, values, locale) => {
    // console.log(values);
    const formData = new FormData();

    if (values.previous_solved && values.previous_solved[0]) {
      formData.append("previous_solved", values.previous_solved[0] ?? "");
    }
    if (values.previous_unsolved && values.previous_unsolved[0]) {
      formData.append("previous_unsolved", values.previous_unsolved[0] ?? "");
    }

    // if (values.short_second && values.short_second[0]) {
    //   formData.append("short_second", values.short_second[0]);
    // }

    // if (values.solved_exams && values.solved_exams[0]) {
    //   formData.append("solved_exams", values.solved_exams[0]);
    // }

    // if (values.unsolved_exams && values.unsolved_exams[0]) {
    //   formData.append("unsolved_exams", values.unsolved_exams[0]);
    // }

    // if (values.final_review && values.final_review[0]) {
    //   formData.append("final_review", values.final_review[0]);
    // }

    try {
      setLoading(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/previous-exams/${id}`,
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
        toast.success(t("PreviousExams.toast.update"), {
          position: "top-right",
          autoClose: 3000,
        });
      }

      getCurrentData(id);
    } catch (error) {
      console.error("Error updating exam data:", error);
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
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/previous-exams/${id}`,
        {
          method: "DELETE",
          headers: { authorization: `Bearer ${token}` },
        }
      );

      if (res.ok) {
        setData((prev) => prev.filter((data) => data.id !== id));
        toast.success(t("PreviousExams.toast.delete"), {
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

  // Fetch exams by grade
  const fetchExamsByGrade = async (gradeId) => {
    try {
      setLoading(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/prev-exams-by-grade/${gradeId}`,
        {
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        }
      );

      if (!res.ok) {
        throw new Error("Failed to fetch exams by grade");
      }

      const response = await res.json();
      setFilteredData(response.data);
    } catch (error) {
      console.error("Error fetching exams by grade:", error);
    } finally {
      setLoading(false);
    }
  };

  const deleteAllPreviousExams = async () => {
    try {
      setLoading(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/delete-all-previous`,
        {
          method: "DELETE",
          headers: {
            authorization: `Bearer ${token}`,
          },
        }
      );

      if (!res.ok) {
        throw new Error("Failed to delete previous exams");
      }

      toast.success(t("Exams.toast.bulkDeleteSuccess"), {
        position: "top-right",
        autoClose: 3000,
      });

      getData(locale); // refresh
    } catch (error) {
      toast.error(t("Exams.toast.bulkDeleteFail"), {
        position: "top-right",
        autoClose: 3000,
      });
      console.error("Bulk delete failed:", error);
    } finally {
      setLoading(false);
    }
  };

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
    gradesOptions,
    fetchCoursesByGrades,
    coursesOptions,
    loadingGrades,
    loadingCourses,
    filteredData,
    fetchExamsByGrade,
    deleteAllPreviousExams,
  };
};
