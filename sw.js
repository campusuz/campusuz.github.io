self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  // PWA ইনস্টলযোগ্য রাখার জন্য লাইটওয়েট নেটওয়ার্ক পাস-থ্রু (সবসময় সর্বশেষ ডেটা দেখাবে)
  if (event.request.method !== "GET") return;
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || "./";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url === targetUrl && "focus" in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});

self.addEventListener("push", (event) => {
  if (!event.data) return;
  let payload = {};
  try {
    payload = event.data.json();
  } catch (e) {
    payload = { title: "Campus", body: event.data.text() };
  }
  event.waitUntil(
    self.registration.showNotification(payload.title || "Campus", {
      body: payload.body || "নতুন আপডেট প্রকাশিত হয়েছে",
      icon: payload.icon || "./og-preview.png",
      vibrate: [140, 70, 140],
      data: { url: payload.url || "./" }
    })
  );
});
