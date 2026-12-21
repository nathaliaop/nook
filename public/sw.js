/* Lightweight static-shell Service Worker for nook PWA offline reopening.
 * - Caches app shell navigations, Next.js RSC client navigations, and static assets (_next/static/*, icons, manifest)
 * - Caps static chunk cache size so old Vercel deploy bundles don't accumulate indefinitely
 * - Strictly bypasses /api/*, /auth/*, Supabase, OpenRouter, and non-GET requests
 */

const SHELL_CACHE = "nook-shell-v7";
const STATIC_CACHE = "nook-static-v7";
const VALID_CACHES = new Set([SHELL_CACHE, STATIC_CACHE]);
const MAX_STATIC_ENTRIES = 320;
const OFFLINE_DB_NAME = "nook_offline_sync_v1";
const OFFLINE_STORE_NAME = "mutations";
const BG_SYNC_TAG = "nook-offline-sync";
const LESSON_DETAIL_SHELL_PATH = "/lessons/__detail_shell";

const CORE_HTML_ROUTES = [
  "/",
  "/lessons",
  "/lessons/mnn-1",
  "/weak-spots",
  "/extra-cards",
  "/desk",
  "/garden",
  "/garden/calendar",
  "/settings",
  "/about",
];

const CORE_RSC_ROUTES = [
  "/",
  "/lessons",
  "/weak-spots",
  "/extra-cards",
  "/desk",
  "/garden",
  "/garden/calendar",
  "/settings",
  "/about",
];

const CORE_PUBLIC_ASSETS = [
  "/manifest.json",
  "/icon.svg",
  "/icon-192.png",
  "/icon-512.png",
  "/apple-touch-icon.png",
];

const CORE_ASSETS = [...CORE_HTML_ROUTES, ...CORE_PUBLIC_ASSETS];

const NEXT_STATIC_URL_RE = /\/_next\/static\/[A-Za-z0-9._~/%@+\-]+/g;

function extractNextStaticUrlsFromHtml(html) {
  const urls = new Set();
  if (typeof html !== "string" || !html) return urls;
  const matches = html.match(NEXT_STATIC_URL_RE);
  if (!matches) return urls;
  for (const match of matches) {
    if (match.includes("..")) continue;
    urls.add(match);
  }
  return urls;
}

async function trimStaticCache() {
  try {
    const cache = await caches.open(STATIC_CACHE);
    const keys = await cache.keys();
    if (keys.length <= MAX_STATIC_ENTRIES) return;
    const excess = keys.slice(0, keys.length - MAX_STATIC_ENTRIES);
    await Promise.all(excess.map((k) => cache.delete(k)));
  } catch {
    // Ignore quota/cache errors
  }
}

