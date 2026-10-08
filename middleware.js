import createIntlMiddleware from "next-intl/middleware";
import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import { normalizePathname } from "./src/permissions/routes.js";

const intlMiddleware = createIntlMiddleware({
  locales: ["en", "ar"],
  defaultLocale: "ar",
});

export default async function middleware(req) {
  // 1. تشغيل next-intl middleware أولاً
  const response = intlMiddleware(req);

  // إذا قام next-intl بعمل redirect (مثلاً لإضافة البادئة /ar/ أو تبديل اللغة)، نرجع الـ response فوراً
  if (response.headers.get("location")) {
    return response;
  }

  const pathname = req.nextUrl.pathname;

  // 2. استخراج اللغة الحالية (/ar أو /en) والمسار النظيف بدون بادئة اللغة
  const localeMatch = pathname.match(/^\/(ar|en)(?:\/|$)/);
  const locale = localeMatch ? localeMatch[1] : "ar";
  const cleanPath = normalizePathname(pathname);

  // 3. استثناء مسارات المصادقة (مثل /ar/auth/login) لتسمح بالدخول بدون تسجيل
  if (cleanPath.startsWith("/auth")) {
    return response;
  }

  // 4. فحص تسجيل الدخول لجميع المسارات المحمية في الداشبورد أولاً
  const token = await getToken({
    req,
    secret: process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET,
  });

  if (!token) {
    const loginUrl = new URL(`/${locale}/auth/login`, req.url);
    loginUrl.searchParams.set("callbackUrl", req.url);
    return NextResponse.redirect(loginUrl);
  }

  return response;
}

export const config = {
  matcher: ["/", "/(ar|en)/:path*"],
};
