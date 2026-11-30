"use client";

import React from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";
import { CircularProgress } from "@/components/ui/progress";
import { RealTimePulseCards } from "./components/RealTimePulseCards";
import { OmnichannelRevenueHub } from "./components/OmnichannelRevenueHub";
import { HomeTutoringDemandMap } from "./components/HomeTutoringDemandMap";
import { BranchCentersUtilization } from "./components/BranchCentersUtilization";
import { AcademicHealthRetention } from "./components/AcademicHealthRetention";
import { ShieldAlert } from "lucide-react";
import { useDashboardOverviewHook } from "./hooks/useDashboardOverviewHook";

export default function DashboardAnalyticsContent({ sessionUser }) {
  const rootT = useTranslations();
  const t = useTranslations("SmartAnalytics");
  const locale = useLocale();
  const dir = locale === "ar" ? "rtl" : "ltr";

  const displayName = sessionUser?.name || "Admin";
  const { selectedMonth, setSelectedMonth, loading, dashboardData } =
    useDashboardOverviewHook();

  return (
    <div className="py-6 space-y-6">
      {/* 1. ترويسة الترحيب بالأعلى وشريط الفلترة الزمني */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border border-primary/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-default-900 tracking-tight">
            {rootT("welcome")} {displayName} 👋
          </h1>
        </div>

        {/* شريط الفلترة الشهري وزر متابعة الحصص */}
        <div className="flex flex-wrap items-center gap-3 p-1.5">
          <Can permission={permissions.liveSessions.view}>
            <Link href={`/${locale}/live-sessions`}>
              <Button type="button" size="sm" className="h-9 gap-2 shadow-sm">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                </span>
                <span>{rootT("sideLinks.LiveSessions")}</span>
              </Button>
            </Link>
          </Can>

          <label className="text-xs font-semibold text-default-700 whitespace-nowrap">
            {t("common.statsPeriod")}
          </label>
          <Input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="w-auto min-w-[160px] h-9 text-xs bg-background"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center h-80 gap-3 text-muted-foreground">
          <CircularProgress loading size="md" />
          <p className="text-sm font-medium">{t("common.loading")}</p>
        </div>
      ) : !dashboardData ? (
        <div className="flex flex-col items-center justify-center h-64 text-muted-foreground border border-dashed border-border rounded-2xl p-6 text-center">
          <ShieldAlert className="w-10 h-10 text-muted-foreground/60 mb-2" />
          <p className="text-base font-semibold">{t("common.noData")}</p>
          <p className="text-xs mt-1">{t("common.noDataSub")}</p>
        </div>
      ) : (
        <>
          {/* 1. شريط كروت النبض اللحظي والمهام العاجلة */}
          <RealTimePulseCards pulse={dashboardData.pulse} />

          {/* 2. المركز المالي الموحد لقنوات الدخل الأربعة */}
          <OmnichannelRevenueHub revenueHub={dashboardData.revenue_hub} />

          {/* 3. خريطة ورادار الطلب الجغرافي للتدريس المنزلي بالمحافظات */}
          <HomeTutoringDemandMap
            governorates={dashboardData.home_tutoring_by_governorate || []}
            dir={dir}
          />

          {/* 4. كفاءة وإشغال مقرات وفروع المنصة */}
          <BranchCentersUtilization
            branches={dashboardData.branches_utilization || []}
          />

          {/* 5. مؤشرات النشاط الأكاديمي والاحتفاظ */}
          <AcademicHealthRetention
            academicHealth={dashboardData.academic_health || {}}
            dir={dir}
          />
        </>
      )}
    </div>
  );
}
