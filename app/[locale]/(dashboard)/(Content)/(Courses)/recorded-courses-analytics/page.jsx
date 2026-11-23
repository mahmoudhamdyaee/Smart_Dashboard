import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import RecordedAnalyticsPage from "./RecordedAnalyticsPage";


export default async function Page() {
  const session = await getServerSession(authOptions);

  return <RecordedAnalyticsPage session={session} />;
}

