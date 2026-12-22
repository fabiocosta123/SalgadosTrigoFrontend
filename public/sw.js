const shellCache = "salgados-trigo-shell-v2";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(shellCache).then((cache) =>
      cache.addAll(["/", "/manifest.webmanifest", "/salgadostrigo-logo/icon-192x192.png", "/salgadostrigo-logo/icon-512x512.png"]).catch(() => undefined),
    ),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== shellCache).map((key) => caches.delete(key))),
    ).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") {
    return;
  }

  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith("/api/")) {
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(shellCache).then((cache) => cache.put("/", copy));
          }
          return response;
        })
        .catch(() => caches.open(shellCache).then((cache) => cache.match("/"))),
    );
    return;
  }

  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/salgadostrigo-logo/")) {
    event.respondWith(
      caches.open(shellCache).then((cache) =>
        cache.match(request).then((cached) => {
          if (cached) {
            return cached;
          }

          return fetch(request).then((response) => {
            if (response.ok) {
              const copy = response.clone();
              cache.put(request, copy);
            }
            return response;
          });
        }),
      ),
    );
  }
});
