"use client";

import { useEffect, useState } from "react";
import { Flag, Settings } from "@/components/svg";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useSession } from "next-auth/react";

// Import the store hooks & SingleIconMenu if needed
import { useSidebar } from "@/store";

const FooterMenu = () => {
  const t = useTranslations();
  const { subMenu, setSubmenu, collapsed, setCollapsed } = useSidebar();
  const [img, setImg] = useState("/images/avatar/avatar-77.jpg");
  const { data: session } = useSession();

  // Check if "Super Admin" permission exists
  const hasSuperAdminPermission = session?.roles?.[0]?.permissions?.some(
    (perm) => perm.name === "super_admin"
  );

  // (A) Instead of creating a brand-new SEO item here,
  //     simply navigate to "/seo-home".
  //     The sidebar logic will see the route "/seo-home"
  //     and expand the 'SEOManagement' menu automatically (because it's in menusConfig).

  return (
    <div className="space-y-5 flex flex-col items-center justify-center pb-6">
      {hasSuperAdminPermission && (
        <>
          {/* (A) Link directly to /seo-home */}
          <Link
            href={`/${t("locale")}/seo-home`}
            className="w-11 h-11 mx-auto text-default-500 flex items-center justify-center
                   rounded-md transition-all duration-200 hover:bg-primary hover:text-primary-foreground"
          >
            <Flag className="h-8 w-8" />
          </Link>

          {/* (B) Existing link to settings (optional) */}
          <Link
            href={`/${t("locale")}/settings`}
            className="w-11 h-11 mx-auto text-default-500 flex items-center justify-center rounded-md
                   transition-all duration-200 hover:bg-primary hover:text-primary-foreground"
          >
            <Settings className="h-8 w-8" />
          </Link>
        </>
      )}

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
