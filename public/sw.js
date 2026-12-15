import { precacheAndRoute } from "workbox-precaching";

// placeholder obrigatório — o vite-pwa injeta a lista de precache aqui
precacheAndRoute(self.__WB_MANIFEST || []);

self.addEventListener("push", (event) => {
  const data = event.data?.json() ?? {};
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: "/images/agendinha_logo.png",
      badge: "/images/agendinha_logo.png",
      data: { url: data.url },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow(event.notification.data?.url || "/"));
});
