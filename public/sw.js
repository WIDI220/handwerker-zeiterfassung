// Nur Push-Nachrichten, kein Offline-Cache: so läuft immer die aktuelle Version der App.
const fenster = () => self.clients.matchAll({ type: "window", includeUncontrolled: true });

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (e) => {
  const d = e.data ? e.data.json() : {};
  e.waitUntil(Promise.all([
    self.registration.showNotification(d.titel || "Zeiterfassung", {
      body: d.text || "", icon: "/icon-192.png", badge: "/icon-badge.png", vibrate: [200, 100, 200], requireInteraction: true,
    }),
    fenster().then((cs) => cs.forEach((c) => c.postMessage("aufgaben-neu"))),
  ]));
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(fenster().then((cs) => {
    if (!cs.length) return self.clients.openWindow("/?ansicht=aufgaben");
    cs[0].postMessage("aufgaben-oeffnen");
    return cs[0].focus();
  }));
});
