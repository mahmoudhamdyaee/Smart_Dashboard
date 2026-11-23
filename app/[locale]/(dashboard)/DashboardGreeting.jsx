import { useTranslations } from "next-intl";

export default function DashboardGreeting({ sessionUser }) {
  const t = useTranslations();

  const displayName = sessionUser?.name;

  return (
    <div className="text-2xl font-semibold h-[90vh] w-full flex justify-center items-center">
      <div className="hover-text-container">
        <h1 className="text-6xl ">
          {" "}
          <span className="font-bold capitalize">
            {t("welcome")} {displayName} 👋
          </span>
        </h1>
        <h1 className="text-6xl hover-text animate-nameHover">
          {" "}
          <span className="font-bold capitalize">
            {t("welcome")} {displayName} 👋
          </span>
        </h1>{" "}
      </div>
    </div>
  );
}
