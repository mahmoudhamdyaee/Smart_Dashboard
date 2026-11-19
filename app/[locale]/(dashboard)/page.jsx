"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useTranslations } from "next-intl";
import { useProfileStore } from "@/store";
import { format } from "date-fns";
import { Input } from "@/components/ui/input";
import { CircularProgress } from "@/components/ui/progress";
import { RealTimePulseCards } from "./components/RealTimePulseCards";
import { OmnichannelRevenueHub } from "./components/OmnichannelRevenueHub";
import { HomeTutoringDemandMap } from "./components/HomeTutoringDemandMap";
import { BranchCentersUtilization } from "./components/BranchCentersUtilization";
import { AcademicHealthRetention } from "./components/AcademicHealthRetention";
import { ShieldAlert, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

const Page = () => {
  const rootT = useTranslations();
  const t = useTranslations("SmartAnalytics");
  const { profile: userData } = useProfileStore();

  const [selectedMonth, setSelectedMonth] = useState(() =>
    format(new Date(), "yyyy-MM")
  );
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);

  const fetchOverview = useCallback(async () => {
    setLoading(true);
    const [year, month] = selectedMonth ? selectedMonth.split("-") : [];
    const queryParams = new URLSearchParams();
    if (year) queryParams.append("year", parseInt(year, 10).toString());
    if (month) queryParams.append("month", parseInt(month, 10).toString());

    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    const headers = {
      authorization: `Bearer ${token}`,
      Accept: "application/json",
    };
    const baseUrl = process.env.NEXT_PUBLIC_BACKEND_BASE_URL;

    try {
      const res = await fetch(
        `${baseUrl}/api/admin/analytics/overview?${queryParams.toString()}`,
        { headers }
      );

      if (res.ok) {
        const json = await res.json();
        setDashboardData(json.data || null);
      } else {
        try {
          const fallbackRes = await fetch(
            `${baseUrl}/api/admin/dashboard/overview?${queryParams.toString()}`,
            { headers }
          );
          if (fallbackRes.ok) {
            const fallbackJson = await fallbackRes.json();
            setDashboardData(fallbackJson.data || null);
          } else {
            setDashboardData(null);
          }
        } catch {
          setDashboardData(null);
        }
      }
    } catch (err) {
      console.error("Error fetching dashboard overview:", err);
      setDashboardData(null);
    } finally {
      setLoading(false);
    }
  }, [selectedMonth]);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  return (
    <div className="py-6 space-y-6">
      {/* 1. ترويسة الترحيب بالأعلى وشريط الفلترة الزمني */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border border-primary/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-default-900 tracking-tight">
            {rootT("welcome")} {userData?.name || "Admin"} 👋
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {t("dashboard.title")}
          </p>
        </div>

        {/* شريط الفلترة الشهري */}
        <div className="flex items-center gap-3 bg-card/90 p-2.5 rounded-xl border border-border shadow-xs">
          <label className="text-xs font-semibold text-default-700 whitespace-nowrap">
            {t("common.statsPeriod")}
          </label>
          <Input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="w-auto min-w-[160px] h-9 text-xs bg-background"
          />
          <Button
            size="icon"
            variant="ghost"
            className="h-8 w-8 text-muted-foreground hover:text-default-900"
            onClick={fetchOverview}
            title={t("common.refresh")}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          </Button>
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
          <p className="text-xs mt-1">
            {t("common.noDataSub")}
          </p>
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
          />

          {/* 4. كفاءة وإشغال مقرات وفروع المنصة */}
          <BranchCentersUtilization
            branches={dashboardData.branches_utilization || []}
          />

          {/* 5. مؤشرات النشاط الأكاديمي والاحتفاظ */}
          <AcademicHealthRetention
            academicHealth={dashboardData.academic_health || {}}
          />
        </>
      )}
    </div>
  );
};

export default Page;
