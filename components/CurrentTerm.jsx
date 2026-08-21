"use client";
import { useLocale, useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { useCurrentTerm } from "@/hooks/useCurrentTerm";

export default function CurrentTerm({ className, ...props }) {
  const t = useTranslations("CurrentTerm");
  const { data } = useCurrentTerm();
  const locale = useLocale();
  const dir = locale === "ar" ? "ltr" : "rtl";

  if (!data) return null;

  const termText =
    String(data.current_term) === "1" ? t("firstTerm") : t("secondTerm");

  return (
    <div
      className={cn("inline-flex flex-col gap-0.5", className)}
      {...props}
    >
      <span className="font-semibold text-default-900 leading-tight text-base">
        {termText}
      </span>
      {data.end_date && (
        <span className="text-sm text-muted-foreground leading-tight">
          {t("endsOn")} <span dir={dir}>{data.end_date}</span>
        </span>
      )}
    </div>
  );
}
