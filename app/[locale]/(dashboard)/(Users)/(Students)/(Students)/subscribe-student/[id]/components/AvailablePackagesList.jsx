"use client";
import { useTranslations } from "next-intl";
import { Icon } from "@iconify/react";
import { CircularProgress } from "@/components/ui/progress";
import { renderTextWithNewlines } from "@/lib/utils";

export default function AvailablePackagesList({
  packages,
  loading,
  selectedPackages,
  onTogglePackage,
  lessonType,
}) {
  const t = useTranslations();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-white dark:bg-card border border-border rounded-xl">
        <CircularProgress
          value="50"
          color="dark"
          loading
          size="sm"
          className="w-8 h-8 text-primary mb-3"
        />
        <p className="text-sm text-default-600">
          {t("Students.subscribe.loadingPackages") ||
            "جاري تحميل الباقات المتاحة..."}
        </p>
      </div>
    );
  }

  if (!packages || packages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-white dark:bg-card border border-dashed border-border rounded-xl text-center">
        <div className="w-12 h-12 rounded-full bg-default-100 dark:bg-default-800 flex items-center justify-center text-default-400 mb-3">
          <Icon icon="lucide:package-open" className="w-6 h-6" />
        </div>
        <p className="text-sm font-medium text-default-700">
          {t("Students.subscribe.noPackagesAvailable")}
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3.5">
      {packages.map((pkg) => {
        const isSelected = selectedPackages.some(
          (item) => String(item.id) === String(pkg.id),
        );

        const teacherName = pkg.teacher_name || null;

        const timeStr =
          pkg.from_time && pkg.to_time
            ? `${pkg.from_time} - ${pkg.to_time}`
            : pkg.time || "";

        const price = pkg.price_after_discount;
        const originalPrice = pkg.price;

        return (
          <div
            key={pkg.id}
            onClick={() => onTogglePackage(pkg)}
            className={`cursor-pointer rounded-xl p-4 border transition-all relative flex flex-col justify-between gap-3 ${
              isSelected
                ? "bg-primary/5 dark:bg-primary/15 border-primary shadow-md ring-2 ring-primary/30"
                : "bg-white dark:bg-card border-border hover:border-primary/50 hover:shadow-sm"
            }`}
          >
            {/* Header: Name + Checkbox Indicator */}
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                    {pkg.course_name}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-default-900">
                  {renderTextWithNewlines(pkg.name)}
                </h4>
              </div>

              {/* Selection Checkbox */}
              <div
                className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all ${
                  isSelected
                    ? "bg-primary text-white shadow-sm"
                    : "border-2 border-default-300 dark:border-default-700 bg-default-50 dark:bg-default-800"
                }`}
              >
                {isSelected && (
                  <Icon icon="lucide:check" className="w-4 h-4 stroke-[3]" />
                )}
              </div>
            </div>

            {/* Info Grid */}
            <div className="grid grid-cols-2 gap-2 text-xs text-default-600 dark:text-white bg-default-50/60 p-2.5 rounded-lg">
              {teacherName && (
                <div className="flex items-center gap-1.5 truncate">
                  <Icon
                    icon="lucide:user"
                    className="w-3.5 h-3.5 text-primary flex-shrink-0"
                  />
                  <span className="truncate">{teacherName}</span>
                </div>
              )}

              {(pkg.week_day || timeStr) && (
                <div className="flex items-center gap-1.5 truncate">
                  <Icon
                    icon="lucide:clock"
                    className="w-3.5 h-3.5  flex-shrink-0"
                  />
                  <span className="truncate">
                    {pkg.week_day} {timeStr ? `(${timeStr})` : ""}
                  </span>
                </div>
              )}

              {pkg.number_of_sessions && (
                <div className="flex items-center gap-1.5">
                  <Icon
                    icon="lucide:calendar-days"
                    className="w-3.5 h-3.5 text-primary flex-shrink-0"
                  />
                  <span>
                    {pkg.number_of_sessions}{" "}
                    {t("Students.subscribe.sessionsCount")}
                  </span>
                </div>
              )}

              {price !== undefined && price !== null && (
                <div className="flex items-center gap-1.5 font-bold text-primary">
                  <Icon
                    icon="lucide:tag"
                    className="w-3.5 h-3.5 flex-shrink-0"
                  />
                  <span>
                    {price} {t("Students.subscribe.kwd")}
                  </span>
                  {originalPrice && (
                    <span className="line-through text-default-400 text-[10px] font-normal">
                      {originalPrice}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
