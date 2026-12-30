/**
 * Keymoji service worker (Workbox, built by InjectManifest in webpack/build.js).
 *
 * Strategy (docs/SERVICE-WORKER.md):
 * - Precache only the initial JS/CSS of the app shell (hashed file names).
 * - Pages: network first; a cached copy is used only when offline.
 * - Lazy JS/CSS chunks: cache first (hashed, immutable).
 * - Same-origin images and fonts: stale while revalidate.
 * - Everything else (backend at its.keymoji.wtf, POST, OTP, login) is not
 *   routed and goes to the network untouched.
 * - A new version waits until the page asks for SKIP_WAITING (update prompt).
 */
import { clientsClaim } from 'workbox-core';
import { ExpirationPlugin } from 'workbox-expiration';
import { cleanupOutdatedCaches, precacheAndRoute, type PrecacheEntry } from 'workbox-precaching';
import { NavigationRoute, registerRoute, setCatchHandler } from 'workbox-routing';
import { CacheFirst, NetworkFirst, StaleWhileRevalidate } from 'workbox-strategies';

interface ExtendableEventLike extends Event {
    waitUntil(promise: Promise<unknown>): void;
}

interface MessageEventLike extends Event {
    data?: { type?: string };
}

interface KeymojiServiceWorkerScope {
    __WB_MANIFEST: Array<PrecacheEntry | string>;
    location: Location;
    skipWaiting(): Promise<void>;
    addEventListener(type: 'install', listener: (event: ExtendableEventLike) => void): void;
    addEventListener(type: 'message', listener: (event: MessageEventLike) => void): void;
}

declare const self: KeymojiServiceWorkerScope;

const PAGES_CACHE = 'keymoji-pages';
const OFFLINE_FALLBACK_URL = '/';
const DAY_IN_SECONDS = 24 * 60 * 60;

const isSameOrigin = (url: URL): boolean => url.origin === self.location.origin;

cleanupOutdatedCaches();
precacheAndRoute(self.__WB_MANIFEST);
clientsClaim();

const pageStrategy = new NetworkFirst({
    cacheName: PAGES_CACHE,
    networkTimeoutSeconds: 4,
    plugins: [new ExpirationPlugin({ maxEntries: 40, purgeOnQuotaError: true })]
});

registerRoute(new NavigationRoute(pageStrategy));

registerRoute(
    ({ request, url }) =>
        isSameOrigin(url) &&
        url.pathname.startsWith('/static/') &&
        (request.destination === 'script' || request.destination === 'style'),
    new CacheFirst({
        cacheName: 'keymoji-assets',
        plugins: [
            new ExpirationPlugin({
                maxEntries: 200,
                maxAgeSeconds: 60 * DAY_IN_SECONDS,
                purgeOnQuotaError: true
            })
        ]
    })
);

registerRoute(
    ({ request, url }) =>
        isSameOrigin(url) && (request.destination === 'image' || request.destination === 'font'),
    new StaleWhileRevalidate({
        cacheName: 'keymoji-media',
        plugins: [
            new ExpirationPlugin({
                maxEntries: 80,
                maxAgeSeconds: 30 * DAY_IN_SECONDS,
                purgeOnQuotaError: true
            })
        ]
    })
);

// Offline: show the cached start page; the client router renders the
// requested route and language from the URL.
setCatchHandler(async ({ request }) => {
    if (request.destination === 'document') {
        const fallback = await caches.match(OFFLINE_FALLBACK_URL);
        if (fallback) return fallback;
    }
    return Response.error();
});

// The start page is cached once on install so offline use works even if the
// visitor entered on another page.
self.addEventListener('install', event => {
    event.waitUntil(
        caches
            .open(PAGES_CACHE)
            .then(cache => cache.add(OFFLINE_FALLBACK_URL))
            .catch(() => undefined)
    );
});

self.addEventListener('message', event => {
    if (event.data?.type === 'SKIP_WAITING') {
        void self.skipWaiting();
    }
});
