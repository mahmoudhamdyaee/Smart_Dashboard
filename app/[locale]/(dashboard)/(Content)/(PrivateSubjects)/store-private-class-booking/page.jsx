"use client";
import React from "react";
import { useTranslations } from "next-intl";
import StorePrivateBookingForm from "./StorePrivateBookingForm";

export default function StorePrivateBookingPage() {
  const t = useTranslations();

  return (
    <section className="py-6">
      <div className="text-2xl font-medium text-default-800 py-8">
        {t("PrivateClasses.createBooking")}
      </div>
      <div className="form_container w-[90%] md:w-[70%] mx-auto min-h-[50vh]">
        <StorePrivateBookingForm />
      </div>
    </section>
  );
}

