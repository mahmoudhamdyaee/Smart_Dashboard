"use client";
import React from "react";
import { useTranslations } from "next-intl";
import { CircularProgress } from "@/components/ui/progress";
import AgentsStorageTable from "./AgentsStorageTable";
import { useAgentsHook } from "../hooks/useAgentsHook";

export default function ShowAgents() {
  const t = useTranslations();
  const { loading } = useAgentsHook();

  return (
    <section className="py-6">
      <div className="text-2xl font-medium text-default-800 py-8">
        {t("Agents.title")}
      </div>
      <AgentsStorageTable />
    </section>
  );
}
