"use client";
import React from "react";
import { useTranslations } from "next-intl";
import StoreBookForm from "./StoreBookForm";

export default function AddBook({ searchParams }) {
  const t = useTranslations();
  return (
    <section className="py-6">
      <div className="text-2xl font-medium text-default-800 py-8">
        {t("Books.StoreBooks.title")}
        {searchParams?.title ? ` - ${searchParams.title}` : ""}
      </div>
      <div className="form_container w-[90%] md:w-[50%] mx-auto min-h-[50vh]">
        <StoreBookForm grade={searchParams?.grade_id} />
      </div>
    </section>
  );
}
