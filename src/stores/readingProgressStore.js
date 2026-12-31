// src/stores/readingProgressStore.js
// Shared reading-progress state driving the 4px rounded progress ring
// around #fixed-menu-nav while reading blog articles.
import { writable } from 'svelte/store';

export const readingProgress = writable({
    active: false,
    percent: 0
});

export function setReadingProgress(percent) {
    const clamped = Math.max(0, Math.min(100, Number(percent) || 0));
    readingProgress.set({ active: true, percent: clamped });
}

export function resetReadingProgress() {
    readingProgress.set({ active: false, percent: 0 });
}
