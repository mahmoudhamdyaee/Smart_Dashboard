import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import DashboardGreeting from "./DashboardGreeting";
import DashboardAnalyticsContent from "./DashboardOverviewClient";

export default async function Page() {
  const session = await getServerSession(authOptions);

  let hasOverviewPermission = false;
  const token = session?.accessToken;

  if (token) {
    try {
      const baseUrl = (process.env.NEXT_PUBLIC_BACKEND_BASE_URL || "").trim();
      const response = await fetch(`${baseUrl}/api/admin/dashboard/profile`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      if (response.ok) {
        const data = await response.json();
        hasOverviewPermission =
          data?.data?.permissions?.["analytics.overview_view"] === true;
      }
    } catch (error) {
      console.error("Error verifying analytics permission on server:", error);
    }
  }

  if (!hasOverviewPermission) {
    return <DashboardGreeting sessionUser={session?.user} />;
  }
  return <DashboardAnalyticsContent sessionUser={session?.user} />;
}
