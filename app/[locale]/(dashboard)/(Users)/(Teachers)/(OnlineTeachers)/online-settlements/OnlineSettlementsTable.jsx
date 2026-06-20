"use client";

import { useTranslations } from "next-intl";
import { useSettlementTeacherHook } from "../hooks/useSettlementTeacher";
import SettlementsTable from "../components/SettlementsTable";

export default function OnlineSettlementsTable() {
  const t = useTranslations();
  const hookData = useSettlementTeacherHook();

  return (
    <SettlementsTable
      title={t("settlements.title")}
      isArchive={false}
      {...hookData}
    />
  );
}
