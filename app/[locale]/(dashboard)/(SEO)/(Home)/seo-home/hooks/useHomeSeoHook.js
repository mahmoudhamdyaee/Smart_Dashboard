import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useState } from "react";
import { toast } from "react-toastify";

export const useHomeSeoHook = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem("token");

  const t = useTranslations();
  const locale = t("locale");

  //   Get Data
  async function getData() {
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/seo/home`,
        {
          next: { revalidate: 0 },
          headers: { authorization: `Bearer ${token}` },
        }
      );

      if (!res.ok) {
        throw new Error("Failed to fetch data");
      }

      const data = await res.json();

      setData(data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  // Edit Data
  const EditData = async (values) => {
    const formData = new FormData();
    formData.append("site_name_en", values["site_name:en"] ?? "");
    formData.append("site_name_ar", values["site_name:ar"] ?? "");
    formData.append("title_en", values["title:en"] ?? "");
    formData.append("title_ar", values["title:ar"] ?? "");
    formData.append("description_en", values["description:en"] ?? "");
    formData.append("description_ar", values["description:ar"] ?? "");
    formData.append("keyword_en", values["keyword:en"] ?? "");
    formData.append("keyword_ar", values["keyword:ar"] ?? "");
    formData.append("image", values["image"][0] ?? "");

    try {
      setLoading(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/seo/home`,
        {
          body: formData,
          method: "POST",
          headers: { authorization: `Bearer ${token}` },
          next: { revalidate: 0 },
        }
      );
      if (!res.ok) {
        throw new Error("Failed to fetch data");
      } else {
        toast.success(t("SEO.Home.form.toast.update"), {
          position: "top-right",
          autoClose: 3000,
        });
      }
      const data = await res.json();
      return data;
    } catch (error) {
      console.log(error);
    } finally {
      getData(locale);
      setLoading(false);
    }
  };

  useEffect(() => {
    getData();
  }, []);

  return {
    data,
    loading,
    EditData,
    getData,
  };
};
