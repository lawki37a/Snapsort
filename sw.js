const CACHE_NAME = 'snapsort-v4';
const SHARE_CACHE = 'snapsort-share'; // holds screenshots shared from other apps until the page picks them up
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME && k !== SHARE_CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Share target: the phone sends shared screenshots here as a POST (see manifest.json).
async function handleShare(request) {
  const redirectTo = new URL('./?shared=1', self.registration.scope).href;
  try {
    const form = await request.formData();
    const files = form.getAll('screenshots').filter((f) => f && typeof f !== 'string');
    const cache = await caches.open(SHARE_CACHE);
    const stamp = Date.now();
    await Promise.all(files.map((file, i) =>
      cache.put(
        new URL(`./__shared__/${stamp}-${i}`, self.registration.scope).href,
        new Response(file, {
          headers: {
            'Content-Type': file.type || 'application/octet-stream',
            'X-Filename': encodeURIComponent(file.name || `shared-${i}.png`)
          }
        })
      )
    ));
  } catch (err) {
    // Fall through to the redirect; the page will report that nothing arrived.
  }
  return Response.redirect(redirectTo, 303);
}

// The design library (Tailwind) and ZIP library (JSZip) load from the internet.
// Keep a copy so the app still looks right and can export when offline.
const CDN_HOSTS = ['cdn.tailwindcss.com', 'cdnjs.cloudflare.com'];

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  if (event.request.method === 'GET' && CDN_HOSTS.includes(url.hostname)) {
    event.respondWith(
      fetch(event.request).then((resp) => {
        // Script tags without crossorigin give "opaque" responses (status 0); those are fine to keep.
        if (resp && (resp.ok || resp.type === 'opaque')) {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return resp;
      }).catch(() => caches.match(event.request))
    );
    return;
  }

  if (url.origin !== location.origin) return;

  if (event.request.method === 'POST' && url.searchParams.get('shared') === '1') {
    event.respondWith(handleShare(event.request));
    return;
  }

  if (event.request.method !== 'GET') return;

  // Network-first so GitHub Pages updates load immediately
  event.respondWith(
    fetch(event.request).then((resp) => {
      if (resp && resp.status === 200) {
        const clone = resp.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
      }
      return resp;
    }).catch(() => caches.match(event.request).then((c) => c || caches.match('./index.html')))
  );
});