async function precacheCoreShell() {
  const [shellCache, staticCache] = await Promise.all([
    caches.open(SHELL_CACHE),
    caches.open(STATIC_CACHE),
  ]);
  const discoveredStaticUrls = new Set();

  await Promise.allSettled(
    CORE_HTML_ROUTES.map(async (route) => {
      try {
        const res = await fetch(route, { credentials: "same-origin" });
        if (!res.ok || res.type !== "basic") return;
        const htmlClone = res.clone();
        const puts = [shellCache.put(route, res.clone())];
        if (route.startsWith("/lessons/")) {
          puts.push(shellCache.put(LESSON_DETAIL_SHELL_PATH, res.clone()));
        }
        await Promise.all(puts);
        const html = await htmlClone.text();
        for (const assetUrl of extractNextStaticUrlsFromHtml(html)) {
          discoveredStaticUrls.add(assetUrl);
        }
      } catch {
        // Ignore individual route precache failures when offline/flaky
      }
    })
  );

  await Promise.allSettled(
    CORE_ASSETS.filter((asset) => !CORE_HTML_ROUTES.includes(asset)).map(async (asset) => {
      try {
        const res = await fetch(asset, { credentials: "same-origin" });
        if (res.ok && res.type === "basic") {
          await shellCache.put(asset, res);
        }
      } catch {
        // Ignore individual public asset failure
      }
    })
  );

  const staticList = Array.from(discoveredStaticUrls);
  const BATCH_SIZE = 8;
  for (let i = 0; i < staticList.length; i += BATCH_SIZE) {
    const batch = staticList.slice(i, i + BATCH_SIZE);
    await Promise.allSettled(
      batch.map(async (assetUrl) => {
        try {
          const existing = await staticCache.match(assetUrl);
          if (existing) return;
          const res = await fetch(assetUrl, { credentials: "same-origin" });
          if (res.ok && res.type === "basic") {
            await staticCache.put(assetUrl, res);
          }
        } catch {
          // Ignore individual static asset failure
        }
      })
    );
  }
  await trimStaticCache();

  await Promise.allSettled(
    CORE_RSC_ROUTES.map(async (route) => {
      try {
        const res = await fetch(route, {
          credentials: "same-origin",
          headers: { RSC: "1" },
        });
        if (!res.ok || res.type !== "basic") return;
        const rscCacheKey = new Request(`${self.location.origin}${route}__rsc`, {
          method: "GET",
        });
        await shellCache.put(rscCacheKey, res);
      } catch {
        // Ignore individual RSC warmup failure
      }
    })
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    precacheCoreShell()
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => !VALID_CACHES.has(key))
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "WARM_OFFLINE_SHELL") {
    event.waitUntil(precacheCoreShell().catch(() => {}));
  }
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  // Only handle same-origin requests; never intercept Supabase, OpenRouter, or external audio/CDN calls
  if (url.origin !== self.location.origin) return;
  // Never cache API routes or auth callbacks
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/auth/")) return;

  // Navigation requests: network-first with cached shell fallback (ignoring query strings like ?tab=read)
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok && res.type === "basic") {
            const copy = res.clone();
            const lessonDetailCopy = url.pathname.startsWith("/lessons/") ? res.clone() : null;
            event.waitUntil(
              caches
                .open(SHELL_CACHE)
                .then((cache) => {
                  const ops = [cache.put(req, copy)];
                  if (lessonDetailCopy) {
                    ops.push(cache.put(LESSON_DETAIL_SHELL_PATH, lessonDetailCopy));
                  }
                  return Promise.all(ops);
                })
                .catch(() => {})
            );
          }
          return res;
        })
        .catch(async () => {
          const exact = await caches.match(req);
          if (exact) return exact;
          const byPath = await caches.match(req, { ignoreSearch: true });
          if (byPath) return byPath;
          if (url.pathname.startsWith("/lessons/")) {
            const lessonShell =
              (await caches.match(LESSON_DETAIL_SHELL_PATH)) ||
              (await caches.match("/lessons/mnn-1")) ||
              (await caches.match("/lessons"));
            if (lessonShell) return lessonShell;
          }
          const root = await caches.match("/");
          return root || Response.error();
        })
    );
    return;
  }

  // Next.js client-side RSC navigations (next/link tab switches offline): network-first with pathname cache
  const isRscRequest =
    req.headers.get("RSC") === "1" ||
    url.searchParams.has("_rsc");

  if (isRscRequest) {
    if (
      req.headers.get("Next-Router-Prefetch") === "1" ||
      req.headers.has("Next-Router-Segment-Prefetch")
    ) {
      return;
    }
    const rscCacheKey = new Request(`${url.origin}${url.pathname}__rsc`, {
      method: "GET",
    });
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok && res.type === "basic") {
            const copy = res.clone();
            event.waitUntil(
              caches
                .open(SHELL_CACHE)
                .then((cache) => cache.put(rscCacheKey, copy))
                .catch(() => {})
            );
          }
          return res;
        })
        .catch(async () => {
          const cached = await caches.match(rscCacheKey);
          return cached || Response.error();
        })
    );
    return;
  }

  // Next.js immutable static chunks & public icons: stale-while-revalidate with bounded cache size
  const isStaticAsset =
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.endsWith(".png") ||
    url.pathname.endsWith(".svg") ||
    url.pathname.endsWith(".ico") ||
    url.pathname === "/manifest.json";

  if (!isStaticAsset) return;

  const targetCache = url.pathname.startsWith("/_next/static/")
    ? STATIC_CACHE
    : SHELL_CACHE;

  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res.ok && res.type === "basic") {
            const copy = res.clone();
            event.waitUntil(
              caches
                .open(targetCache)
                .then((cache) =>
                  cache.put(req, copy).then(() => {
                    if (targetCache === STATIC_CACHE) return trimStaticCache();
                  })
                )
                .catch(() => {})
            );
          }
          return res;
        })
        .catch(() => cached || Response.error());
      if (cached) {
        event.waitUntil(networkFetch);
        return cached;
      }
      return networkFetch;
    })
  );
});

const OFFLINE_SYNC_LOCK_NAME = "nook-offline-sync-flush";

function openOfflineDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(OFFLINE_DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(OFFLINE_STORE_NAME)) {
        db.createObjectStore(OFFLINE_STORE_NAME, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error("IndexedDB open failed"));
    req.onblocked = () => reject(new Error("IndexedDB open blocked"));
  });
}

