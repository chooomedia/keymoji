/**
 * Registers the Workbox service worker (src/service-worker.ts) in production
 * builds and reports a waiting update. The page reloads only after the user
 * accepts the update; the first install never reloads.
 */
import { writable, type Readable } from 'svelte/store';
import { isProduction } from './environment';

const SERVICE_WORKER_URL = '/service-worker.js';

const waitingWorker = writable<ServiceWorker | null>(null);

/** True while a new version is installed and waits for the user. */
export const updateReady: Readable<ServiceWorker | null> = { subscribe: waitingWorker.subscribe };

let reloadRequested = false;

export function applyServiceWorkerUpdate(worker: ServiceWorker | null): void {
    if (!worker) return;
    reloadRequested = true;
    worker.postMessage({ type: 'SKIP_WAITING' });
}

function trackInstalling(registration: ServiceWorkerRegistration): void {
    const worker = registration.installing;
    if (!worker) return;
    worker.addEventListener('statechange', () => {
        if (worker.state === 'installed' && navigator.serviceWorker.controller) {
            waitingWorker.set(worker);
        }
    });
}

export function registerServiceWorker(): void {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator) || !isProduction()) {
        return;
    }

    window.addEventListener('load', async () => {
        try {
            const registration = await navigator.serviceWorker.register(SERVICE_WORKER_URL);

            if (registration.waiting && navigator.serviceWorker.controller) {
                waitingWorker.set(registration.waiting);
            }
            registration.addEventListener('updatefound', () => trackInstalling(registration));

            navigator.serviceWorker.addEventListener('controllerchange', () => {
                if (!reloadRequested) return;
                reloadRequested = false;
                window.location.reload();
            });
        } catch (error) {
            console.warn('[service-worker] registration failed', error);
        }
    });
}
