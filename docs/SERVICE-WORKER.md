# Service Worker

Stand: 30.12.2026. Workbox 7.4 über `InjectManifest` (webpack/build.js).

## Was er tut

| Inhalt | Strategie | Cache |
|---|---|---|
| Initiale JS/CSS der App-Shell (`static/js|css/*.{js,css}` ohne `.chunk.`) | Precache, beim Install | `workbox-precache-v2-…` |
| Seitenaufrufe (Navigation) | Network First, 4 s Timeout; Cache nur offline | `keymoji-pages`, max. 40 |
| Startseite `/` | beim Install vorgeladen, Offline-Fallback für alle Seiten | `keymoji-pages` |
| Lazy-Chunks unter `/static/` (JS/CSS) | Cache First (Dateiname enthält Hash) | `keymoji-assets`, max. 200, 60 Tage |
| Bilder und Fonts, gleiche Origin | Stale While Revalidate | `keymoji-media`, max. 80, 30 Tage |
| Alles andere | nicht geroutet, direkt ans Netz | - |

Nie im Cache: Backend `its.keymoji.wtf` (andere Origin), POST-Requests, Login,
OTP, Story-Modus, Turnstile.

Offline läuft der Generator, weil er komplett im Browser arbeitet. Eine Seite,
die vorher nie besucht wurde, rendert der Router aus der gecachten Startseite;
deren Sprachdatei fehlt dann eventuell, die Seite fällt in diesem Fall auf
Englisch zurück.

## Dateien

- `src/service-worker.ts`: Worker (Routen, Strategien, `SKIP_WAITING`)
- `src/utils/serviceWorker.ts`: Registrierung nur im Produktions-Build nach `load`, Update-Erkennung
- `src/components/ServiceWorkerHandler.svelte`: Hinweis „Neue Version verfügbar“ mit Neu laden
- `deploy/htaccess.conf`: `service-worker.js` mit `Cache-Control: no-cache`
- `scripts/lib/service-worker.test.js`: Vertrag (kein HTML, keine Lazy-Chunks im Precache, Header)

## Updates

Ein neuer Deploy erzeugt einen neuen `service-worker.js`. Der Browser prüft ihn
bei jedem Seitenaufruf. Die neue Version installiert sich im Hintergrund und
wartet. Die Seite zeigt den Hinweis; erst der Klick auf „Neu laden“ schickt
`SKIP_WAITING` und lädt die Seite neu. Der erste Besuch lädt nie neu.

## Notbremse (Kill Switch)

Falls nach einem Deploy etwas hängt: `src/service-worker.ts` vorübergehend
durch diesen Inhalt ersetzen, bauen, deployen. Jeder Besucher meldet den Worker
beim nächsten Aufruf ab, alle Caches werden gelöscht, die Seite lädt einmal neu.

```ts
declare const self: {
    skipWaiting(): Promise<void>;
    registration: { unregister(): Promise<boolean> };
    clients: { matchAll(options: { type: 'window' }): Promise<Array<{ navigate(url: string): Promise<unknown>; url: string }>> };
    addEventListener(type: 'install' | 'activate', listener: (event: Event & { waitUntil(p: Promise<unknown>): void }) => void): void;
    __WB_MANIFEST: unknown;
};
void self.__WB_MANIFEST; // InjectManifest erwartet den Platzhalter

self.addEventListener('install', () => void self.skipWaiting());
self.addEventListener('activate', event => {
    event.waitUntil(
        (async () => {
            for (const key of await caches.keys()) await caches.delete(key);
            await self.registration.unregister();
            for (const client of await self.clients.matchAll({ type: 'window' })) {
                await client.navigate(client.url);
            }
        })()
    );
});
```

Zusätzlich in `src/index.js` den Aufruf `registerServiceWorker()` entfernen,
damit niemand neu registriert. Nach ein bis zwei Wochen kann der Kill-Switch
wieder durch den normalen Worker ersetzt werden.

## Lokal testen

```bash
npm run build
# build/ über http://127.0.0.1 ausliefern (localhost gilt als sicherer Kontext)
# DevTools > Application > Service Workers / Cache Storage
# DevTools > Network > Offline, Seite neu laden
```
