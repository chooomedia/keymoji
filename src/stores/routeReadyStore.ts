// src/stores/routeReadyStore.ts
// Phase 3 (22.12.2026): einziger Shared-Ready-Mechanismus für den Loader.
// Gesetzt wird er, wenn die lazy Route-Chunks und die Sprache aufgelöst sind
// (LanguageRouter.loadRoutes bzw. der 10s-Timeout als Fallback). Der Router
// rendert erst bei ready, src/index.js entfernt den statischen #preload-screen
// erst dann - damit gibt es genau eine Loading-Erfahrung und keine zweiten
// Hide-Pfade.
import { writable } from 'svelte/store';

export const routeReady = writable<boolean>(false);

export function setRouteReady(ready: boolean): void {
    routeReady.set(ready);
}