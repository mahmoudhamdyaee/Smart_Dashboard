"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CircularProgress } from "@/components/ui/progress";
import CommonLabel from "@/components/CommonLabel";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function AdvanceModal({
  isOpen,
  onClose,
  teacher,
  selectedMonth,
  onSuccess,
}) {
  const t = useTranslations();
  const locale = useLocale();

  const [amount, setAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [inlineError, setInlineError] = useState("");

  const handleClose = () => {
    setAmount("");
    setNotes("");
    setInlineError("");
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setInlineError("");

    if (!amount || Number(amount) <= 0) {
      setInlineError(t("settlements.advances.amountRequired"));
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/teachers/${teacher?.id || teacher?.teacher_id}/advances`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            authorization: `Bearer ${token}`,
            "Accept-Language": locale,
          },
          body: JSON.stringify({
            amount: Number(amount),
            notes: notes.trim(),
            month: selectedMonth,
          }),
        },
      );

      const result = await res.json();

      if (!res.ok) {
        // Extract server-side validation error message (e.g. 422 response)
        const errorMsg =
          result?.errors?.amount?.[0] ||
          result?.message ||
          t("settlements.advances.errorExceedLimit");
        setInlineError(errorMsg);
      } else {
        handleClose();
        if (onSuccess) onSuccess();
      }
    } catch (err) {
      console.error("Advance submit error:", err);
      setInlineError(t("settlements.advances.failed"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent dir={locale === "ar" ? "rtl" : "ltr"} size="sm" className="sm:max-w-[450px]">
        <DialogHeader>
          <DialogTitle className="text-start text-lg font-semibold">
            {t("settlements.advances.title")} (
            {teacher?.name || teacher?.teacher_name || ""})
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          {/* Amount Field */}
          <div className="space-y-1">
            <CommonLabel label={t("settlements.advances.amount")}>
              <Input
                type="number"
                step="any"
                min="1"
                placeholder={t("settlements.advances.amountPlaceholder")}
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setInlineError("");
                }}
                className={`bg-background ${inlineError ? "border-destructive focus-visible:ring-destructive" : ""}`}
                required
              />
            </CommonLabel>
            {inlineError && (
              <p className="text-xs text-destructive mt-1 font-medium">
                {inlineError}
              </p>
            )}
          </div>

          {/* Notes Field */}
          <div className="space-y-1">
            <CommonLabel
              label={t("settlements.advances.notes") || "ملاحظات (اختياري)"}
            >
              <Input
                type="text"
                placeholder={
                  t("settlements.advances.notesPlaceholder") || "سبب السلفة..."
                }
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="bg-background"
              />
            </CommonLabel>
          </div>

          {selectedMonth && (
            <div className="text-xs text-muted-foreground bg-muted/50 p-2 rounded">
              {t("settlements.advances.monthNotice")}
              : <strong>{selectedMonth}</strong>
            </div>
          )}
          <DialogFooter
            dir={locale === "ar" ? "rtl" : "ltr"}
            className="pt-4 flex gap-2"
          >
            <Can permission={permissions.teachersSettlement.advance}>
              <Button type="submit" disabled={submitting}>
                {submitting ? (
                  <>
                    <CircularProgress
                      value="50"
                      color="primary"
                      loading
                      size="xs"
                      className="w-4 h-4 mr-2 rtl:ml-2 rtl:mr-0"
                    />
                    {t("settlements.advances.submitting") || "جاري الحفظ..."}
                  </>
                ) : (
                  t("settlements.advances.save") || "حفظ السلفة"
                )}
              </Button>
            </Can>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={submitting}
            >
              {t("settlements.advances.cancel") || "إلغاء"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
