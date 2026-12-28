import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getMessaging,
  getToken,
  isSupported,
  onMessage,
} from "firebase/messaging";

const firebaseConfig = {
  apiKey:
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY ||
    "AIzaSyAuZBJ8QFm4IbP-IHfw-675FbBB5XW3Hj4",
  authDomain:
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ||
    "smart-school-7668c.firebaseapp.com",
  projectId:
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "smart-school-7668c",
  storageBucket:
    process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ||
    "smart-school-7668c.firebasestorage.app",
  messagingSenderId:
    process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "692908215367",
  appId:
    process.env.NEXT_PUBLIC_FIREBASE_APP_ID ||
    "1:692908215367:web:40bcfde0400aaecb35b562",
  measurementId:
    process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || "G-R9JSVS5LTN",
};

const VAPID_KEY =
  process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY ||
  "BGqnN-dBtTPk_HkB8_zUx_AplNLxGMqm_3zFuANw8L122qBx9Kr2KknDQJsqQI_W_l0Hpi_tGSj9MA7psqyKlBY";

function getFirebaseApp() {
  return getApps().length ? getApp() : initializeApp(firebaseConfig);
}

async function getMessagingInstance() {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return null;
  }
  const supported = await isSupported().catch(() => false);
  if (!supported) {
    return null;
  }
  return getMessaging(getFirebaseApp());
}

export async function getAdminFcmToken() {
  try {
    if (
      typeof window === "undefined" ||
      !("Notification" in window) ||
      !("serviceWorker" in navigator)
    ) {
      return null;
    }

    const messaging = await getMessagingInstance();
    if (!messaging) {
      return null;
    }

    const permission =
      Notification.permission === "default"
        ? await Notification.requestPermission()
        : Notification.permission;

    if (permission !== "granted") {
      return null;
    }

    const swRegistration = await navigator.serviceWorker.register(
      "/firebase-messaging-sw.js"
    );

    const token = await getToken(messaging, {
      vapidKey: VAPID_KEY,
      serviceWorkerRegistration: swRegistration,
    });

    return token || null;
  } catch (error) {
    console.warn("FCM token initialization failed:", error);
    return null;
  }
}

export async function subscribeToForegroundMessages(handler) {
  try {
    const messaging = await getMessagingInstance();
    if (!messaging) {
      return () => {};
    }
    return onMessage(messaging, handler);
  } catch (error) {
    console.warn("FCM foreground listener failed:", error);
    return () => {};
  }
}
