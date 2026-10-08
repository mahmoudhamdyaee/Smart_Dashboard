import "../assets/scss/globals.scss";
import "../assets/scss/theme.scss";
import "../assets/scss/tables.scss";
import { Inter } from "next/font/google";
import { siteConfig } from "@/config/site";
import Providers from "@/provider/providers";
import "simplebar-react/dist/simplebar.min.css";
import TanstackProvider from "@/provider/providers.client";
import AuthProvider from "@/provider/auth.provider";
import "flatpickr/dist/themes/light.css";
import DirectionProvider from "@/provider/direction.provider";
const inter = Inter({ subsets: ["latin"] });
import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

const locales = ["ar", "en"];

export const metadata = {
  title: {
    default: siteConfig.name,
    template: `%s - ${siteConfig.name}`,
  },
  description: siteConfig.description,
};

export default async function RootLayout({ children, params: { locale } }) {
  if (!locales.includes(locale)) {
    notFound();
  }

  const messages = await getMessages();
  const session = await getServerSession(authOptions);

  return (
    <html lang={locale} suppressHydrationWarning>
      <AuthProvider session={session}>
        <TanstackProvider>
          <Providers>
            <NextIntlClientProvider messages={messages}>
              <DirectionProvider lang={locale}>{children}</DirectionProvider>
            </NextIntlClientProvider>
          </Providers>
        </TanstackProvider>
      </AuthProvider>
    </html>
  );
}
