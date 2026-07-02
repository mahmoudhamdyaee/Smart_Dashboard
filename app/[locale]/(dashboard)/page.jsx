"use client";
import { useTranslations } from "next-intl";
import { useProfileStore } from "@/store";

const page = () => {
  const t = useTranslations();
  const { profile: userData } = useProfileStore();

  return (
    <div className="text-2xl font-semibold h-[90vh] w-full flex justify-center items-center">
      {userData && (
        <div className="hover-text-container">
          <h1 className="text-6xl ">
            {" "}
            <span className="font-bold capitalize">
              {t("welcome")} {userData?.name} 👋
            </span>
          </h1>
          <h1 className="text-6xl hover-text animate-nameHover">
            {" "}
            <span className="font-bold capitalize">
              {t("welcome")} {userData?.name} 👋
            </span>
          </h1>{" "}
        </div>
      )}
    </div>
  );
};

export default page;

