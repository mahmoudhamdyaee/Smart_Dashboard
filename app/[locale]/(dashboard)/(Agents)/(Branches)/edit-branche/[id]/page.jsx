"use client";
import React from "react";
import { useTranslations } from "next-intl";
import EditBranchesForm from "./EditBranchesForm";

export default function EditBranche() {
    const t = useTranslations();
    return (
        <section className="py-6">
            <div className="flex items-center justify-between">
                <div className="text-2xl font-medium text-default-800 py-8">
                    {t("Branches.EditBranches.title")}
                </div>
            </div>
            <div className="form_container w-[90%] md:w-[50%] mx-auto min-h-[50vh]">
                <EditBranchesForm />
            </div>
        </section >
    );
}