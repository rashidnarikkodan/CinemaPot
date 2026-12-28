/* __BUILD_META_START__ */
const BUILD_VERSION = "dev";
const PRECACHE_URLS = [
  "/",
  "/index.html",
  "/offline.html",
  "/manifest.webmanifest",
  "/favicon.svg",
  "/icons/icon-192.png",
  "/icons/icon-512.png"
];
/* __BUILD_META_END__ */

const PRECACHE_NAME = `cinemapot-precache-${BUILD_VERSION}`;
const STATIC_CACHE = `cinemapot-static-${BUILD_VERSION}`;
const IMAGE_CACHE = "cinemapot-images-v1";
const API_CACHE = "cinemapot-api-v1";

const MAX_IMAGE_ENTRIES = 120;
const MAX_API_ENTRIES = 40;
const API_TIMEOUT_MS = 4500;

const ALLOWED_EXTERNAL_HOSTS = new Set([
  "image.tmdb.org",
  "api.themoviedb.org",
]);

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(PRECACHE_NAME).then((cache) =>
      Promise.allSettled(
        PRECACHE_URLS.map((url) =>
          cache.add(new Request(url, { cache: "reload" }))
        )
      )
    )
  );
});

self.addEventListener("activate", (event) => {
  const validCaches = new Set([
    PRECACHE_NAME,
    STATIC_CACHE,
    IMAGE_CACHE,
    API_CACHE,
  ]);

  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("cinemapot-") && !validCaches.has(key))
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length <= maxEntries) return;
  const excess = keys.length - maxEntries;
  await Promise.all(keys.slice(0, excess).map((key) => cache.delete(key)));
}

async function handleNavigation(request) {
  try {
    const response = await fetch(request);
    if (response && response.ok && response.type === "basic") {
      const cache = await caches.open(PRECACHE_NAME);
      cache.put("/index.html", response.clone()).catch(() => {});
    }
    return response;
  } catch {
    const cachedShell =
      (await caches.match("/index.html", { cacheName: PRECACHE_NAME })) ||
      (await caches.match("/index.html")) ||
      (await caches.match("/"));
    if (cachedShell) return cachedShell;

    const offlinePage = await caches.match("/offline.html");
    if (offlinePage) return offlinePage;

    return new Response("Offline", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
}

async function handleCacheFirst(request, cacheName, maxEntries) {
  const cached = await caches.match(request);
  if (cached) return cached;

  const response = await fetch(request);
  if (response && (response.ok || response.type === "opaque")) {
    const cache = await caches.open(cacheName);
    await cache.put(request, response.clone());
    if (maxEntries) {
      trimCache(cacheName, maxEntries).catch(() => {});
    }
  }
  return response;
}

async function handleStaleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);

  const networkPromise = fetch(request)
    .then((response) => {
      if (response && response.ok) {
        cache.put(request, response.clone()).catch(() => {});
      }
      return response;
    })
    .catch(() => null);

  if (cached) return cached;
  const networkResponse = await networkPromise;
  return (
    networkResponse ||
    new Response("", { status: 504, statusText: "Gateway Timeout" })
  );
}

async function handleNetworkFirstWithTimeout(request, cacheName, maxEntries) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

  try {
    const response = await fetch(request, { signal: controller.signal });
    clearTimeout(timeoutId);
    if (response && response.ok) {
      const cache = await caches.open(cacheName);
      cache.put(request, response.clone()).catch(() => {});
      if (maxEntries) {
        trimCache(cacheName, maxEntries).catch(() => {});
      }
    }
    return response;
  } catch {
    clearTimeout(timeoutId);
    const cached = await caches.match(request, { cacheName });
    if (cached) return cached;
    return new Response(
      JSON.stringify({ results: [], offline: true, error: "Network unavailable" }),
      {
        status: 503,
        headers: { "Content-Type": "application/json; charset=utf-8" },
      }
    );
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;

  if (request.method !== "GET") return;
  if (request.headers.has("range")) return;
  if (request.headers.has("authorization")) return;
  if (request.cache === "only-if-cached" && request.mode !== "same-origin") return;

  const url = new URL(request.url);
  if (url.protocol !== "http:" && url.protocol !== "https:") return;

  const isSameOrigin = url.origin === self.location.origin;

  // Never intercept cross-origin embeds, video CDNs, or analytics
  if (!isSameOrigin && !ALLOWED_EXTERNAL_HOSTS.has(url.hostname)) {
    return;
  }

  // Never intercept SW script, crawler metadata, or Vercel internal endpoints
  if (
    isSameOrigin &&
    (url.pathname === "/sw.js" ||
      url.pathname === "/robots.txt" ||
      url.pathname === "/sitemap.xml" ||
      url.pathname === "/llms.txt" ||
      url.pathname.startsWith("/google") ||
      url.pathname.startsWith("/_vercel/"))
  ) {
    return;
  }

  // 1. SPA Navigation requests
  if (request.mode === "navigate") {
    event.respondWith(handleNavigation(request));
    return;
  }

  // 2. Same-origin hashed Vite assets -> Cache-First
  if (isSameOrigin && url.pathname.startsWith("/assets/")) {
    event.respondWith(handleCacheFirst(request, STATIC_CACHE));
    return;
  }

  // 3. Same-origin static assets (icons, manifest, favicon, offline page)
  if (isSameOrigin) {
    event.respondWith(handleStaleWhileRevalidate(request, STATIC_CACHE));
    return;
  }

  // 4. TMDB images -> Cache-First bounded
  if (url.hostname === "image.tmdb.org") {
    event.respondWith(handleCacheFirst(request, IMAGE_CACHE, MAX_IMAGE_ENTRIES));
    return;
  }

  // 5. TMDB catalog API -> Network-First with timeout fallback (skip sensitive/search spam)
  if (url.hostname === "api.themoviedb.org") {
    event.respondWith(handleNetworkFirstWithTimeout(request, API_CACHE, MAX_API_ENTRIES));
  }
});
