"use client";
import { Bell } from "@/components/svg";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { useAdminNotifications } from "@/app/[locale]/(dashboard)/(Notifications)/hooks/useAdminNotifications";
import { useAdminFcm } from "@/app/[locale]/(dashboard)/(Notifications)/hooks/useAdminFcm";

const POLL_INTERVAL_MS = 60000;

const LateRepliesNotification = ({ locale }) => {
  const t = useTranslations("Notifications");
  const { unreadCount, fetchUnreadCount } = useAdminNotifications();

  useAdminFcm({
    locale,
    onMessageReceived: fetchUnreadCount,
  });

  useEffect(() => {
    fetchUnreadCount();

    const handleFocus = () => {
      fetchUnreadCount();
    };

    window.addEventListener("focus", handleFocus);
    const intervalId = setInterval(() => {
      fetchUnreadCount();
    }, POLL_INTERVAL_MS);

    return () => {
      window.removeEventListener("focus", handleFocus);
      clearInterval(intervalId);
    };
  }, [fetchUnreadCount]);

  return (
    <Button
      variant="ghost"
      size="icon"
      asChild
      className="relative md:h-9 md:w-9 h-8 w-8 hover:bg-default-100 dark:hover:bg-default-200 
      hover:text-primary text-default-500 dark:text-default-800 rounded-full"
    >
      <Link href={`/${locale}/notifications`} aria-label={t("inbox.title")}>
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <Badge className="min-w-4 h-4 px-1 text-[10px] font-bold items-center justify-center absolute left-[calc(100%-18px)] bottom-[calc(100%-16px)] ring-2 ring-primary-foreground bg-red-500 hover:bg-red-600 text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </Badge>
        )}
      </Link>
    </Button>
  );
};

export default LateRepliesNotification;
