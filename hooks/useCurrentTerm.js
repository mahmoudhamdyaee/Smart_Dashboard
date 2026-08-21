"use client";
import { useEffect, useState } from "react";

export const useCurrentTerm = () => {
  const [data, setData] = useState(null);
  const getCurrentTerm = async () => {
    try {
      const token =
        typeof window !== "undefined" ? localStorage.getItem("token") : null;
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/setting/current-term`,
        {
          headers: {
            Accept: "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },

          next: { revalidate: 0 },
        }
      );
      if (!res.ok) {
        throw new Error("Failed to fetch current term");
      }

      const result = await res.json();
      setData(result?.data);
      return result?.data;
    } catch (err) {
      console.error("Error fetching current term:", err);
    }
  };

  useEffect(() => {
    getCurrentTerm();
  }, []);

  return { data };
};
