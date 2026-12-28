// src/stores/pwaInstallStore.ts
// PWA install state for the homepage install CTA.
// - Chromium browsers (Chrome, Edge, Brave, Samsung Internet, Android) fire
//   beforeinstallprompt: we keep the event and show the native dialog on click.
// - Safari (iOS, iPadOS, macOS) has no install API: the UI shows the manual
//   step instead ("Add to Home Screen" / "Add to Dock").
// The listener is registered when this module is first imported, so the
// event is not missed if it fires before the CTA component mounts.

import { writable, type Writable } from 'svelte/store';

export type InstallPlatform = 'prompt' | 'ios' | 'mac-safari' | 'other';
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

/** Which install path this browser offers (without the native prompt). */
export function detectPlatform(): InstallPlatform {
    if (typeof navigator === 'undefined') return 'other';
    const ua = navigator.userAgent;
    // iPadOS 13+ reports as Macintosh; touch points tell it apart from a Mac.
    const isIos = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    if (isIos) return 'ios';
    const isMacSafari =
        /Macintosh/.test(ua) && /Safari\//.test(ua) && !/Chrome|Chromium|CriOS|Edg|Firefox|FxiOS|OPR/.test(ua);
    if (isMacSafari) return 'mac-safari';
    return 'other';
}

/** Shows the native install dialog if the browser offered one. */
export async function promptInstall(): Promise<InstallOutcome> {
    if (!deferredPrompt) return 'unavailable';
    const event = deferredPrompt;
    // The event can only be used once.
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

/** Event the install CTA listens to: show the manual install hint. */
export const OPEN_INSTALL_HELP_EVENT = 'keymoji:open-install-help';
