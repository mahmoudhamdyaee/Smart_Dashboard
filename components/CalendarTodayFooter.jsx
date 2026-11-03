"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { useLocale } from "next-intl";
import { cn } from "@/lib/utils";

export default function CalendarTodayFooter({
  onSelect,
  onSelectToday,
  onClear,
  todayLabel,
  clearLabel,
  className,
}) {
  const locale = useLocale();
  const isAr = locale === "ar";

  const handleToday = () => {
    const today = new Date();
    if (onSelect) onSelect(today);
    else if (onSelectToday) onSelectToday(today);
  };

  const handleClear = () => {
    if (onClear) onClear();
    else if (onSelect) onSelect(null);
  };

  return (
    <div
      className={cn(
        "pt-1 border-t flex items-center justify-between gap-1 select-none",
        className,
      )}
    >
      {onClear && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-xs h-7 text-muted-foreground  font-medium"
          onClick={handleClear}
        >
          {clearLabel || (isAr ? "مسح" : "Clear")}
        </Button>
      )}
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="text-xs h-7 text-primary font-medium"
        onClick={handleToday}
      >
        {todayLabel || (isAr ? "اليوم" : "Today")}
      </Button>
    </div>
  );
}

export { CalendarTodayFooter };

