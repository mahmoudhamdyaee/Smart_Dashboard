"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Icon } from "@iconify/react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

export default function Forbidden() {
  const router = useRouter();
  const t = useTranslations();
  const locale = t("locale");
  const isRtl = locale === "ar";

  return (
    <div className="min-h-[75vh] flex items-center justify-center p-4">
      <Card className="max-w-xl w-full border border-border/60 shadow-xl bg-card/95 backdrop-blur-sm overflow-hidden text-center">
        <CardContent className="pt-10 pb-8 px-6 sm:px-10 flex flex-col items-center">
          {/* Icon Badge */}
          <div className="relative mb-6">
            <div className="w-24 h-24 rounded-full bg-destructive/10 text-destructive flex items-center justify-center border-2 border-destructive/20 shadow-inner">
              <Icon icon="heroicons:shield-exclamation" className="w-12 h-12" />
            </div>
          </div>

          {/* Error code & title */}
          <span className="text-xs uppercase tracking-widest font-bold px-3 py-1 rounded-full bg-destructive/10 text-destructive mt-5 mb-5">
            HTTP 403 Forbidden
          </span>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground mb-3">
            {isRtl ? "غير مصرح لك بالوصول إلى هذه الصفحة" : "Access Denied / Forbidden"}
          </h1>

          {/* Action buttons */}
          <div className="flex mt-10 flex-wrap gap-3 justify-center w-full">
            <Button
              variant="outline"
              onClick={() => router.back()}
              className="gap-2 min-w-[130px]"
            >
              <Icon icon="heroicons:arrow-left" className={`w-4 h-4 ${isRtl ? "rotate-180" : ""}`} />
              {isRtl ? "الصفحة السابقة" : "Go Back"}
            </Button>

            <Button
              onClick={() => router.push(`/${locale}`)}
              className="gap-2 min-w-[150px]"
            >
              <Icon icon="heroicons:home" className="w-4 h-4" />
              {isRtl ? "الرئيسية" : "Dashboard Home"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
