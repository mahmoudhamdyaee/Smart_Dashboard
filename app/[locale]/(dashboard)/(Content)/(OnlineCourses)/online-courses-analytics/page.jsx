import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import OnlineAnalyticsPage from "./OnlineAnalyticsPage";


export default async function Page() {
  const session = await getServerSession(authOptions);

  return <OnlineAnalyticsPage session={session} />;
}

