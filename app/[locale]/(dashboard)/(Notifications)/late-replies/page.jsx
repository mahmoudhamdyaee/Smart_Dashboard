import { getTranslations } from "next-intl/server";
import LateRepliesTable from "./LateRepliesTable";

export default async function LateRepliesPage() {
  const t = await getTranslations("Notifications");

  return (
    <section className="py-6">
      <div className="text-2xl font-medium text-default-800 py-8">
        {t("lateReplies.title")}
      </div>
      <LateRepliesTable />
    </section>
  );
}
