"use client";
import React from "react";
import { useTranslations } from "next-intl";
import AllUsersTable from "./AllUsersTable";
import { useAllUsersHook } from "../hooks/useAllUsersHook";
import AllUsersPaginationSection from "./AllUsersPaginationSection";
import ExportStudentsExcelButton from "./ExportStudentsExcelButton";
import DeleteAllStudentsButton from "./DeleteAllStudentsButton";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function ShowAllUsers() {
  const t = useTranslations();
  const allUsersHook = useAllUsersHook();

  return (
    <section className="py-6">
      <div className="flex items-center justify-between flex-wrap gap-4 py-8">
        <div className="text-2xl font-medium text-default-800">
          {t("Users.allUsers.title")}
        </div>

        <div className="flex items-center gap-4 flex-wrap">
          {/* Export Excel Button */}
          <Can permission={permissions.students.export}>
            <ExportStudentsExcelButton allUsersHook={allUsersHook} />
          </Can>

          {/* Delete All Students Button */}
          <Can permission={permissions.students.delete}>
            <DeleteAllStudentsButton allUsersHook={allUsersHook} />
          </Can>
          <Can permission={permissions.students.viewFinancials}>
            <div className="flex items-center gap-4 flex-wrap">
              {/* Show total users */}
              <div className="text-xl font-medium text-default-800 border-s ps-4 border-default-300">
                {t("Users.total")}: {allUsersHook.pagination?.total}
              </div>
              {/* Show total paid */}
              <div className="text-xl font-medium text-default-800 border-s ps-4 border-default-300">
                {t("Users.totalPaid")}: {allUsersHook.totalPaid}
              </div>
            </div>
          </Can>
        </div>
      </div>
      <AllUsersTable allUsersHook={allUsersHook} />
      <div className="pagination my-4">
        <AllUsersPaginationSection allUsersHook={allUsersHook} />
      </div>
    </section>
  );
}
