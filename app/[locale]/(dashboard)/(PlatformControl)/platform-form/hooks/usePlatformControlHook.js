import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { useState } from "react";
import { toast } from "react-toastify";

export const usePlatformControlHook = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem("token");

  const t = useTranslations();

  //   Get Data
  async function getData() {
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/get-platformSetting`,
        {
          next: { revalidate: 0 },
          headers: {
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        }
      );

      if (!res.ok) {
        throw new Error("Failed to fetch data");
      }

      const data = await res.json();

      setData(data);
      // console.log("This is get data", data.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  // Edit Data
  const EditData = async (values) => {
    const formData = new FormData();

    formData.append("term_id", values["term"] ?? "");
    formData.append("theme", values["theme"] ?? "");
    formData.append("language", values["language"] ?? "");

    try {
      setLoading(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/set-platformSetting`,
        {
          body: formData,
          method: "POST",
          headers: { authorization: `Bearer ${token}` },
          next: { revalidate: 0 },
        }
      );

      if (!res.ok) {
        if (res.status === 401) {
          console.log("Unauthenticated");
        }
        throw new Error("Failed to fetch data");
      } else {
        toast.success(t("PlatformControl.toast.update"), {
          position: "top-right",
          autoClose: 3000,
        });
      }

      const data = await res.json();
      return data;
    } catch (error) {
      console.log(error);
    } finally {
      getData();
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
  };
};
