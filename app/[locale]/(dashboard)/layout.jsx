import DashBoardLayoutProvider from "@/provider/dashboard.layout.provider";
import { authOptions } from "@/lib/auth";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

const layout = async ({ children, params: { locale } }) => {
  const session = await getServerSession(authOptions);
  if (!session?.user?.phone) {
    redirect(`/${locale}/auth/login`);
  }

  return (
    <DashBoardLayoutProvider
      locale={locale}
      token={session.accessToken}
    >
      {children}
    </DashBoardLayoutProvider>
  );
};

export default layout;
