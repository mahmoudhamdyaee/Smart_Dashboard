"use client";
import React from "react";
import { useTranslations, useLocale } from "next-intl";
import { Button } from "@/components/ui/button";
import { Icon } from "@iconify/react";
import { useRouter } from "next/navigation";
import BooksTable from "./BooksTable";

import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function ShowGrades({ params, searchParams }) {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const id = params.id;

  return (
    <section className="py-6">
      <div className="flex items-center justify-between flex-wrap gap-4 py-8">
        <div className="text-2xl font-medium text-default-800">
          {searchParams?.title}
        </div>
        <Can permission={permissions.books.create}>
          <Button
            onClick={() =>
              router.push(
                `/${locale}/add-book?grade_id=${id}&title=${encodeURIComponent(
                  searchParams?.title || ""
                )}`
              )
            }
            className="flex items-center gap-2"
          >
            <Icon icon="heroicons:plus" className="h-5 w-5" />
            {t("Books.StoreBooks.title")}
          </Button>
        </Can>
      </div>
      <BooksTable locale={locale} />
    </section>
  );
}

