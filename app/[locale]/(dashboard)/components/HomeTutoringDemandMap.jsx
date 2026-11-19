"use client";

import React from "react";
import { useTranslations } from "next-intl";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { MapPin, CheckCircle, Clock } from "lucide-react";

export const HomeTutoringDemandMap = ({ governorates = [] }) => {
  const t = useTranslations("SmartAnalytics");

  const totalOrders = governorates.reduce(
    (acc, curr) => acc + (Number(curr.orders_count) || 0),
    0
  );
  const totalRevenue = governorates.reduce(
    (acc, curr) => acc + (Number(curr.revenue_kwd) || 0),
    0
  );

  return (
    <Card className="shadow-sm mb-6 overflow-hidden">
      <CardHeader className="border-b border-border pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-purple-500/10 text-purple-600 rounded-lg">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-base font-bold text-default-900">
                {t("dashboard.demandMapTitle")}
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                {t("dashboard.demandMapSub")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <Badge variant="soft" color="secondary" className="font-semibold">
              {t("dashboard.totalOrders")} {totalOrders}
            </Badge>
            <Badge variant="soft" color="success" className="font-semibold">
              {t("dashboard.totalSales")} {totalRevenue.toLocaleString()} {t("common.kwd")}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-default-50">
            <TableRow>
              <TableHead className="py-3.5 px-6 text-start">{t("dashboard.governorate")}</TableHead>
              <TableHead className="py-3.5 px-4 text-center">{t("dashboard.ordersCount")}</TableHead>
              <TableHead className="py-3.5 px-4 text-center">{t("dashboard.revenueAmount")}</TableHead>
              <TableHead className="py-3.5 px-6 text-center min-w-[200px]">{t("dashboard.governorateShare")}</TableHead>
              <TableHead className="py-3.5 px-6 text-center">{t("dashboard.statuses")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-border">
            {governorates.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                  {t("common.noData")}
                </TableCell>
              </TableRow>
            ) : (
              governorates.map((item, idx) => {
                const percentage = Number(item.percentage || 0);

                return (
                  <TableRow key={item.governorate || idx} className="hover:bg-muted/50 transition-colors">
                    <TableCell className="py-4 px-6 font-semibold text-default-900">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-purple-500 shrink-0" />
                        <span>{item.governorate}</span>
                      </div>
                    </TableCell>
                    <TableCell className="py-4 px-4 text-center font-bold text-default-800">
                      {item.orders_count} {t("common.orders")}
                    </TableCell>
                    <TableCell className="py-4 px-4 text-center font-bold text-success">
                      {Number(item.revenue_kwd || 0).toLocaleString()} {t("common.kwd")}
                    </TableCell>
                    <TableCell className="py-4 px-6">
                      <div className="flex items-center gap-2.5">
                        <Progress
                          value={percentage}
                          color="primary"
                          size="sm"
                          className="flex-1"
                        />
                        <span className="text-xs font-bold text-primary min-w-[35px] text-left">
                          {percentage}%
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="py-4 px-6 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <Badge
                          variant="soft"
                          color="success"
                          className="text-xs gap-1 font-medium"
                        >
                          <CheckCircle className="w-3 h-3" />
                          {t("dashboard.completedOrders")} ({item.completed_count || 0})
                        </Badge>
                        <Badge
                          variant="soft"
                          color="warning"
                          className="text-xs gap-1 font-medium"
                        >
                          <Clock className="w-3 h-3" />
                          {t("dashboard.pendingOrders")} ({item.pending_count || 0})
                        </Badge>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
};
