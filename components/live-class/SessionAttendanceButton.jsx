"use client";

import React, { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Icon } from "@iconify/react";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const ROLE_BADGE_CLASSES = {
  admin: "border-primary/25 bg-primary/10 text-primary hover:bg-primary/10",
  teacher: "border-info/25 bg-info/10 text-info hover:bg-info/10",
  student: "border-success/25 bg-success/10 text-success hover:bg-success/10",
};

function getRoleBadgeClass(role) {
  return (
    ROLE_BADGE_CLASSES[String(role || "").toLowerCase()] ||
    "border-border bg-secondary/60 text-muted-foreground hover:bg-secondary/60"
  );
}

function formatDateTimeParts(value, locale) {
  if (!value) return null;
  const normalized =
    typeof value === "string" && value.includes(" ") && !value.includes("T")
      ? value.replace(" ", "T")
      : value;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return { time: String(value), date: null };

  const lang = locale === "ar" ? "ar-EG" : "en-US";
  try {
    const time = new Intl.DateTimeFormat(lang, {
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
    const dateLabel = new Intl.DateTimeFormat(lang, {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(date);
    return { time, date: dateLabel };
  } catch {
    return { time: String(value), date: null };
  }
}

function DateTimeDisplay({
  value,
  locale,
  showDate = false,
  alignEnd = false,
}) {
  const parts = formatDateTimeParts(value, locale);
  if (!parts) return <span className="text-default-700">---</span>;

  if (!showDate || !parts.date) {
    return (
      <span className="text-default-700 tabular-nums">{parts.time}</span>
    );
  }

  return (
    <div
      className={cn(
        "inline-flex flex-col gap-0.5 tabular-nums",
        alignEnd ? "items-end" : "items-start"
      )}
    >
      <span className="inline-flex items-center gap-1 font-semibold text-default-800 leading-tight whitespace-nowrap">
        <Icon
          icon="heroicons:clock"
          className="h-3 w-3 text-muted-foreground/80 shrink-0"
        />
        <span>{parts.time}</span>
      </span>
      <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground leading-tight whitespace-nowrap">
        <Icon
          icon="heroicons:calendar"
          className="h-3 w-3 opacity-70 shrink-0"
        />
        <span>{parts.date}</span>
      </span>
    </div>
  );
}

function formatFallbackDuration(seconds, locale) {
  if (seconds == null || Number.isNaN(Number(seconds))) return "---";
  const total = Math.max(0, Math.floor(Number(seconds)));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;

  if (locale === "ar") {
    if (hours > 0) return `${hours} س ${minutes} د`;
    if (minutes > 0) return `${minutes} دقيقة`;
    return `${secs} ث`;
  }
  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m`;
  return `${secs}s`;
}

function ParticipantBadges({ name, isGuest, isActive, t, nameClassName }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className={cn("font-semibold text-default-900", nameClassName)}>
        {name}
      </span>
      {isGuest && (
        <Badge
          variant="outline"
          color="secondary"
          className="text-[10px] px-1.5 py-0"
        >
          {t("guest")}
        </Badge>
      )}
      {isActive && (
        <Badge
          variant="soft"
          color="success"
          className="text-[10px] px-1.5 py-0 gap-1"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
          {t("active")}
        </Badge>
      )}
    </div>
  );
}

function LeaveTimeCell({
  isActive,
  value,
  locale,
  showDate = false,
  alignEnd = false,
  t,
}) {
  return isActive ? (
    <span className="font-medium text-emerald-600 dark:text-emerald-400">
      {t("stillInSession")}
    </span>
  ) : (
    <DateTimeDisplay
      value={value}
      locale={locale}
      showDate={showDate}
      alignEnd={alignEnd}
    />
  );
}

function ExpandIntervalsButton({ isExpanded, count, onToggle, t, className }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={cn(
        "inline-flex items-center gap-1 font-medium text-primary hover:underline",
        className
      )}
    >
      <Icon
        icon={isExpanded ? "heroicons:chevron-up" : "heroicons:chevron-down"}
        className="h-3.5 w-3.5"
      />
      <span>
        {isExpanded ? t("hideIntervals") : t("showIntervals", { count })}
      </span>
    </button>
  );
}

function IntervalsList({
  intervals,
  rowKey,
  locale,
  showDate = false,
  t,
  compact = false,
}) {
  return (
    <div className="space-y-1.5 border-s-2 border-primary/30 ps-3">
      {intervals.map((interval, iIdx) => {
        const duration =
          interval?.duration_human ||
          formatFallbackDuration(interval?.duration_seconds, locale);
        return (
          <div
            key={`${rowKey}_interval_${iIdx}`}
            className={cn(
              "text-muted-foreground tabular-nums",
              compact
                ? "rounded bg-muted/40 p-2 text-[11px] space-y-1.5"
                : "flex flex-wrap items-start justify-between gap-2 text-xs py-1"
            )}
          >
            <span className="font-semibold text-default-800">
              {t("intervalNumber", { number: iIdx + 1 })}
            </span>
            <div
              className={cn(
                compact
                  ? "space-y-1"
                  : "flex flex-wrap items-start gap-4"
              )}
            >
              <div
                className={cn(
                  showDate && "flex items-start gap-1.5",
                  compact && showDate && "justify-between"
                )}
              >
                <span>{t("table.joinTime")}: </span>
                <DateTimeDisplay
                  value={interval?.joined_at}
                  locale={locale}
                  showDate={showDate}
                  alignEnd={compact && showDate}
                />
              </div>
              <div
                className={cn(
                  showDate && "flex items-start gap-1.5",
                  compact && showDate && "justify-between"
                )}
              >
                <span>{t("table.leaveTime")}: </span>
                <LeaveTimeCell
                  isActive={Boolean(interval?.is_active)}
                  value={interval?.left_at}
                  locale={locale}
                  showDate={showDate}
                  alignEnd={compact && showDate}
                  t={t}
                />
              </div>
              <div className="font-semibold text-default-900">{duration}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function SessionAttendanceButton({
  attendance = [],
  sessionTitle = "",
  showDate = false,
  className = "",
}) {
  const t = useTranslations("attendance");
  const locale = useLocale();
  const isRtl = locale === "ar";
  const [open, setOpen] = useState(false);
  const [expandedKeys, setExpandedKeys] = useState(() => new Set());

  const { rows, summary } = useMemo(() => {
    const list = (Array.isArray(attendance) ? attendance : []).filter(
      (p) => !String(p?.identity || p?.name || "").startsWith("EG_")
    );
    let teachers = 0;
    let students = 0;
    let admins = 0;
    let hasActive = false;

    const normalized = list.map((p, idx) => {
      const role = String(p?.role || "").toLowerCase();
      if (role === "teacher") teachers += 1;
      else if (role === "student") students += 1;
      else if (role === "admin") admins += 1;
      if (p?.is_active === true) hasActive = true;

      const intervals = Array.isArray(p?.intervals) ? p.intervals : [];
      const roleLabel =
        p?.role_label ||
        (role === "teacher" || role === "student" || role === "admin"
          ? t(`roles.${role}`)
          : p?.role || "---");

      return {
        rowKey: p?.identity || `${p?.name || "p"}_${idx}`,
        name: p?.name || p?.identity || "---",
        isGuest: Boolean(p?.is_guest),
        isActive: Boolean(p?.is_active),
        roleLabel,
        roleBadgeClass: getRoleBadgeClass(role),
        firstJoinedAt: p?.first_joined_at,
        lastLeftAt: p?.last_left_at,
        duration:
          p?.duration_human ||
          formatFallbackDuration(p?.total_duration_seconds, locale),
        intervals,
        intervalsCount: intervals.length || p?.joins_count,
        hasMultiple: Number(p?.joins_count || 0) > 1 || intervals.length > 1,
      };
    });

    return {
      rows: normalized,
      summary: { total: list.length, teachers, students, admins, hasActive },
    };
  }, [attendance, locale, t]);

  const toggleExpand = (key) => {
    setExpandedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  if (rows.length === 0) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 text-xs text-muted-foreground whitespace-nowrap",
          className
        )}
      >
        <Icon icon="heroicons:users" className="h-3.5 w-3.5 opacity-60" />
        <span>{t("noAttendance")}</span>
      </span>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen(true);
        }}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1 text-xs font-medium text-default-800 shadow-2xs transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring whitespace-nowrap",
          summary.hasActive &&
            "border-emerald-500/40 bg-emerald-500/5 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10 hover:text-emerald-700 dark:hover:text-emerald-200",
          className
        )}
        aria-label={t("title")}
      >
        {summary.hasActive && (
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
        )}
        <Icon icon="heroicons:user-group" className="h-3.5 w-3.5 shrink-0" />
        <span className="tabular-nums font-semibold">{summary.total}</span>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          dir={isRtl ? "rtl" : "ltr"}
          size="4xl"
          className="max-h-[85vh] flex flex-col gap-4"
        >
          <DialogHeader className="border-b border-border pb-3 pe-6">
            <DialogTitle className="flex items-center gap-2 text-base sm:text-lg font-bold text-default-900">
              <Icon
                icon="heroicons:user-group"
                className="h-5 w-5 text-primary shrink-0"
              />
              <span>{t("title")}</span>
            </DialogTitle>
            {sessionTitle && (
              <DialogDescription className="text-xs sm:text-sm text-muted-foreground">
                {sessionTitle}
              </DialogDescription>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-2">
              {[
                { label: t("total"), value: summary.total, cls: "" },
                {
                  label: t("teachers"),
                  value: summary.teachers,
                  cls: ROLE_BADGE_CLASSES.teacher,
                },
                {
                  label: t("students"),
                  value: summary.students,
                  cls: ROLE_BADGE_CLASSES.student,
                },
                {
                  label: t("admins"),
                  value: summary.admins,
                  cls: ROLE_BADGE_CLASSES.admin,
                },
              ].map((chip) => (
                <Badge
                  key={chip.label}
                  variant="outline"
                  color="secondary"
                  className={cn("gap-1.5 text-xs", chip.cls)}
                >
                  <span>{chip.label}:</span>
                  <span className="font-bold tabular-nums">{chip.value}</span>
                </Badge>
              ))}
            </div>
          </DialogHeader>

          <div className="overflow-y-auto flex-1 -mx-1 px-1">
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto rounded-lg border border-border">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-xs font-semibold text-muted-foreground border-b border-border">
                  <tr>
                    <th className="py-2.5 px-3 text-start">
                      {t("table.participant")}
                    </th>
                    <th className="py-2.5 px-3 text-start">{t("table.role")}</th>
                    <th className="py-2.5 px-3 text-start">
                      {t("table.joinTime")}
                    </th>
                    <th className="py-2.5 px-3 text-start">
                      {t("table.leaveTime")}
                    </th>
                    <th className="py-2.5 px-3 text-start">
                      {t("table.duration")}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {rows.map((r) => {
                    const isExpanded = expandedKeys.has(r.rowKey);
                    return (
                      <React.Fragment key={r.rowKey}>
                        <tr className="hover:bg-muted/30 transition-colors">
                          <td className="py-2.5 px-3 align-top">
                            <ParticipantBadges
                              name={r.name}
                              isGuest={r.isGuest}
                              isActive={r.isActive}
                              t={t}
                            />
                            {r.hasMultiple && (
                              <ExpandIntervalsButton
                                isExpanded={isExpanded}
                                count={r.intervalsCount}
                                onToggle={() => toggleExpand(r.rowKey)}
                                t={t}
                                className="mt-1 text-[11px]"
                              />
                            )}
                          </td>
                          <td className="py-2.5 px-3 align-top whitespace-nowrap">
                            <Badge
                              variant="outline"
                              className={cn("text-[11px]", r.roleBadgeClass)}
                            >
                              {r.roleLabel}
                            </Badge>
                          </td>
                          <td className="py-2.5 px-3 align-top text-xs whitespace-nowrap">
                            <DateTimeDisplay
                              value={r.firstJoinedAt}
                              locale={locale}
                              showDate={showDate}
                            />
                          </td>
                          <td className="py-2.5 px-3 align-top text-xs whitespace-nowrap">
                            <LeaveTimeCell
                              isActive={r.isActive}
                              value={r.lastLeftAt}
                              locale={locale}
                              showDate={showDate}
                              t={t}
                            />
                          </td>
                          <td className="py-2.5 px-3 align-top text-xs font-semibold text-default-900 whitespace-nowrap tabular-nums">
                            {r.duration}
                          </td>
                        </tr>

                        {r.hasMultiple && isExpanded && r.intervals.length > 0 && (
                          <tr className="bg-muted/25">
                            <td colSpan={5} className="py-2 px-4">
                              <IntervalsList
                                intervals={r.intervals}
                                rowKey={r.rowKey}
                                locale={locale}
                                showDate={showDate}
                                t={t}
                              />
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden space-y-2.5">
              {rows.map((r) => {
                const isExpanded = expandedKeys.has(r.rowKey);
                return (
                  <div
                    key={r.rowKey}
                    className="rounded-lg border border-border bg-card p-3 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <ParticipantBadges
                        name={r.name}
                        isGuest={r.isGuest}
                        isActive={r.isActive}
                        t={t}
                        nameClassName="text-sm"
                      />
                      <Badge
                        variant="outline"
                        className={cn("text-[11px]", r.roleBadgeClass)}
                      >
                        {r.roleLabel}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 gap-1.5 text-xs text-muted-foreground border-t border-border/60 pt-2">
                      <div className="flex items-start justify-between gap-2">
                        <span>{t("table.joinTime")}:</span>
                        <DateTimeDisplay
                          value={r.firstJoinedAt}
                          locale={locale}
                          showDate={showDate}
                          alignEnd
                        />
                      </div>
                      <div className="flex items-start justify-between gap-2">
                        <span>{t("table.leaveTime")}:</span>
                        <LeaveTimeCell
                          isActive={r.isActive}
                          value={r.lastLeftAt}
                          locale={locale}
                          showDate={showDate}
                          alignEnd
                          t={t}
                        />
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span>{t("table.duration")}:</span>
                        <span className="font-semibold text-default-900 tabular-nums">
                          {r.duration}
                        </span>
                      </div>
                    </div>

                    {r.hasMultiple && (
                      <div className="pt-1 border-t border-border/60 space-y-2">
                        <ExpandIntervalsButton
                          isExpanded={isExpanded}
                          count={r.intervalsCount}
                          onToggle={() => toggleExpand(r.rowKey)}
                          t={t}
                          className="text-xs"
                        />
                        {isExpanded && r.intervals.length > 0 && (
                          <IntervalsList
                            intervals={r.intervals}
                            rowKey={`${r.rowKey}_m`}
                            locale={locale}
                            showDate={showDate}
                            t={t}
                            compact
                          />
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
