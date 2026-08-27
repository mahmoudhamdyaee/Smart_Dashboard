"use client";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const useStoreBookHook = () => {
  const [loading, setLoading] = useState(false);
  const [teacherOptions, setTeacherOptions] = useState([]);
  const [loadingTeachers, setLoadingTeachers] = useState(false);

  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;
  const t = useTranslations();
  const locale = t("locale");
  const router = useRouter();

  // Fetch teachers by type
  const fetchTeachers = async (teachertype) => {
    if (!teachertype) return;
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

  // Store book data
  const storeData = async (values, loc, grade_id) => {
    const currentLocale = loc || locale;
    const numGrade = Number(grade_id);
    let stage_id = 1;
    if (numGrade <= 5) {
      stage_id = 1;
    } else if (numGrade <= 9) {
      stage_id = 2;
    } else {
      stage_id = 3;
    }

    const formData = new FormData();
    formData.append("name_en", values["name_ar"] ?? "");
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
    formData.append("grade_id", grade_id ?? "");
    formData.append("stage_id", stage_id);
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
            "Accept-Language": currentLocale,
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
        if (grade_id) {
          router.push(`/${currentLocale}/show-books/${grade_id}`);
        } else {
          router.push(`/${currentLocale}/show-grades-books`);
        }
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return {
    storeData,
    loading,
    teacherOptions,
    loadingTeachers,
    fetchTeachers,
  };
};
