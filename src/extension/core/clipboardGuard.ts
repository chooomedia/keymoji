export type ClipboardClearSeconds = 0 | 30 | 60 | 120;

export const CLIPBOARD_CLEAR_OPTIONS: readonly ClipboardClearSeconds[] = [
    0,
    30,
    60,
    120
] as const;

export function sanitizeClipboardClearSeconds(
    value: unknown
): ClipboardClearSeconds {
    const num = typeof value === 'number' ? value : Number(value);
    if ((CLIPBOARD_CLEAR_OPTIONS as readonly number[]).includes(num)) {
        return num as ClipboardClearSeconds;
    }
    return 0;
}

export interface ClipboardCopyOutcome {
    copied: boolean;
    scheduledClearSeconds: ClipboardClearSeconds;
}

export interface ClipboardGuardCallbacks {
    onCleared?: () => void;
    onClearSkippedUnfocused?: () => void;
}

let activeClearTimer: ReturnType<typeof setTimeout> | null = null;
let lastCopiedDigestHex: string | null = null;

export async function sha256Hex(value: string): Promise<string | null> {
    if (
        typeof crypto === 'undefined' ||
        !crypto.subtle ||
        typeof TextEncoder === 'undefined'
    ) {
        return null;
    }
    try {
        const bytes = new TextEncoder().encode(value);
        const digest = await crypto.subtle.digest('SHA-256', bytes);
        return Array.from(new Uint8Array(digest))
            .map(b => b.toString(16).padStart(2, '0'))
            .join('');
    } catch {
        return null;
    }
}

export function cancelClipboardAutoClear(): void {
    if (activeClearTimer !== null) {
        clearTimeout(activeClearTimer);
        activeClearTimer = null;
    }
    lastCopiedDigestHex = null;
}

export async function copyTextWithAutoClear(
    value: string,
    clearSeconds: ClipboardClearSeconds,
    callbacks: ClipboardGuardCallbacks = {}
): Promise<ClipboardCopyOutcome> {
    cancelClipboardAutoClear();

    if (
        typeof navigator === 'undefined' ||
        !navigator.clipboard ||
        typeof navigator.clipboard.writeText !== 'function'
    ) {
        return { copied: false, scheduledClearSeconds: 0 };
    }

    try {
        await navigator.clipboard.writeText(value);
    } catch {
        return { copied: false, scheduledClearSeconds: 0 };
    }

    const safeSeconds = sanitizeClipboardClearSeconds(clearSeconds);
    if (safeSeconds === 0) {
        return { copied: true, scheduledClearSeconds: 0 };
    }

    // Store ONLY an ephemeral SHA-256 digest in volatile memory; never retain plaintext.
    const digest = await sha256Hex(value);
    lastCopiedDigestHex = digest;

    activeClearTimer = setTimeout(() => {
        void attemptClipboardClear(digest, callbacks);
    }, safeSeconds * 1000);

    return { copied: true, scheduledClearSeconds: safeSeconds };
}

async function attemptClipboardClear(
    expectedDigest: string | null,
    callbacks: ClipboardGuardCallbacks
): Promise<void> {
    activeClearTimer = null;

    if (expectedDigest !== null && lastCopiedDigestHex !== expectedDigest) {
        return;
    }
    lastCopiedDigestHex = null;

    if (typeof document !== 'undefined' && typeof document.hasFocus === 'function' && !document.hasFocus()) {
        callbacks.onClearSkippedUnfocused?.();
        return;
    }

    if (
        typeof navigator === 'undefined' ||
        !navigator.clipboard ||
        typeof navigator.clipboard.writeText !== 'function'
    ) {
        callbacks.onClearSkippedUnfocused?.();
        return;
    }

    try {
        // If readText is available without extra prompts, avoid overwriting a user's newer clipboard item.
        if (typeof navigator.clipboard.readText === 'function' && expectedDigest) {
            try {
                const currentText = await navigator.clipboard.readText();
                const currentDigest = await sha256Hex(currentText);
                if (currentDigest && currentDigest !== expectedDigest) {
                    return;
                }
            } catch {
                // readText may require explicit clipboard-read permission; proceed with clear.
            }
        }
        await navigator.clipboard.writeText('');
        callbacks.onCleared?.();
    } catch {
        callbacks.onClearSkippedUnfocused?.();
    }
}
