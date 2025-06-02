import React from "react";
import { useTranslations } from "next-intl";
import StoreBranchesForm from "./StoreBranchesForm";

export default function SotreBranches() {
    const t = useTranslations();
    return (
        <section className="py-6">
            <div className="text-2xl font-medium text-default-800 py-8">
                {t("Branches.StoreBranches.title")}
            </div>
            <div className="form_container w-[90%] md:w-[50%] mx-auto min-h-[50vh]">
                < StoreBranchesForm />
            </div>
        </section>
    );
}
