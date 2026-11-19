"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Building, MapPin, Users, Package } from "lucide-react";

export const BranchCentersUtilization = ({ branches = [] }) => {
  const t = useTranslations("SmartAnalytics");

  return (
    <Card className="shadow-sm mb-6">
      <CardHeader className="border-b border-border pb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-amber-500/10 text-amber-600 rounded-lg">
            <Building className="w-5 h-5" />
          </div>
          <div>
            <CardTitle className="text-base font-bold text-default-900">
              {t("dashboard.branchesUtilizationTitle")}
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">
              {t("dashboard.branchesUtilizationSub")}
            </p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-5">
        {branches.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground text-sm">
            {t("common.noData")}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {branches.map((b, idx) => (
              <div
                key={b.branch_id || idx}
                className="p-4 rounded-xl border border-border bg-card hover:border-amber-500/40 transition-colors space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-bold text-sm text-default-900">
                      {b.branch_name}
                    </h4>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                      <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span>{b.location}</span>
                    </div>
                  </div>
                  <Badge variant="soft" color="warning" className="text-xs font-semibold">
                    {t("dashboard.activeBranch")}
                  </Badge>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-border/60 text-center">
                  <div className="p-2 rounded-lg bg-default-50">
                    <span className="text-[10px] text-muted-foreground block">{t("dashboard.activeSubscribers")}</span>
                    <span className="text-sm font-bold text-default-900 flex items-center justify-center gap-1 mt-0.5">
                      <Users className="w-3.5 h-3.5 text-primary" />
                      {b.active_subscriptions_count}
                    </span>
                  </div>

                  <div className="p-2 rounded-lg bg-default-50">
                    <span className="text-[10px] text-muted-foreground block">{t("dashboard.inPersonPackages")}</span>
                    <span className="text-sm font-bold text-default-900 flex items-center justify-center gap-1 mt-0.5">
                      <Package className="w-3.5 h-3.5 text-amber-500" />
                      {b.packages_count}
                    </span>
                  </div>

                  <div className="p-2 rounded-lg bg-default-50">
                    <span className="text-[10px] text-muted-foreground block">{t("dashboard.branchRevenue")}</span>
                    <span className="text-sm font-bold text-success flex items-center justify-center gap-0.5 mt-0.5">
                      {Number(b.revenue_kwd || 0).toLocaleString()} <span className="text-[10px]">{t("common.kwd")}</span>
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
