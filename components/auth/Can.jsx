"use client";
import { toast } from "react-toastify";
import { useProfileStore } from "@/store";

/**
 * الأمان الحقيقي في الـ backend. هنا UX فقط.
 * المصدر الوحيد: profile.permissions (من غير أي اعتبار للـ roles).
 */
const EMPTY_PERMISSIONS = {};

export function useCan() {
  const profile = useProfileStore((s) => s.profile);
  const isLoading = useProfileStore((s) => s.isProfileLoading);
  const permissions = profile?.permissions || EMPTY_PERMISSIONS;

  const can = (p) => permissions[p] === true;
  const canAny = (list = []) => Array.isArray(list) && list.some(can);
  const canAll = (list = []) =>
    Array.isArray(list) && list.length > 0 && list.every(can);

  return { can, canAny, canAll, isLoading, permissions };
}

export default function Can({ permission, any, all, fallback = null, children }) {
  const { can, canAny, canAll, isLoading } = useCan();
  if (isLoading) return fallback;
  if (permission && !can(permission)) return fallback;
  if (any && !canAny(any)) return fallback;
  if (all && !canAll(all)) return fallback;
  return <>{children}</>;
}
export { Can };

export function notifyForbidden(locale = "ar") {
  const isRtl = locale === "ar";
  toast.error(
    isRtl
      ? "غير مصرح لك بتنفيذ هذا الإجراء (403 Forbidden)"
      : "You do not have permission to perform this action (403 Forbidden)",
    {
      toastId: "rbac-403-toast",
      position: "top-right",
      autoClose: 3000,
    }
  );
}
