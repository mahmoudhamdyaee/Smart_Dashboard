"use client";
import React from "react";
import { useTranslations, useLocale } from "next-intl";
import { Button } from "@/components/ui/button";
import { Icon } from "@iconify/react";
import { useRouter } from "next/navigation";
import { useAdminMeetingsHook } from "../hooks/useAdminMeetingsHook";
import AdminMeetingsTable from "./AdminMeetingsTable";
import CommonPagination from "@/components/CommonPagination";

import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function ShowAdminMeetings() {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const adminMeetingsHook = useAdminMeetingsHook();
  const { pagination, page, setPage } = adminMeetingsHook;

  return (
    <section className="py-6">
      <div className="flex items-center justify-between flex-wrap gap-4 py-8">
        <div className="text-2xl font-medium text-default-800">
          {t("AdminMeetings.title")}
        </div>

        <div className="flex items-center gap-4 flex-wrap">
          <Can permission={permissions.meetings.create}>
            <Button
              onClick={() => router.push(`/${locale}/store-admin-meeting`)}
              className="flex items-center gap-2"
            >
              <Icon icon="heroicons:plus" className="h-5 w-5" />
              {t("AdminMeetings.createMeeting")}
            </Button>
          </Can>
        </div>
      </div>

      <AdminMeetingsTable adminMeetingsHook={adminMeetingsHook} />

      <div className="pagination my-4">
        <CommonPagination
          pagination={pagination}
          page={page}
          setPage={setPage}
        />
      </div>
    </section>
  );
}
