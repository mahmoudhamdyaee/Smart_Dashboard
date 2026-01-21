import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const usePackagesReservationsHook = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState(null);

  const t = useTranslations();
  const locale = t("locale");
  const PER_PAGE = 15;
  // Get Data
  const getData = async (search = "", page = 1,type, per_page = PER_PAGE) => {
    setLoading(true);
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/package-reservation?search=${search}&page=${page}&per_page=${PER_PAGE}${type ? `&type=${type}` : ""}`,
        {
          next: { revalidate: 0 },
          headers: {
            "Accept-Language": locale,
            Accept: "application/json",
            authorization: `Bearer ${token}`,
          },
        },
      );
      if (!res.ok) {
        throw new Error("Failed to fetch data");
      }

      const response = await res.json();
      setData(response.data.data);
      setPagination({
        last_page: response.data.last_page,
        total: response.data.total,
      });
    } catch (error) {
      console.log(error);
      toast.error(t("PrivateClasses.toast.fetchError"));
    } finally {
      setLoading(false);
    }
  };


  return {
    data,
    loading,
    getData,
    pagination,
  };
};
