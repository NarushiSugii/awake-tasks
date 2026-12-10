/**
 * Awake Tasks - Offline Service Worker (PWA)
 * - Precaches core app shell (HTML, CSS, JS)
 * - Gracefully precaches stimulus images and pre-generated neural audio (MP3)
 * - Handles HTTP Range requests so iPadOS Safari plays cached MP3 files offline
 * - Uses Network-First with Cache Fallback for same-origin GET requests so updates apply automatically when online
 */

const CACHE_NAME = "awake-tasks-v3";

const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./style.css",
  "./assets/icon.jpg.jpeg",
  "./css/auditory-comprehension.css",
  "./css/object-cancellation.css",
  "./css/pptt.css",
  "./css/repetition.css",
  "./css/reading-aloud.css",
  "./js/db.js",
  "./js/task-registry.js",
  "./js/pwa.js",
  "./js/app.js",
  "./js/tasks/object-naming.js",
  "./js/tasks/auditory-comprehension.js",
  "./js/tasks/object-cancellation.js",
  "./js/tasks/pptt.js",
  "./js/tasks/repetition.js",
  "./js/tasks/reading-aloud.js",
];

function buildOptionalMediaAssets() {
  const stimuliFiles = [
    "dog",
    "cat",
    "car",
    "watch",
    "phone",
    "key",
    "umbrella",
    "glasses",
    "apple",
    "banana",
    "house",
    "chair",
    "desk",
    "book",
    "scissors",
    "toothbrush",
    "shoe",
    "hat",
    "cup",
    "spoon",
    "airplane",
    "bicycle",
    "pencil",
    "tv",
    "fridge",
    "tree",
    "flower",
    "moon",
    "sun",
    "bag",
  ].map((name) => `./assets/stimuli/${name}.png`);

  const acAudio = [];
  for (let i = 1; i <= 10; i++) {
    const num = String(i).padStart(2, "0");
    acAudio.push(`./assets/audio/ac/ac_w${num}.mp3`);
    acAudio.push(`./assets/audio/ac/ac_d${num}.mp3`);
    acAudio.push(`./assets/audio/ac/ac_y${num}.mp3`);
  }

  const repAudio = [];
  for (let i = 1; i <= 30; i++) {
    const num = String(i).padStart(2, "0");
    repAudio.push(`./assets/audio/rep/rep_w${num}.mp3`);
    repAudio.push(`./assets/audio/rep/rep_nw${num}.mp3`);
  }

  return [...stimuliFiles, ...acAudio, ...repAudio];
}

async function cacheUrlsGracefully(cache, urls) {
  const BATCH_SIZE = 10;
  let cachedCount = 0;

  for (let i = 0; i < urls.length; i += BATCH_SIZE) {
    const batch = urls.slice(i, i + BATCH_SIZE);
    await Promise.allSettled(
      batch.map(async (url) => {
        try {
          const response = await fetch(new Request(url, { cache: "no-cache" }));
          if (response && response.ok && response.status === 200) {
            await cache.put(url, response.clone());
            cachedCount++;
          }
        } catch (_err) {
          // Ignore missing optional assets or offline errors during background caching
        }
      }),
    );
  }
  return cachedCount;
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await cacheUrlsGracefully(cache, CORE_ASSETS);
      // Optional media (images & audio) are cached without failing install if absent
      await cacheUrlsGracefully(cache, buildOptionalMediaAssets());
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
          return null;
        }),
      );
      await self.clients.claim();
    })(),
  );
});

/**
 * Serves HTTP Range requests from a cached 200 OK response (needed by iPadOS Safari for offline MP3 playback).
 */
async function createRangeResponse(cachedResponse, rangeHeader) {
  const buffer = await cachedResponse.arrayBuffer();
  const total = buffer.byteLength;
  const match = /bytes=(\d*)-(\d*)/.exec(rangeHeader);
  if (!match) {
    return new Response(buffer, {
      status: 200,
      headers: cachedResponse.headers,
    });
  }

  const start = match[1] ? parseInt(match[1], 10) : 0;
  const end = match[2] ? Math.min(parseInt(match[2], 10), total - 1) : total - 1;

  if (start > end || start >= total) {
    return new Response(null, {
      status: 416,
      headers: {
        "Content-Range": `bytes */${total}`,
      },
    });
  }

  const sliced = buffer.slice(start, end + 1);
  const headers = new Headers(cachedResponse.headers);
  headers.set("Content-Range", `bytes ${start}-${end}/${total}`);
  headers.set("Content-Length", String(sliced.byteLength));
  headers.set("Accept-Ranges", "bytes");

  return new Response(sliced, {
    status: 206,
    statusText: "Partial Content",
    headers,
  });
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const rangeHeader = request.headers.get("range");
  if (rangeHeader) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        const cached = await cache.match(url.href);
        if (cached) {
          return createRangeResponse(cached, rangeHeader);
        }
        try {
          const networkResponse = await fetch(request);
          return networkResponse;
        } catch (_err) {
          return new Response("Offline", { status: 503 });
        }
      })(),
    );
    return;
  }

  // Network-first with cache fallback for same-origin assets
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const networkResponse = await fetch(request);
        if (networkResponse && networkResponse.ok && networkResponse.status === 200) {
          cache.put(request, networkResponse.clone());
        }
        return networkResponse;
      } catch (_err) {
        const cached = await cache.match(request, { ignoreSearch: true });
        if (cached) return cached;

        if (request.mode === "navigate") {
          const fallback = await cache.match("./index.html");
          if (fallback) return fallback;
        }
        return new Response("Offline", { status: 503 });
      }
    })(),
  );
});

self.addEventListener("message", (event) => {
  const data = event.data || {};
  if (data.type === "REFRESH_OFFLINE_CACHE") {
    event.waitUntil(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        await cacheUrlsGracefully(cache, CORE_ASSETS);
        await cacheUrlsGracefully(cache, buildOptionalMediaAssets());
        const keys = await cache.keys();
        if (event.ports && event.ports[0]) {
          event.ports[0].postMessage({
            ok: true,
            cachedCount: keys.length,
          });
        }
      })(),
    );
  } else if (data.type === "GET_CACHE_STATUS") {
    event.waitUntil(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        const keys = await cache.keys();
        if (event.ports && event.ports[0]) {
          event.ports[0].postMessage({
            ok: true,
            cachedCount: keys.length,
          });
        }
      })(),
    );
  }
});
