"use client";
import { useTranslations } from "next-intl";
import { Icon } from "@iconify/react";

export default function PackageDayFilter({ selectedDay, onDayChange }) {
  const t = useTranslations();

  const days = [
    {
      value: "all",
      label: t("Students.subscribe.days.all"),
    },
    {
      value: "saturday",
      label: t("Students.subscribe.days.saturday"),
    },
    {
      value: "sunday",
      label: t("Students.subscribe.days.sunday"),
    },
    {
      value: "monday",
      label: t("Students.subscribe.days.monday"),
    },
    {
      value: "tuesday",
      label: t("Students.subscribe.days.tuesday"),
    },
    {
      value: "wednesday",
      label: t("Students.subscribe.days.wednesday"),
    },
    {
      value: "thursday",
      label: t("Students.subscribe.days.thursday"),
    },
    {
      value: "friday",
      label: t("Students.subscribe.days.friday"),
    },
  ];

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-1.5">
        {days.map((day) => {
          const isActive = selectedDay === day.value;
          return (
            <button
              key={day.value}
              type="button"
              onClick={() => onDayChange(day.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                isActive
                  ? "bg-primary text-white shadow-sm ring-2 ring-primary/20 font-semibold"
                  : "bg-default-100 text-default-700 hover:bg-default-200 dark:hover:bg-default-700"
              }`}
            >
              {day.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
