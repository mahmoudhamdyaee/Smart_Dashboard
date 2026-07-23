import { useTranslations } from "next-intl";
import { toast } from "react-toastify";

export const useLiveClassToken = () => {
  const t = useTranslations();
  const locale = t("locale");

  const getLiveClassToken = async ({ bookingId, bookingType = "package_item" }) => {
    const token = localStorage.getItem("token");

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/live-class/${bookingId}/create-join-link`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
            "Accept-Language": locale,
          },
          body: JSON.stringify({
            booking_id: bookingId,
            booking_type: bookingType,
          }),
        }
      );

      const responseData = await res.json();

      if (!res.ok) {
        throw new Error(
          responseData?.message || "فشل في إنشاء رابط الانضمام"
        );
      }

      const joinUrl = responseData.join_url || responseData.data?.join_url;

      if (!joinUrl) {
        throw new Error("لم يتم العثور على رابط الانضمام في الاستجابة");
      }

      // Open join_url in a new browser tab
      window.open(joinUrl, "_blank", "noopener,noreferrer");

      return responseData;
    } catch (error) {
      console.error("Live class token error:", error);
      toast.error(error?.message || "فشل في إنشاء رابط الانضمام");
      return null;
    } 
  };

  return {
    getLiveClassToken,
  };
};
