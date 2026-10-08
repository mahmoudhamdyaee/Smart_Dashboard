"use client";

import { useEffect, useState } from "react";
import { Flag, Settings } from "@/components/svg";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useSession } from "next-auth/react";

import { useSidebar } from "@/store";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

const FooterMenu = () => {
  const t = useTranslations();
  const { subMenu, setSubmenu, collapsed, setCollapsed } = useSidebar();
  const [img, setImg] = useState("/images/avatar/avatar-77.jpg");

  return (
    <div className="space-y-5 flex flex-col items-center justify-center pb-6">
      <Can permission={permissions.seo.view}>
        <Link
          href={`/${t("locale")}/seo-home`}
          className="w-11 h-11 mx-auto text-default-500 flex items-center justify-center
                 rounded-md transition-all duration-200 hover:bg-primary hover:text-primary-foreground"
          title={t("sideLinks.SEOManagement") || "SEO Management"}
        >
          <Flag className="h-8 w-8" />
        </Link>
      </Can>

      <Can permission={permissions.settings.view}>
        <Link
          href={`/${t("locale")}/settings`}
          className="w-11 h-11 mx-auto text-default-500 flex items-center justify-center rounded-md
                 transition-all duration-200 hover:bg-primary hover:text-primary-foreground"
          title={t("sideLinks.Settings") || "Settings"}
        >
          <Settings className="h-8 w-8" />
        </Link>
      </Can>

      {/* (C) Profile image (existing code) */}
      <div className="w-[36px] h-[36px] rounded-full">
        <img
          src={img}
          alt="profile avatar"
          className="w-full h-full object-cover rounded-full"
        />
      </div>
    </div>
  );
};

export default FooterMenu;
