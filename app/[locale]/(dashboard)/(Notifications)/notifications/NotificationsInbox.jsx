"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  AlertCircle,
  Bell,
  Building2,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Home,
  Inbox,
  Layers,
  Loader2,
  MessageSquare,
  Package,
  PlayCircle,
  RefreshCw,
  Trash2,
  User,
  Video,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { useAdminNotifications } from "../hooks/useAdminNotifications";

const BOOKING_CATEGORIES = [
  { key: "", labelKey: "all" },
  { key: "online_single", labelKey: "online_single" },
  { key: "online_package", labelKey: "online_package" },
  { key: "recorded_course", labelKey: "recorded_course" },
  { key: "recorded_package", labelKey: "recorded_package" },
  { key: "branch", labelKey: "branch" },
  { key: "home", labelKey: "home" },
];

const getItemVisuals = (item) => {
  if (item.type === "late_reply") {
    return {
      Icon: MessageSquare,
      iconBg: "bg-warning/15 text-warning",
      badgeColor: "warning",
      labelType: "late_reply",
    };
  }

  switch (item.booking_category) {
    case "online_single":
      return {
        Icon: Video,
        iconBg: "bg-info/15 text-info",
        badgeColor: "info",
        labelType: "online_single",
      };
    case "online_package":
      return {
        Icon: Layers,
        iconBg: "bg-primary/15 text-primary",
        badgeColor: "default",
        labelType: "online_package",
      };
    case "recorded_course":
      return {
        Icon: PlayCircle,
        iconBg: "bg-success/15 text-success",
        badgeColor: "success",
        labelType: "recorded_course",
      };
    case "recorded_package":
      return {
        Icon: Package,
        iconBg: "bg-purple-500/15 text-purple-600 dark:text-purple-400",
        badgeColor: "secondary",
        labelType: "recorded_package",
      };
    case "branch":
      return {
        Icon: Building2,
        iconBg: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
        badgeColor: "dark",
        labelType: "branch",
      };
    case "home":
      return {
        Icon: Home,
        iconBg: "bg-destructive/15 text-destructive",
        badgeColor: "destructive",
        labelType: "home",
      };
    default:
      return {
        Icon: Bell,
        iconBg: "bg-primary/15 text-primary",
        badgeColor: "default",
        labelType: "booking_paid",
      };
  }
};

const formatBadgeCount = (value) => {
  const num = Number(value) || 0;
  if (num <= 0) return null;
  return num > 99 ? "99+" : String(num);
};