async function listQueuedOfflineMutations() {
  const db = await openOfflineDb();
  try {
    const rows = await new Promise((resolve, reject) => {
      const tx = db.transaction(OFFLINE_STORE_NAME, "readonly");
      const req = tx.objectStore(OFFLINE_STORE_NAME).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error || new Error("IndexedDB read failed"));
      tx.onabort = () => reject(tx.error || new Error("IndexedDB transaction aborted"));
    });
    return rows.sort((a, b) => {
      const aSeq = typeof a.seq === "number" && Number.isFinite(a.seq) ? a.seq : null;
      const bSeq = typeof b.seq === "number" && Number.isFinite(b.seq) ? b.seq : null;
      if (aSeq !== null && bSeq !== null) {
        if (aSeq !== bSeq) return aSeq - bSeq;
        const aSub = typeof a.subSeq === "number" && Number.isFinite(a.subSeq) ? a.subSeq : 0;
        const bSub = typeof b.subSeq === "number" && Number.isFinite(b.subSeq) ? b.subSeq : 0;
        if (aSub !== bSub) return aSub - bSub;
      }
      const byTime = String(a.createdAt || "").localeCompare(String(b.createdAt || ""));
      if (byTime !== 0) return byTime;
      return (aSeq ?? 0) - (bSeq ?? 0);
    });
  } finally {
    db.close();
  }
}

async function deleteQueuedOfflineMutations(ids) {
  if (!ids || ids.length === 0) return;
  const db = await openOfflineDb();
  try {
    await new Promise((resolve, reject) => {
      const tx = db.transaction(OFFLINE_STORE_NAME, "readwrite");
      const store = tx.objectStore(OFFLINE_STORE_NAME);
      for (const id of ids) {
        store.delete(id);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error("IndexedDB delete failed"));
      tx.onabort = () => reject(tx.error || new Error("IndexedDB transaction aborted"));
    });
  } finally {
    db.close();
  }
}

const SW_MAX_MUTATIONS_PER_BATCH = 200;
const SW_MAX_BATCH_BYTES = 1_000_000;

function selectOfflineReplayBatch(mutations) {
  const encoder = typeof TextEncoder !== "undefined" ? new TextEncoder() : null;
  const batch = [];
  let bytes = 32;
  for (const mut of mutations) {
    if (batch.length >= SW_MAX_MUTATIONS_PER_BATCH) break;
    const serialized = JSON.stringify(mut);
    const mutBytes = encoder ? encoder.encode(serialized).length : serialized.length * 2;
    if (batch.length > 0 && bytes + mutBytes + 1 > SW_MAX_BATCH_BYTES) break;
    batch.push(mut);
    bytes += mutBytes + 1;
  }
  return batch;
}

async function runOfflineQueueFlushInSw() {
  const maxBatches = 50;

  for (let batch = 0; batch < maxBatches; batch += 1) {
    // If a foreground tab is visible, let NookProvider own the queue flush to avoid racing replays.
    const clients = await self.clients.matchAll({ type: "window" });
    if (clients.some((c) => c.visibilityState === "visible")) {
      return;
    }

    const mutations = await listQueuedOfflineMutations();
    if (mutations.length === 0) break;

    const batchMutations = selectOfflineReplayBatch(mutations);
    const res = await fetch("/api/sync/offline-replay", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mutations: batchMutations }),
    });

    if (res.status === 401 || res.status === 400) {
      // Not signed in or invalid payload; wait for foreground session
      break;
    }
    if (!res.ok) {
      throw new Error(`Background sync failed with HTTP ${res.status}`);
    }

    const data = await res.json();
    const replayedIds = Array.isArray(data?.replayedIds) ? data.replayedIds : [];
    if (replayedIds.length > 0) {
      await deleteQueuedOfflineMutations(replayedIds);
    }

    const remaining = typeof data?.remaining === "number" ? data.remaining : 0;
    if (replayedIds.length === 0) {
      if (remaining <= 0 && mutations.length <= batchMutations.length) break;
      throw new Error(`Background sync left ${Math.max(remaining, mutations.length)} mutations pending`);
    }
  }
}

async function flushOfflineQueueInSw() {
  if (self.navigator && self.navigator.locks && typeof self.navigator.locks.request === "function") {
    await self.navigator.locks.request(
      OFFLINE_SYNC_LOCK_NAME,
      { ifAvailable: true },
      async (lock) => {
        if (!lock) return;
        await runOfflineQueueFlushInSw();
      }
    );
    return;
  }
  await runOfflineQueueFlushInSw();
}

self.addEventListener("sync", (event) => {
  if (event.tag === BG_SYNC_TAG) {
    event.waitUntil(flushOfflineQueueInSw());
  }
});
