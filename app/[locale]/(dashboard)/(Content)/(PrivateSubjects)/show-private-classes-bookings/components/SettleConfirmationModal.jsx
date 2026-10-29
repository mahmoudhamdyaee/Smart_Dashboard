"use client";
import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Icon } from "@iconify/react";
import { CircularProgress } from "@/components/ui/progress";
import { useTranslations } from "next-intl";

export default function SettleConfirmationModal({
  open,
  onClose,
  booking,
  onConfirm,
  loading = false,
}) {
  const t = useTranslations();
  const locale = t("locale");
  const isAr = locale === "ar";

  if (!booking) return null;

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent size="md" className="border-t-4 border-t-success">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-success/10 text-success flex items-center justify-center">
              <Icon icon="heroicons:check-badge" className="w-6 h-6" />
            </div>
            <div>
              <DialogTitle className="text-lg font-bold text-foreground">
                {t("PrivateClasses.settleModal.title")}
              </DialogTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                {isAr ? "اعتماد الحصة وتصفية المستحقات المالية رسمياً" : "Approve lesson and settle financial shares"}
              </p>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 my-2 text-sm">
          <p className="text-muted-foreground leading-relaxed">
            {t("PrivateClasses.settleModal.description")}
          </p>

          {/* Details Box */}
          <div className="p-4 rounded-lg bg-muted/40 border border-border/70 space-y-2.5">
            <div className="flex justify-between items-center text-xs">
              <span className="text-muted-foreground">{t("PrivateClasses.table.student")}:</span>
              <span className="font-semibold text-foreground">{booking.student_name || booking.name}</span>
            </div>

            <div className="flex justify-between items-center text-xs">
              <span className="text-muted-foreground">{t("PrivateClasses.table.teacher")}:</span>
              <span className="font-semibold text-foreground">{booking.teacher_name}</span>
            </div>

            <div className="flex justify-between items-center text-xs">
              <span className="text-muted-foreground">{t("PrivateClasses.table.subject")}:</span>
              <span className="font-medium text-foreground">{booking.private_subject_name}</span>
            </div>

            <div className="border-t border-border/60 my-2 pt-2 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">{t("PrivateClasses.settleModal.totalPrice")}</span>
                <span className="font-bold text-foreground">
                  {booking.total_price} {t("PrivateClasses.currency")}
                </span>
              </div>

              <div className="flex justify-between items-center text-green-700 dark:text-green-400 font-medium">
                <span>{t("PrivateClasses.settleModal.teacherDue")}</span>
                <span className="font-bold">
                  {booking.teacher_share} {t("PrivateClasses.currency")} (80%)
                </span>
              </div>

              <div className="flex justify-between items-center text-primary font-medium">
                <span>{t("PrivateClasses.settleModal.platformProfit")}</span>
                <span className="font-bold">
                  {booking.platform_share} {t("PrivateClasses.currency")} (20%)
                </span>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-md bg-amber-500/10 border border-amber-500/20 text-xs text-amber-700 dark:text-amber-400 flex items-start gap-2">
            <Icon icon="heroicons:information-circle" className="w-5 h-5 shrink-0 mt-0.5" />
            <span>
              {isAr
                ? "تنبيه: عند الضغط على تأكيد، سيتم ترحيل مبلغ الـ 20% (ربح المنصة) ليظهر في إحصائيات المبيعات والأرباح الخارجية للداشبورد."
                : "Note: Confirming will credit the 20% platform profit into general sales & profits statistics."}
            </span>
          </div>
        </div>

        <DialogFooter className="pt-2 flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            color="secondary"
            onClick={onClose}
            disabled={loading}
          >
            {t("PrivateClasses.settleModal.cancelButton")}
          </Button>
          <Button
            type="button"
            color="success"
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-2"
            onClick={() => onConfirm(booking.id)}
            disabled={loading}
          >
            {loading ? (
              <>
                <CircularProgress size="xs" color="success" loading />
                <span>{t("PrivateClasses.settleModal.loading")}</span>
              </>
            ) : (
              <>
                <Icon icon="heroicons:check" className="w-4 h-4" />
                <span>{t("PrivateClasses.settleModal.confirmButton")}</span>
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

