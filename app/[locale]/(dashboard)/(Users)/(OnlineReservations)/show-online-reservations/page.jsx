"use client";
import React from "react";
import { useTranslations } from "next-intl";
import { CircularProgress } from "@/components/ui/progress";
import ReservationsTable from "./ReservationsTable";
import { useOnlineReservationsHook } from "../hooks/useOnlineReservationsHook";
import PaginationSection from "./PaginationSection";

export default function ShowOnlineReservations() {
  const t = useTranslations();
  const reservationsHook = useOnlineReservationsHook();

  return (
    <section className="py-6">
      <div className="flex items-center justify-between">
        <div className="text-2xl font-medium text-default-800 py-8">
          {t("sideLinks.ShowOnlineReservations")}
        </div>
        {/* Show total reservations */}
        <div className="text-2xl font-medium text-default-800 py-8">
          {t("Reservations.total")}: {reservationsHook.pagination?.total}
        </div>
      </div>
      <ReservationsTable reservationsHook={reservationsHook} />
      <div className="pagination my-4">
        <PaginationSection reservationsHook={reservationsHook} />
      </div>
    </section>
  );
}
