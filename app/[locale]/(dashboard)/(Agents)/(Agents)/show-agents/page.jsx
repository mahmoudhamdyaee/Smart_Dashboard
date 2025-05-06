"use client";
import React from "react";
import { useTranslations } from "next-intl";
import { CircularProgress } from "@/components/ui/progress";
import AgentsTable from "./AgentsTable";
import { useAgentsHook } from "../hooks/useAgentsHook";
import PaginationSection from "./PaginationSection";

export default function ShowAgents() {
  const t = useTranslations();
  const agentsHook = useAgentsHook();

  return (
    <section className="py-6">
      <div className="flex items-center justify-between">
        <div className="text-2xl font-medium text-default-800 py-8">
          {t("Agents.title")}
        </div>
        {/* Show total Agents */}
        <div className="text-2xl font-medium text-default-800 py-8">
          {t("Agents.total")}: {agentsHook.pagination?.total}
        </div>
      </div>
      <AgentsTable agentsHook={agentsHook} />
      <div className="pagination my-4">
        <PaginationSection agentsHook={agentsHook} />
      </div>
    </section>
  );
}
