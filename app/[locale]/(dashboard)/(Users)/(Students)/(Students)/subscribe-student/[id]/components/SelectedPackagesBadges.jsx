"use client";
import React, { useMemo } from "react";
import { useTranslations } from "next-intl";
import { Icon } from "@iconify/react";
import { renderTextWithNewlines } from "@/lib/utils";

export default function SelectedPackagesBadges({
  selectedPackages,
  onRemovePackage,
}) {
  const t = useTranslations();

  const totalPrice = useMemo(
    () =>
      selectedPackages.reduce((sum, pkg) => {
        const p = Number(pkg.price_after_discount || pkg.price || 0);
        return sum + p;
      }, 0),
    [selectedPackages],
  );
  if (!selectedPackages || selectedPackages.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-col gap-3 p-4 bg-primary/5 dark:bg-primary/10 border border-primary/20 rounded-xl">
      {/* Header with count and clear button */}
      <div className="flex items-center gap-2">
        <Icon icon="lucide:check-square" className="w-4 h-4 text-primary" />
        <span className="text-sm font-bold text-default-900">
          {t("Students.subscribe.selectedPackagesTitle")}
        </span>
        <span className="text-xs px-2 py-0.5 rounded-full bg-primary text-white font-semibold">
          {selectedPackages.length}
        </span>
      </div>

      {/* Badges List with 'x' button */}
      <div className="flex flex-col gap-2.5">
        {selectedPackages.map((pkg) => {
          const title = renderTextWithNewlines(pkg.name);
          const dayTime =
            pkg.week_day || pkg.from_time
              ? `(${pkg.week_day} ${pkg.from_time})`
              : "";
          const price = pkg.price_after_discount || pkg.price;

          return (
            <div
              key={pkg.id}
              className="inline-flex items-center justify-between gap-2 bg-white dark:bg-card border border-primary/30 text-default-800 p-3 rounded-lg shadow-sm text-xs font-medium transition-all hover:border-primary"
            >
              <div className="flex items-center gap-2">
                <span className="font-semibold text-default-900">{title}</span>
                {dayTime && (
                  <span className="text-default-500 text-[11px]">
                    {dayTime}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {price !== undefined && price !== null && (
                  <span className="font-bold text-primary text-[11px]">
                    {price} {t("Students.subscribe.kwd")}
                  </span>
                )}
                {/* Close/Remove 'x' button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemovePackage(pkg.id);
                  }}
                  className="w-4 h-4 rounded-full bg-default-100 dark:bg-default-800 hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-900/40 dark:hover:text-red-400 flex items-center justify-center transition-colors ms-1"
                  title={t("Students.subscribe.remove")}
                >
                  <Icon icon="lucide:x" className="w-3 h-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary / Total Amount */}
      {totalPrice > 0 && (
        <div className="pt-2 border-t border-primary/10 flex items-center justify-between text-xs text-default-700">
          <span>{t("Students.subscribe.totalPrice")}</span>
          <span className="text-sm font-bold text-primary">
            {totalPrice} {t("Students.subscribe.kwd")}
          </span>
        </div>
      )}
    </div>
  );
}
