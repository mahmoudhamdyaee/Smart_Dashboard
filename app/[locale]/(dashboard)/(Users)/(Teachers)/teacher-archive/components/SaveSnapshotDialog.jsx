"use client";

import React, { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Loader2, Camera } from "lucide-react";
import { getDefaultAcademicYear } from "../utils";

export default function SaveSnapshotDialog({
  open,
  onClose,
  onSave,
  isSaving,
}) {
  const t = useTranslations("TeacherArchive");
  const locale = useLocale();
  const dir = locale === "ar" ? "rtl" : "ltr";

  const [academicYear, setAcademicYear] = useState(getDefaultAcademicYear());
  const [termId, setTermId] = useState("1");
  const [periodLabel, setPeriodLabel] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (open) {
      setAcademicYear(getDefaultAcademicYear());
      setTermId("1");
      setPeriodLabel("");
      setNotes("");
    }
  }, [open]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await onSave?.({
      academic_year: academicYear,
      term_id: termId,
      period_label: periodLabel,
      notes,
    });
    if (res?.success) {
      onClose?.();
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && !isSaving && onClose?.()}>
      <DialogContent dir={dir} size="lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-primary" />
            <span>{t("snapshot.title")}</span>
          </DialogTitle>
          <DialogDescription>{t("snapshot.description")}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-default-700 mb-1.5 block">
                {t("snapshot.academicYear")}
              </label>
              <Input
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                placeholder="2026/2027"
                disabled={isSaving}
                dir="ltr"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-default-700 mb-1.5 block">
                {t("snapshot.term")}
              </label>
              <select
                value={termId}
                onChange={(e) => setTermId(e.target.value)}
                disabled={isSaving}
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="1">{t("terms.term1")}</option>
                <option value="2">{t("terms.term2")}</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-default-700 mb-1.5 block">
              {t("snapshot.periodLabel")}
            </label>
            <Input
              value={periodLabel}
              onChange={(e) => setPeriodLabel(e.target.value)}
              placeholder={t("snapshot.periodLabelPlaceholder")}
              disabled={isSaving}
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-default-700 mb-1.5 block">
              {t("snapshot.notes")}
            </label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t("snapshot.notesPlaceholder")}
              rows={3}
              disabled={isSaving}
            />
          </div>

          <DialogFooter className="gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSaving}
            >
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={isSaving} className="gap-1.5">
              {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {isSaving ? t("snapshot.saving") : t("snapshot.submit")}
              </span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
