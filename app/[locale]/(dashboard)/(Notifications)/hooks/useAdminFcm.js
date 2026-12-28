"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { getAdminFcmToken, subscribeToForegroundMessages } from "@/lib/firebase";

const BACKEND_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_BASE_URL || "";
const REGISTERED_KEY = "admin_fcm_registered_token";

export function useAdminFcm({ locale = "ar", onMessageReceived } = {}) {
  const router = useRouter();

  useEffect(() => {
    const authToken =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!authToken) return;

    let cancelled = false;
    let unsubscribe = () => {};

    const registerToken = async () => {
      const fcmToken = await getAdminFcmToken();
      if (!fcmToken || cancelled) return;

      // Avoid re-posting the exact same token for this auth session
      const cacheValue = `${authToken.slice(-12)}:${fcmToken}`;
      if (sessionStorage.getItem(REGISTERED_KEY) === cacheValue) {
        return;
      }

      try {
        const res = await fetch(`${BACKEND_BASE_URL}/api/admin/fcm-token`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({ fcm_token: fcmToken }),
        });

        if (res.ok) {
          sessionStorage.setItem(REGISTERED_KEY, cacheValue);
        }
      } catch (err) {
        console.warn("Failed to save admin FCM token:", err);
      }
    };

    registerToken();

    subscribeToForegroundMessages((payload) => {
      if (cancelled) return;
      if (typeof onMessageReceived === "function") {
        onMessageReceived(payload);
      }

      const title = payload?.notification?.title;
      const body = payload?.notification?.body;
      const actionUrl = payload?.data?.action_url;
      const targetUrl =
        typeof actionUrl === "string" && actionUrl.startsWith("/")
          ? `/${locale}${actionUrl}`
          : `/${locale}/notifications`;

      toast.info(title ? `${title}${body ? ` — ${body}` : ""}` : body || "إشعار جديد", {
        onClick: () => router.push(targetUrl),
      });
    }).then((unsub) => {
      unsubscribe = unsub;
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [locale, onMessageReceived, router]);
}
