import emojisData from '../../../public/emojisArray.json';

interface EmojisData {
    emojis: string[];
}

export const KEYMOJI_LEVEL_MIN = 3;
export const KEYMOJI_LEVEL_MAX = 9;
export const KEYMOJI_LEVEL_DEFAULT = 9;

export type SeparatorOption = '' | '-' | '_' | '.' | ' ';

export const ALLOWED_SEPARATORS: readonly SeparatorOption[] = [
    '',
    '-',
    '_',
    '.',
    ' '
] as const;

const emojis = (emojisData as EmojisData).emojis;

export interface KeymojiGenerationResult {
    emojis: string[];
    value: string;
    level: number;
    separator: SeparatorOption;
    utf16Length: number;
    utf8ByteLength: number;
}

export function sanitizeSeparator(
    value: unknown,
    fallback: SeparatorOption = ''
): SeparatorOption {
    if (
        typeof value === 'string' &&
        (ALLOWED_SEPARATORS as readonly string[]).includes(value)
    ) {
        return value as SeparatorOption;
    }
    return fallback;
}

export function clampKeymojiLevel(level: number): number {
    if (!Number.isFinite(level)) {
        return KEYMOJI_LEVEL_DEFAULT;
    }

    return Math.min(
        KEYMOJI_LEVEL_MAX,
        Math.max(KEYMOJI_LEVEL_MIN, Math.round(level))
    );
}

export function measureUtf8Bytes(value: string): number {
    if (typeof TextEncoder !== 'undefined') {
        return new TextEncoder().encode(value).length;
    }
    return value.length;
}

function cryptoRandomUint32(): number {
    const values = new Uint32Array(1);
    crypto.getRandomValues(values);
    return values[0] ?? 0;
}

/**
 * Unbiased integer in [0, maxExclusive) using rejection sampling over 32-bit
 * Web Crypto entropy (eliminates modulo bias).
 */
export function cryptoRandomIndex(maxExclusive: number): number {
    if (!Number.isFinite(maxExclusive) || maxExclusive <= 1) {
        return 0;
    }

    const range = Math.floor(maxExclusive);
    const maxUnbiased = Math.floor(0x100000000 / range) * range;
    let candidate = cryptoRandomUint32();

    while (candidate >= maxUnbiased) {
        candidate = cryptoRandomUint32();
    }

    return candidate % range;
}

export function generateKeymoji(
    level: number,
    separator: SeparatorOption = ''
): KeymojiGenerationResult {
    const safeLevel = clampKeymojiLevel(level);
    const safeSeparator = sanitizeSeparator(separator, '');

    if (!Array.isArray(emojis) || emojis.length === 0) {
        throw new Error('Emoji list is unavailable');
    }

    const pool = [...emojis];

    for (let index = pool.length - 1; index > 0; index -= 1) {
        const swapIndex = cryptoRandomIndex(index + 1);
        const current = pool[index];
        const chosen = pool[swapIndex];
        if (current !== undefined && chosen !== undefined) {
            pool[index] = chosen;
            pool[swapIndex] = current;
        }
    }

    const selectedEmojis = pool.slice(0, safeLevel);
    const value = selectedEmojis.join(safeSeparator);

    return {
        emojis: selectedEmojis,
        value,
        level: safeLevel,
        separator: safeSeparator,
        utf16Length: value.length,
        utf8ByteLength: measureUtf8Bytes(value)
    };
}
