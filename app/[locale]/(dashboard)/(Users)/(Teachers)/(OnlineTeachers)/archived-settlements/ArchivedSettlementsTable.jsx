"use client";

import { useTranslations } from "next-intl";
import { useSettlementArchiveHook } from "../hooks/useSettlementArchive";
import SettlementsTable from "../components/SettlementsTable";

export default function ArchivedSettlementsTable() {
  const t = useTranslations();
  const hookData = useSettlementArchiveHook();

  return (
    <SettlementsTable
      title={t("settlements.archive_title")}
      isArchive={true}
      {...hookData}
    />
  );
}
