const CACHE_NAME = 'stocksupport-pwa-v4';
const APP_SHELL_ASSETS = [
    './',
    './index.html',
    './style.css',
    './main.js',
    './manifest.json',
    './favicon.png?v=3',
    './img/icon-192.png',
    './img/batt.jpg',
    './img/hdd m2.jpg',
    './img/hdd ssd.jpg',
    './img/hub switch2.jpg',
    './img/kb mouse wired.jpg',
    './img/kb.jpg',
    './img/mouse kid.jpg',
    './img/mouse.jpg',
    './img/psu.jpg',
    './img/ram nb.jpg',
    './img/ram.jpg',
    './img/wifi dongle.jpg'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL_ASSETS))
    );
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(
                keys
                    .filter((key) => key !== CACHE_NAME)
                    .map((key) => caches.delete(key))
            )
        )
    );
    self.clients.claim();
});

self.addEventListener('fetch', (event) => {
    const { request } = event;
    if (request.method !== 'GET') return;

    const url = new URL(request.url);
    // Keep Google Sheets & Apps Script requests live (never serve stale inventory data)
    if (url.origin !== self.location.origin) {
        return;
    }

    event.respondWith(
        fetch(request)
            .then((networkResponse) => {
                if (networkResponse && networkResponse.ok) {
                    const copy = networkResponse.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
                }
                return networkResponse;
            })
            .catch(() => caches.match(request))
    );
});
