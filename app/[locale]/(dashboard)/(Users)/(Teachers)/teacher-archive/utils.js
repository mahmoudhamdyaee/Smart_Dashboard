"use client";

export function formatNumber(value, decimals = 2) {
  const num = Number(value ?? 0);
  if (Number.isNaN(num)) return "0";
  return num.toLocaleString("en-US", {
    minimumFractionDigits: decimals === 0 ? 0 : num % 1 === 0 ? 0 : decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatCurrency(value, currency, locale = "ar") {
  const symbol =
    currency === "egp"
      ? locale === "ar"
        ? "ج.م"
        : "EGP"
      : locale === "ar"
        ? "د.ك"
        : "KWD";
  return `${formatNumber(value, currency === "kwd" ? 3 : 2)} ${symbol}`;
}

export function formatSignedDiff(value, decimals = 2) {
  const num = Number(value ?? 0);
  if (Number.isNaN(num) || num === 0) return "0";
  const prefix = num > 0 ? "+" : "";
  return `${prefix}${formatNumber(num, decimals)}`;
}

export function getTeacherTypeMeta(type, t) {
  switch (type) {
    case "recorded_course":
      return {
        label: t("types.recorded_course"),
        color: "info",
      };
    case "online_course":
      return {
        label: t("types.online_course"),
        color: "success",
      };
    case "book_teacher":
      return {
        label: t("types.book_teacher"),
        color: "warning",
      };
    case "home_teacher":
      return {
        label: t("types.home_teacher"),
        color: "default",
      };
    case "branch_teacher":
      return {
        label: t("types.branch_teacher"),
        color: "dark",
      };
    default:
      return {
        label: type || "—",
        color: "secondary",
      };
  }
}

export function getSourceMeta(source, t) {
  switch (source) {
    case "explicit":
      return {
        label: t("sources.explicit"),
        color: "success",
      };
    case "derived":
      return {
        label: t("sources.derived"),
        color: "warning",
      };
    case "mixed":
      return {
        label: t("sources.mixed"),
        color: "info",
      };
    case "none":
    default:
      return {
        label: t("sources.none"),
        color: "secondary",
      };
  }
}

export function getDefaultAcademicYear() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  return month >= 8 ? `${year}/${year + 1}` : `${year - 1}/${year}`;
}
