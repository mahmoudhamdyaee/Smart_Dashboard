"use client";
import React from "react";
import { useTranslations } from "next-intl";
import AdminsTable from "./AdminsTable";
import { Button } from "@/components/ui/button";
import { Icon } from "@iconify/react";
import Link from "next/link";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function ShowAdmins() {
  const t = useTranslations();
  const locale = t("locale");

  return (
    <section className="py-6">
      <div className="flex items-center justify-between pb-6 flex-wrap gap-4">
        <h1 className="text-2xl font-bold text-default-800">
          {t("Admins.title")}
        </h1>

        <Can permission={permissions.admins.create}>
          <Link href={`/${locale}/store-admin`}>
            <Button className="gap-2">
              <Icon icon="heroicons:plus" className="w-4 h-4" />
              <span>{t("Admins.StoreAdmins.title")}</span>
            </Button>
          </Link>
        </Can>
      </div>
      <AdminsTable />
    </section>
  );
}
