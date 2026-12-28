// src/stores/pwaInstallStore.ts
// PWA install state for the install CTA (homepage card, top banner slide).
// Uses only the browser install API: browsers that support it (Chrome, Edge,
// Brave, Samsung Internet, Android) fire beforeinstallprompt; we keep the
// event and open the native install dialog on click. Browsers without that
// API (Safari on iOS/iPadOS/macOS, Firefox) never set canPrompt, so the CTA
// stays hidden there instead of showing manual steps.
// The listener is registered when this module is first imported, so the
// event is not missed if it fires before a CTA component mounts.

import { writable, type Writable } from 'svelte/store';

export type InstallOutcome = 'accepted' | 'dismissed' | 'unavailable';

interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const canPrompt: Writable<boolean> = writable(false);
export const isInstalled: Writable<boolean> = writable(false);

let deferredPrompt: BeforeInstallPromptEvent | null = null;

function detectStandalone(): boolean {
    if (typeof window === 'undefined') return false;
    const nav = window.navigator as Navigator & { standalone?: boolean };
    return (
        window.matchMedia('(display-mode: standalone)').matches ||
        window.matchMedia('(display-mode: window-controls-overlay)').matches ||
        nav.standalone === true
    );
}

if (typeof window !== 'undefined') {
    isInstalled.set(detectStandalone());

    window.addEventListener('beforeinstallprompt', (event: Event) => {
        event.preventDefault();
        deferredPrompt = event as BeforeInstallPromptEvent;
        canPrompt.set(true);
    });

    window.addEventListener('appinstalled', () => {
        deferredPrompt = null;
        canPrompt.set(false);
        isInstalled.set(true);
    });
}

/** Opens the native install dialog. The event can be used only once. */
export async function promptInstall(): Promise<InstallOutcome> {
    if (!deferredPrompt) return 'unavailable';
    const event = deferredPrompt;
    deferredPrompt = null;
    canPrompt.set(false);
    try {
        await event.prompt();
        const choice = await event.userChoice;
        return choice.outcome;
    } catch {
        return 'unavailable';
    }
}
