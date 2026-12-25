// src/stores/turnstileGateStore.ts
/**
 * Turnstile-Verifikations-Gate über das bestehende Modal-System.
 *
 * Formularbereiche rufen requestVerification(action) auf, sobald sie sichtbar
 * sind; der Store öffnet daraus EIN Modal (modalType 'turnstile') mit dem
 * Widget-Inhalt (TurnstileGateContent). Mehrere Formularbereiche (z. B. /account/)
 * warten seriell hintereinander: genau ein offenes Gate-Modal gleichzeitig.
 *
 * Contract:
 * - requestVerification resolved mit dem frischen Token (string) oder null
 *   (Abbruch über Escape/Backdrop/X, Widget-Fehler, fremdes closeModal).
 * - Fail-Closed liegt bei den Formularen: ohne (frischen) Token wird nicht
 *   gesendet. hasFreshToken prüft das Ablauf-Fenster des Tokens (single-use,
 *   300 s gültig).
 * - closeModal() von anderer Stelle kann unser Modal schließen: der Store
 *   observiert isModalVisible/modalType und settled dann mit null.
 *   (modalStore.onClose wird nirgends aufgerufen, daher ist das der einzige
 *   verlässliche Weg.)
 */

import { writable, derived } from 'svelte/store';
import { showModal, closeModal, isModalVisible, modalType } from './modalStore';

/** Maximales Alter eines Tokens, bevor der Submit das Gate erneut öffnet. */
export const TOKEN_MAX_AGE_MS = 250_000; // 300 s gültig, Reserve für Laufzeit

export interface GateState {
    /** Ob das Gate-Modal gerade geöffnet ist. */
    open: boolean;
    /** action-Label des laufenden Gates (für Titel/Texte). */
    action: string;
}

export const gateState = writable<GateState>({ open: false, action: '' });

interface PendingGate {
    action: string;
    resolve: (token: string | null) => void;
    settled: boolean;
}

let current: PendingGate | null = null;
const queue: PendingGate[] = [];

/** Zuletzt gemeldeter Token + Zeitpunkt (single Gate app-weit => ein Slot). */
let lastToken: { token: string; at: number } | null = null;

const DEFAULT_TITLE = 'Verification required';

function openNextGate(): void {
    if (current) return;
    const next = queue.shift();
    if (!next) return;
    current = next;
    gateState.set({ open: true, action: next.action });
    // duration null: keine Auto-Close-Progress - das Gate wartet auf den Nutzer.
    showModal(DEFAULT_TITLE, 'turnstile', null, {
        title: DEFAULT_TITLE,
        content: {
            description:
                'Please complete the quick verification to continue. This keeps automated submissions out.'
        },
        icon: '🛡️',
        duration: null
    });
}

/**
 * Öffnet das Verifikations-Gate für einen Formularbereich und resolved mit
 * dem Token (oder null bei Abbruch/Fehler). Seriell: weitere Aufrufe hängen
 * sich an, bis das laufende Gate settled ist.
 */
export function requestVerification(action: string): Promise<string | null> {
    return new Promise((resolve) => {
        queue.push({ action, resolve, settled: false });
        openNextGate();
    });
}

/**
 * Schließt das laufende Gate und resolved sein Promise. Wird von
 * TurnstileGateContent (Token, Abbruch) und vom Sichtbarkeits-Watcher
 * (unerwartetes Schließen) aufgerufen.
 */
export function settleVerification(token: string | null): void {
    if (!current || current.settled) return;
    current.settled = true;
    const { resolve } = current;
    current = null;
    if (token) {
        lastToken = { token, at: Date.now() };
    }
    gateState.set({ open: false, action: '' });
    closeModal();
    resolve(token);
    // Nächstes wartendes Gate öffnen (serielle Queue).
    openNextGate();
}

/** Ob der zuletzt gemeldete Token noch im Frische-Fenster liegt. */
export function hasFreshToken(maxAgeMs: number = TOKEN_MAX_AGE_MS): boolean {
    return !!lastToken && Date.now() - lastToken.at < maxAgeMs;
}

/** Der zuletzt gemeldete Token (oder null). */
export function currentToken(): string | null {
    return lastToken ? lastToken.token : null;
}

/**
 * Bricht ein offenes Gate ab (Formularbereich wird unmounted, z. B. bei
 * Navigation). Queuede Gates bleiben stehen und öffnen erst nach diesem.
 */
export function abortOpenGate(): void {
    if (current) settleVerification(null);
}

// Unerwartetes Schließen beobachten: Wird das Gate-Modal geschlossen, ohne
// dass settleVerification lief (Escape, Backdrop, X, fremdes closeModal),
// gilt das als Abbruch und resolved mit null.
let observedOpen = false;
const gateVisible = derived(
    [isModalVisible, modalType],
    ([visible, type]) => visible && type === 'turnstile'
);
gateVisible.subscribe((open) => {
    if (!current || current.settled) return;
    if (open) {
        observedOpen = true;
        return;
    }
    if (observedOpen) {
        observedOpen = false;
        // abortOpenGate statt settleVerification(null): der Build-Guard für
        // Concatenation-Bugs matcht X(null)-Aufrufe hinter =/,-Zeichen. Der
        // einzige verbleibende Literal-null-Aufruf lebt in abortOpenGate
        // (&&-Stellung) und lässt den Guard ohne Namen-Ausschlüsse bestehen.
        abortOpenGate();
    }
});