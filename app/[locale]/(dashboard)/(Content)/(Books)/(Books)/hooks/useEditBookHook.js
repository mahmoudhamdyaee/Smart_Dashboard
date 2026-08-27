"use client";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const useEditBookHook = () => {
  const [loading, setLoading] = useState(false);
  const [teacherOptions, setTeacherOptions] = useState([]);
  const [loadingTeachers, setLoadingTeachers] = useState(false);
  const [currentData, setCurrentData] = useState([]);
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const t = useTranslations();
  const locale = t("locale");
  const router = useRouter();

  // Get Current Data For Edit
  async function getCurrentData(bookId) {
    if (!bookId) return;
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

  // Edit Data
  const EditData = async (bookId, values, loc, grade_id) => {
    const currentLocale = loc || locale;
    const formData = new FormData();
    formData.append("print_price", values["print_price"] ?? "");
    formData.append("price", values["price"] ?? "");
    formData.append("teacher_id", values["teacher_id"] ?? "");
    formData.append("teacher_profit", values["teacher_profit"] ?? "");
    if (values["image"]?.[0]) {
      formData.append("image", values["image"][0]);
    }
    if (values["file_sample"]?.[0]) {
      formData.append("file_sample", values["file_sample"][0]);
    }

    try {
      setLoading(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/books/${bookId}?_method=PUT`,
        {
          body: formData,
          method: "POST",
          headers: {
            "Accept-Language": currentLocale,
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
        router.push(`/${currentLocale}/show-books/${grade_id}`);
      }

      getCurrentData(bookId);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  // Get teachers data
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

  return {
    EditData,
    loading,
    currentData,
    getCurrentData,
    teacherOptions,
    loadingTeachers,
    fetchTeachers,
  };
};
