import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { toast } from "react-toastify";

export const useCoursesHook = () => {
  const params = useParams();
  const searchParams = useSearchParams();
  const id = params.id;
  const type = searchParams.get("type");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [currentData, setCurrentData] = useState([]);

  const token = localStorage.getItem("token");

  const t = useTranslations();
  const locale = t("locale");
  const router = useRouter();

  // useEffect(() => {
  //   console.log("Search Params:", Object.fromEntries(searchParams));
  //   console.log("ID:", id);
  // }, []);

  // get data

  async function getData(id, locale, type) {
    if (id) {
      if ((id === "11" || id === "12") && !type) return;
      setLoading(true);
      // console.log("type", type);

      try {
        let url = "";
        if ((id == "11" || id == "12") && type) {
          // console.log("withType");
          url = `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/online-grades/${id}/${type}`;
        } else {
          // console.log("notype");
          url = `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/online-grades/${id}/courses`;
        }

        // console.log("Fetching from:", url);
        const res = await fetch(url, {
          next: { revalidate: 0 },
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) throw new Error("Failed to fetch data");

        const response = await res.json();
        setData(response.data);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    }
  }

  useEffect(() => {
    if ((id === "11" || id === "12") && type === undefined) return;

    getData(id, locale, type);
  }, [id, locale, type]);

  // handle toggle
  async function handleToggle(courseId) {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/online-courses/${courseId}/toggle`,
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
          item.id === courseId ? { ...item, is_active: !item.is_active } : item
        )
      );
    } catch (error) {
      console.error("Error toggling course:", error);
    }
  }
  //   Get Current Data For Edit
  async function getCurrentData(courseId) {
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/courses/${courseId}`,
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
  const EditData = async (courseId, values, locale, grade_id) => {
    const formData = new FormData();
    formData.append("term_price", values["term_price"] ?? "");
    formData.append("monthly_price", values["monthly_price"] ?? "");

    try {
      setLoading(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/courses/${courseId}?_method=PUT`,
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
        toast.success(t("Courses.toast.update"), {
          position: "top-right",
          autoClose: 3000,
        });
        router.push(`/${locale}/show-courses/${grade_id}`);
      }

      getCurrentData(bookId, locale);
    } catch (error) {
      console.log(error);
    } finally {
      getData(locale);
      setLoading(false);
    }
  };

  return {
    getData,
    data,
    loading,
    handleToggle,
    currentData,
    EditData,
    getCurrentData,
  };
};
