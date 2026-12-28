import { getTranslations } from "next-intl/server";
import NotificationsInbox from "./NotificationsInbox";

export async function generateMetadata() {
  const t = await getTranslations("Notifications");
  return {
    title: t("inbox.title"),
  };
}

export default function NotificationsPage() {
  return (
    <section className="py-6">
      <NotificationsInbox />
    </section>
  );
}
