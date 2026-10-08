"use client";
import { usePathname } from "next/navigation";
import { useCan } from "@/components/auth/Can";
import { getRequiredRoutePermission } from "@/src/permissions/routes";
import LayoutLoader from "@/components/layout-loader";
import Forbidden from "@/components/auth/Forbidden";

export default function RouteGuard({ children }) {
  const pathname = usePathname();
  const { canAny, isLoading } = useCan();
  
  if (isLoading) return <LayoutLoader />;
  
  const required = getRequiredRoutePermission(pathname);
  if (required) {
    const list = Array.isArray(required) ? required : [required];
    if (!canAny(list)) return <Forbidden />;
  }
  
  return children;
}
