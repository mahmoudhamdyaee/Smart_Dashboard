"use client";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const useBooksHook = () => {
  const params = useParams();
  const id = params.id;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const t = useTranslations();
  const locale = t("locale");

  // Get grades books data
  async function getData(id, locale) {
    setLoading(true);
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

  // Handle toggle status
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
        throw new Error("Failed to toggle book status");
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

  useEffect(() => {
    getData(id, locale);
  }, []);

  return {
    getData,
    data,
    loading,
    handleToggle,
  };
};
