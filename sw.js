// Springboard Marketing Hub: service worker (phone push notifications)
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.title || "Springboard Marketing Hub", {
    body: d.body || "",
    icon: "icon-192.png",
    badge: "icon-192.png",
    tag: d.tag,
    data: { url: d.url || "index.html" }
  }));
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  let target = new URL("index.html", self.registration.scope);
  try {
    const u = new URL((e.notification.data && e.notification.data.url) || "index.html", self.registration.scope);
    if (u.origin === self.location.origin) target = u;
  } catch {}
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    for (const c of list) {
      if (c.url.startsWith(self.registration.scope) && "focus" in c) {
        if ("navigate" in c) c.navigate(target.href);
        return c.focus();
      }
    }
    return self.clients.openWindow(target.href);
  }));
});