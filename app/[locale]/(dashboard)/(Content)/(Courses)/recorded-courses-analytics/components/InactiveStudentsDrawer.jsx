"use client";

import React, { useState, useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  // SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CircularProgress } from "@/components/ui/progress";
import {
  MessageSquare,
  Phone,
  Calendar,
  Clock,
  UserX,
  AlertCircle,
} from "lucide-react";

export const InactiveStudentsDrawer = ({
  isOpen,
  onClose,
  courseId,
  courseName,
}) => {
  const t = useTranslations("SmartAnalytics");

  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const locale = useLocale();
  const isAr = locale === "ar";

  useEffect(() => {
    if (!isOpen || !courseId) return;

    let isMounted = true;
    setLoading(true);
    setError(null);

    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;

    fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/analytics/course-inactive-students/${courseId}`,
      {
        headers: {
          authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      },
    )
      .then((res) => {
        if (!res.ok) throw new Error("تعذر جلب قائمة الطلاب الخاملين للمادة");
        return res.json();
      })
      .then((json) => {
        if (isMounted) setData(json.data || null);
      })
      .catch((err) => {
        console.error("Error fetching inactive students:", err);
        if (isMounted) setError(err.message || "حدث خطأ أثناء تحميل البيانات");
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, courseId]);

  const students = data?.students || [];
  const totalInactive = data?.total_inactive ?? students.length;

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side={isAr ? "right" : "left"}
        dir={isAr ? "rtl" : "ltr"}
        className="w-full sm:max-w-md md:max-w-lg p-0 flex flex-col"
      >
        {/* Header */}
        <SheetHeader className="p-5 border-b border-border bg-default-50">
          <SheetTitle className="text-base font-bold text-default-900">
            {t("recorded.inactiveDrawerTitle")}{" "}
            {courseName || data?.course_name || ""}
          </SheetTitle>
          {/* <SheetDescription className="text-xs text-muted-foreground mt-0.5">
            {t("recorded.inactiveDrawerSub")}
          </SheetDescription> */}
          <div className="flex items-center gap-2 mt-2">
            <Badge
              color="destructive"
              variant="soft"
              className="text-xs font-semibold"
            >
              {t("recorded.totalInactiveStudents")} {totalInactive}{" "}
              {t("common.student")}
            </Badge>
          </div>
        </SheetHeader>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-64 gap-3 text-muted-foreground">
              <CircularProgress loading size="md" />
              <p className="text-xs">{t("common.loading")}</p>
            </div>
          ) : error ? (
            <div className="p-4 rounded-xl bg-destructive/10 text-destructive text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : students.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-muted-foreground border border-dashed border-border rounded-xl p-6 text-center">
              <UserX className="w-8 h-8 text-muted-foreground/60 mb-2" />
              <p className="text-sm font-medium">
                {t("recorded.noInactiveStudents")}
              </p>
              <p className="text-xs mt-1">
                {t("recorded.noInactiveStudentsSub")}
              </p>
            </div>
          ) : (
            students.map((student) => (
              <div
                key={student.user_id}
                className="p-4 rounded-xl border border-border bg-card hover:border-primary/40 transition-colors shadow-xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="font-bold text-sm text-default-900">
                      {student.name}
                    </h4>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1">
                      <Phone className="w-3.5 h-3.5" />
                      <span dir="ltr">{student.phone}</span>
                    </div>
                  </div>

                  {student.whatsapp_url && (
                    <Button
                      size="sm"
                      className="bg-[#25D366] hover:bg-[#20bd5a] text-white gap-1.5 text-xs font-semibold shadow-xs"
                      asChild
                    >
                      <a
                        href={student.whatsapp_url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        {t("recorded.whatsapp")}
                      </a>
                    </Button>
                  )}
                </div>

                <div className="mt-3 pt-3 border-t border-border/60 flex flex-wrap items-center justify-between text-xs text-muted-foreground gap-2">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {t("recorded.subscriptionDate")}{" "}
                    {student.subscribed_at
                      ? new Date(student.subscribed_at).toLocaleDateString()
                      : "—"}
                  </span>

                  <Badge
                    variant="outline"
                    className="text-xs font-medium bg-muted/40"
                  >
                    <Clock className="w-3 h-3 mr-1" />
                    {t("recorded.subscribedSince")}{" "}
                    {student.days_since_subscription ?? 0} {t("recorded.days")}
                  </Badge>
                </div>
              </div>
            ))
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
};
