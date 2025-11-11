import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useState } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const usePrivateSubjectsHook = () => {
  const [data, setData] = useState(null);
  const [currentData, setCurrentData] = useState(null);
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");

  const t = useTranslations();
  const locale = t("locale");
  const router = useRouter();

  // Get Data
  async function getData(locale) {
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/private-subjects`,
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

      const response = await res.json();
      setData(response.data);
    } catch (error) {
      console.log(error);
      toast.error(t("PrivateSubjects.toast.fetchError"));
    } finally {
      setLoading(false);
    }
  }

  // Get Current Data For Edit
  async function getCurrentData(id) {
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/private-subjects/${id}`,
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

      const response = await res.json();
      setCurrentData(response.data);
    } catch (error) {
      console.log(error);
      toast.error(t("PrivateSubjects.toast.fetchError"));
    } finally {
      setLoading(false);
    }
  }

  // Edit Data
  const EditData = async (id, values, locale) => {
    const formData = new FormData();
    formData.append("price_one", values["price_one"] ?? "");
    formData.append("price_one_and_half", values["price_one_and_half"] ?? "");
    formData.append("price_two", values["price_two"] ?? "");

    try {
      setLoading(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/update-private-subject-price/${id}`,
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
      const response = await res.json();

      if (!res.ok) {
        if (response?.message) {
          toast.error(response?.message);
          throw Error(response?.message);
        }
      } else {
        toast.success(t("PrivateSubjects.toast.update"));
        router.push(`/${locale}/show-private-classes`);
      }

      return response;
    } catch (error) {
      console.log(error);
    } finally {
      getData(locale);
      setLoading(false);
    }
  };

  return {
    data,
    loading,
    currentData,
    getData,
    getCurrentData,
    EditData,
  };
};

