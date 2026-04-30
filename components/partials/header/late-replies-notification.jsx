"use client";
import { Bell } from "@/components/svg";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useLateRepliesHook } from "@/app/[locale]/(dashboard)/(Notifications)/hooks/useLateReplies";
import { useEffect, useMemo } from "react";

const LateRepliesNotification = ({ locale }) => {
  const { allComments, getNotifications } = useLateRepliesHook();

  const count = useMemo(
    () => allComments?.filter((n) => !n.is_read_by_admin)?.length || 0,
    [allComments],
  );
  useEffect(() => {
    getNotifications();
  }, []);

  return (
    <Button
      variant="ghost"
      size="icon"
      asChild
      className="relative md:h-9 md:w-9 h-8 w-8 hover:bg-default-100 dark:hover:bg-default-200 
      hover:text-primary text-default-500 dark:text-default-800 rounded-full"
    >
      <Link href={`/${locale}/late-replies`}>
        <Bell className="h-5 w-5" />
        {count > 0 && (
          <Badge className="w-4 h-4 p-0 text-[10px] font-bold items-center justify-center absolute left-[calc(100%-18px)] bottom-[calc(100%-16px)] ring-2 ring-primary-foreground bg-red-500 hover:bg-red-600">
            {count > 99 ? "99+" : count}
          </Badge>
        )}
      </Link>
    </Button>
  );
};

export default LateRepliesNotification;
