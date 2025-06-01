"use client";
import React from "react";
import { useTranslations } from "next-intl";
import ShowBranchesTable from "./ShowBranchesTable";

export default function ShowBranches() {
    const t = useTranslations();
    return (
        <section className="py-6">
            <div className="flex items-center justify-between">
                <div className="text-2xl font-medium text-default-800 py-8">
                    {t("Branches.ShowBranches.title")}
                </div>
            </div>
            <ShowBranchesTable />
        </section>
    );
}