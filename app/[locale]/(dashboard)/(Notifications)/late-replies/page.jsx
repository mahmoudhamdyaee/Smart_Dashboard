import { redirect } from "next/navigation";

export default function LateRepliesRedirectPage({ params }) {
  const locale = params?.locale || "ar";
  redirect(`/${locale}/notifications`);
}
