"use client";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function DashboardGreeting({ sessionUser }) {
  const t = useTranslations();
  const locale = useLocale();

  const displayName = sessionUser?.name;

  return (
    <div className="text-2xl font-semibold h-[90vh] w-full flex flex-col justify-center items-center gap-6">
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

      <Can permission={permissions.liveSessions.view}>
        <Link href={`/${locale}/live-sessions`}>
          <Button type="button" className="gap-2.5 shadow-sm">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
            </span>
            <span>{t("sideLinks.LiveSessions")}</span>
          </Button>
        </Link>
      </Can>
    </div>
  );
}
