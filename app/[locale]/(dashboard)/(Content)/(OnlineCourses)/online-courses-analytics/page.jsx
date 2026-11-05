import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import OnlineAnalyticsPage from "./OnlineAnalyticsPage";

export const metadata = {
  title: "إحصائيات وساعات الاونلاين | Smart Dashboard",
};

export default async function Page() {
  const session = await getServerSession(authOptions);

  return <OnlineAnalyticsPage session={session} />;
}