export default function NotificationsInbox() {
  const t = useTranslations("Notifications");
  const rootT = useTranslations();
  const locale = rootT("locale") || "ar";
  const router = useRouter();

  const [activeTab, setActiveTab] = useState("all");
  const [bookingCategory, setBookingCategory] = useState("");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [page, setPage] = useState(1);

  const {
    items,
    pagination,
    counts,
    loading,
    error,
    markingAll,
    deletingId,
    openingId,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    openLateReplyLesson,
  } = useAdminNotifications();

  const loadNotifications = useCallback(
    (overrides = {}) => {
      const nextCategory = overrides.category ?? activeTab;
      const nextBookingCategory =
        nextCategory === "late_reply"
          ? ""
          : overrides.booking_category ?? bookingCategory;
      const nextUnreadOnly = overrides.unread_only ?? unreadOnly;
      const nextPage = overrides.page ?? page;

      return fetchNotifications({
        category: nextCategory,
        booking_category: nextBookingCategory,
        unread_only: nextUnreadOnly,
        page: nextPage,
        per_page: 20,
      });
    },
    [activeTab, bookingCategory, fetchNotifications, page, unreadOnly],
  );

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const currentTabUnread =
    activeTab === "late_reply"
      ? counts?.late_reply_unread || 0
      : activeTab === "booking"
        ? counts?.booking_unread || 0
        : counts?.all_unread || 0;

  const hasFilters = Boolean(bookingCategory || unreadOnly);

  const handleTabChange = (value) => {
    setActiveTab(value);
    setPage(1);
    if (value !== "booking") {
      setBookingCategory("");
    }
  };

  const handleBookingCategoryChange = (value) => {
    setBookingCategory(value);
    setPage(1);
  };

  const handleUnreadToggle = (checked) => {
    setUnreadOnly(checked);
    setPage(1);
  };

  const handleMarkAllRead = async () => {
    if (currentTabUnread <= 0 || markingAll) return;
    const categoryArg =
      activeTab === "late_reply" || activeTab === "booking"
        ? activeTab
        : undefined;
    const ok = await markAllAsRead(categoryArg);
    if (ok && unreadOnly) {
      loadNotifications({ page: 1 });
      setPage(1);
    }
  };

  const handleItemClick = async (item) => {
    if (!item.is_read) {
      await markAsRead(item.id);
    }

    if (item.type === "late_reply") {
      await openLateReplyLesson(item.reference_id, item.meta);
      return;
    }

    if (item.action_url) {
      let targetPath = item.action_url.startsWith("/")
        ? item.action_url
        : `/${item.action_url}`;
      if (targetPath === "/teachers/payment-change-requests") {
        targetPath =
          item.meta?.teacher_type === "recorded_course"
            ? "/recorded-payment-change-requests"
            : "/payment-change-requests";
      }
      router.push(`/${locale}${targetPath}`);
    }
  };

  const handleDeleteClick = async (e, id) => {
    e.stopPropagation();
    await deleteNotification(id);
  };

  const getTypeLabel = (item, labelType) => {
    if (item.type === "late_reply") {
      return t("inbox.types.late_reply");
    }
    if (
      item.booking_category &&
      BOOKING_CATEGORIES.some((c) => c.key === item.booking_category)
    ) {
      return t(`inbox.bookingCategories.${item.booking_category}`);
    }
    return t(`inbox.types.${labelType}`);
  };

  const currentPage = pagination?.current_page || page;
  const lastPage = pagination?.last_page || 1;
  const totalItems = pagination?.total || 0;

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Bell className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold text-default-900">
                {t("inbox.title")}
              </h1>
              {counts?.all_unread > 0 && (
                <Badge color="destructive" variant="soft">
                  {t("inbox.unreadBadge", {
                    count: counts.all_unread > 99 ? "99+" : counts.all_unread,
                  })}
                </Badge>
              )}
            </div>
            <p className="mt-1 text-sm text-default-500">
              {t("inbox.subtitle")}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            color="secondary"
            size="sm"
            onClick={handleMarkAllRead}
            disabled={currentTabUnread <= 0 || markingAll || loading}
            className="gap-2"
          >
            {markingAll ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCheck className="h-4 w-4" />
            )}
            <span>{t("inbox.markAllRead")}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            color="secondary"
            size="icon"
            onClick={() => loadNotifications()}
            disabled={loading}
            aria-label={t("inbox.refresh")}
            title={t("inbox.refresh")}
            className="h-9 w-9"
          >
            <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
          </Button>
        </div>
      </div>

      {/* Tabs & Filters Card */}
      <Card>
        <CardContent className="p-4 space-y-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <Tabs
              value={activeTab}
              onValueChange={handleTabChange}
              dir={locale === "ar" ? "rtl" : "ltr"}
              className="w-full md:w-auto"
            >
              <TabsList className="grid w-full grid-cols-3 md:inline-flex md:w-auto h-auto min-h-10 gap-1">
                <TabsTrigger value="all" className="gap-2 py-1.5">
                  <span>{t("inbox.tabs.all")}</span>
                  {formatBadgeCount(counts?.all_unread) && (
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary/15 px-1.5 text-[11px] font-semibold text-primary">
                      {formatBadgeCount(counts.all_unread)}
                    </span>
                  )}
                </TabsTrigger>
                <TabsTrigger value="late_reply" className="gap-2 py-1.5">
                  <span>{t("inbox.tabs.lateReply")}</span>
                  {formatBadgeCount(counts?.late_reply_unread) && (
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-warning/20 px-1.5 text-[11px] font-semibold text-warning">
                      {formatBadgeCount(counts.late_reply_unread)}
                    </span>
                  )}
                </TabsTrigger>
                <TabsTrigger value="booking" className="gap-2 py-1.5">
                  <span>{t("inbox.tabs.bookings")}</span>
                  {formatBadgeCount(counts?.booking_unread) && (
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-success/20 px-1.5 text-[11px] font-semibold text-success">
                      {formatBadgeCount(counts.booking_unread)}
                    </span>
                  )}
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <label className="flex cursor-pointer items-center gap-2.5 self-start md:self-auto select-none">
              <Switch
                checked={unreadOnly}
                onCheckedChange={handleUnreadToggle}
                aria-label={t("inbox.unreadOnly")}
                size="sm"
              />
              <span className="text-sm font-medium text-default-700">
                {t("inbox.unreadOnly")}
              </span>
            </label>
          </div>

          {/* Booking Category Filter */}
          {activeTab === "booking" && (
            <div className="flex flex-wrap items-center gap-2 border-t border-default-200 pt-3">
              {BOOKING_CATEGORIES.map((category) => {
                const isActive = bookingCategory === category.key;
                return (
                  <button
                    key={category.key || "all"}
                    type="button"
                    onClick={() => handleBookingCategoryChange(category.key)}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                      isActive
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-default-200 bg-default-50 text-default-700 hover:bg-default-100 dark:bg-default-100/10 dark:hover:bg-default-100/20",
                    )}
                  >
                    {t(`inbox.bookingCategories.${category.labelKey}`)}
                  </button>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Content Area */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, index) => (
            <Card key={index}>
              <CardContent className="flex items-start gap-4 p-4">
                <Skeleton className="h-11 w-11 shrink-0 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-5 w-20 rounded-full" />
                  </div>
                  <Skeleton className="h-3.5 w-full max-w-xl" />
                  <Skeleton className="h-3 w-40" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : error ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-3 py-14 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertCircle className="h-6 w-6" />
            </div>
            <h2 className="text-base font-semibold text-default-900">
              {t("inbox.errorTitle")}
            </h2>
            <p className="max-w-md text-sm text-default-500">{error}</p>
            <Button
              type="button"
              size="sm"
              onClick={() => loadNotifications()}
              className="mt-1 gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              <span>{t("inbox.retry")}</span>
            </Button>
          </CardContent>
        </Card>
      ) : items.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-2 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-default-100 text-default-400">
              <Inbox className="h-7 w-7" />
            </div>
            <p className="text-base font-medium text-default-700">
              {hasFilters ? t("inbox.emptyFiltered") : t("inbox.empty")}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const { Icon, iconBg, badgeColor, labelType } =
              getItemVisuals(item);
            const isUnread = !item.is_read;
            const isDeleting = deletingId === item.id;
            const isOpening =
              item.type === "late_reply" &&
              String(openingId) === String(item.reference_id);
            const isClickable =
              item.type === "late_reply" || Boolean(item.action_url);

            return (
              <div
                key={item.id}
                role={isClickable ? "button" : undefined}
                tabIndex={isClickable ? 0 : undefined}
                onClick={isClickable ? () => handleItemClick(item) : undefined}
                onKeyDown={
                  isClickable
                    ? (e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleItemClick(item);
                        }
                      }
                    : undefined
                }
                className={cn(
                  "group relative flex items-start gap-3 sm:gap-4 rounded-xl border p-4 transition-all",
                  isClickable &&
                    "cursor-pointer hover:border-primary/40 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                  isUnread
                    ? "border-primary/25 bg-primary/[0.04] dark:bg-primary/10"
                    : "border-default-200 bg-card",
                )}
              >
                {/* Unread Indicator Dot */}
                {isUnread && (
                  <span
                    className="absolute top-4 ltr:right-4 rtl:left-4 h-2.5 w-2.5 rounded-full bg-primary ring-4 ring-primary/15"
                    aria-hidden="true"
                  />
                )}

                {/* Icon */}
                <div
                  className={cn(
                    "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
                    iconBg,
                  )}
                >
                  <Icon className="h-5 w-5" />
                </div>

                {/* Content */}
                <div className="min-w-0 flex-1 space-y-1.5 ltr:pr-6 rtl:pl-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3
                      className={cn(
                        "text-sm sm:text-base leading-snug",
                        isUnread
                          ? "font-semibold text-default-900"
                          : "font-medium text-default-700",
                      )}
                    >
                      {item.title}
                    </h3>
                    <Badge
                      color={badgeColor}
                      variant="soft"
                      className="text-[11px] font-medium"
                    >
                      {getTypeLabel(item, labelType)}
                    </Badge>
                  </div>

                  {item.body && (
                    <p className="text-sm text-default-600 leading-relaxed line-clamp-2">
                      {item.body}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs text-default-500">
                    {item.student_name && (
                      <span className="inline-flex items-center gap-1">
                        <User className="h-3.5 w-3.5" />
                        <span>
                          {t("inbox.studentLabel")}:{" "}
                          <strong className="font-medium text-default-700">
                            {item.student_name}
                          </strong>
                        </span>
                      </span>
                    )}
                    {item.created_at_human && (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        <span>{item.created_at_human}</span>
                      </span>
                    )}
                    {isClickable && (
                      <span className="inline-flex items-center gap-1 font-medium text-primary">
                        {isOpening ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : item.type === "late_reply" ? (
                          <ExternalLink className="h-3.5 w-3.5" />
                        ) : null}
                        <span>
                          {item.type === "late_reply"
                            ? t("inbox.openLesson")
                            : t("inbox.open")}
                        </span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Delete Button */}
                <div className="flex shrink-0 items-center self-center">
                  <Button
                    type="button"
                    variant="ghost"
                    color="destructive"
                    size="icon"
                    disabled={isDeleting}
                    onClick={(e) => handleDeleteClick(e, item.id)}
                    aria-label={t("inbox.delete")}
                    title={t("inbox.delete")}
                    className="h-8 w-8 rounded-full opacity-75 transition-opacity hover:opacity-100"
                  >
                    {isDeleting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {!loading && !error && totalItems > 0 && lastPage > 1 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-t border-default-200 pt-4">
          <p className="text-sm text-default-500">
            {t("inbox.totalItems", { count: totalItems })}
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              color="secondary"
              size="sm"
              disabled={currentPage <= 1 || loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="gap-1"
            >
              <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
              <span>{t("inbox.previous")}</span>
            </Button>
            <span className="px-2 text-sm font-medium text-default-700">
              {t("inbox.pageInfo", {
                current: currentPage,
                total: lastPage,
              })}
            </span>
            <Button
              type="button"
              variant="outline"
              color="secondary"
              size="sm"
              disabled={currentPage >= lastPage || loading}
              onClick={() => setPage((p) => Math.min(lastPage, p + 1))}
              className="gap-1"
            >
              <span>{t("inbox.next")}</span>
              <ChevronRight className="h-4 w-4 rtl:rotate-180" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
