importScripts(
  "https://www.gstatic.com/firebasejs/11.1.0/firebase-app-compat.js"
);
importScripts(
  "https://www.gstatic.com/firebasejs/11.1.0/firebase-messaging-compat.js"
);

const firebaseConfig = {
  apiKey: "AIzaSyAuZBJ8QFm4IbP-IHfw-675FbBB5XW3Hj4",
  authDomain: "smart-school-7668c.firebaseapp.com",
  projectId: "smart-school-7668c",
  storageBucket: "smart-school-7668c.firebasestorage.app",
  messagingSenderId: "692908215367",
  appId: "1:692908215367:web:40bcfde0400aaecb35b562",
  measurementId: "G-R9JSVS5LTN",
};

firebase.initializeApp(firebaseConfig);

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title = payload?.notification?.title || "إشعار جديد";
  const actionUrl = payload?.data?.action_url;
  const targetUrl =
    typeof actionUrl === "string" && actionUrl.startsWith("/")
      ? `/ar${actionUrl}`
      : "/ar/notifications";

  self.registration.showNotification(title, {
    body: payload?.notification?.body || "",
    icon: payload?.notification?.icon || "/images/logo/logo.png",
    data: { url: targetUrl },
  });
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = event.notification?.data?.url || "/ar/notifications";

  event.waitUntil(
    clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((windowClients) => {
        for (const client of windowClients) {
          if (client.url.includes(self.location.origin) && "focus" in client) {
            client.navigate(targetUrl);
            return client.focus();
          }
        }
        if (clients.openWindow) {
          return clients.openWindow(targetUrl);
        }
      })
  );
});
