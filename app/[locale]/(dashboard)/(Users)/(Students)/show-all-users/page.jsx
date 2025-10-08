"use client";
import React from "react";
import { useTranslations } from "next-intl";
import AllUsersTable from "./AllUsersTable";
import { useAllUsersHook } from "../hooks/useAllUsersHook";
import AllUsersPaginationSection from "./AllUsersPaginationSection";

export default function ShowAllUsers() {
  const t = useTranslations();
  const allUsersHook = useAllUsersHook();

  return (
    <section className="py-6">
      <div className="flex items-center justify-between">
        <div className="text-2xl font-medium text-default-800 py-8">
          {t("Users.allUsers.title")}
        </div>
        {/* Show total users */}
        <div className="text-2xl font-medium text-default-800 py-8">
          {t("Users.total")}: {allUsersHook.pagination?.total}
        </div>
      </div>
      <AllUsersTable allUsersHook={allUsersHook} />
      <div className="pagination my-4">
        <AllUsersPaginationSection allUsersHook={allUsersHook} />
      </div>
    </section>
  );
}
