// src/utils/entropyCalculator.js
// Pure client-side password entropy and UTF-16/UTF-8 compatibility math.
// CommonJS on purpose: shared by Svelte/webpack and Node unit tests
// (zero external dependencies, zero network calls, zero storage writes).
/* global module */
'use strict';

const KEYMOJI_EMOJI_POOL = 1910;
const EFF_LARGE_WORDLIST = 7776;
const KEYMOJI_PASSPHRASE_WORDS = 256;
const TWO_DIGIT_SUFFIX_SPACE = 90; // 10..99 inclusive (matches passphraseGenerator.ts)
const BCRYPT_UTF8_BYTE_LIMIT = 72;

const ASCII_CHARSETS = {
    lower: { id: 'lower', label: 'Lowercase letters (a-z)', size: 26 },
    alnum: { id: 'alnum', label: 'Alphanumeric (A-Z, a-z, 0-9)', size: 62 },
    printable: { id: 'printable', label: 'Printable ASCII (94 chars)', size: 94 }
};

function round1(value) {
    return Math.round(value * 10) / 10;
}

function round2(value) {
    return Math.round(value * 100) / 100;
}

/**
 * Entropy in bits for drawing `length` items from `poolSize`.
 * When `withoutReplacement` is true (e.g. Keymoji's Fisher-Yates emoji shuffle),
 * computes sum_{i=0}^{length-1} log2(poolSize - i).
 */
function calculatePoolEntropyBits(poolSize, length, withoutReplacement = false) {
    const safePool = Math.floor(Number(poolSize) || 0);
    const safeLen = Math.floor(Number(length) || 0);
    if (safePool <= 1 || safeLen <= 0) return 0;

    if (!withoutReplacement) {
        return safeLen * Math.log2(safePool);
    }

    const cappedLen = Math.min(safeLen, safePool);
    let bits = 0;
    for (let i = 0; i < cappedLen; i += 1) {
        bits += Math.log2(safePool - i);
    }
    return bits;
}

function classifyEntropyBits(bits) {
    if (bits < 40) {
        return {
            tier: 'weak',
            label: 'Low (< 40 bits)',
            guidance: 'Too short for standalone credentials. Increase length or pool size.'
        };
    }
    if (bits < 60) {
        return {
            tier: 'fair',
            label: 'Moderate (40-59 bits)',
            guidance: 'Practical only for capped legacy forms paired with unique reuse-free habits and 2FA.'
        };
    }
    if (bits < 80) {
        return {
            tier: 'strong',
            label: 'Strong (60-79 bits)',
            guidance: 'Solid resistance for unique per-account credentials alongside MFA.'
        };
    }
    return {
        tier: 'very-strong',
        label: 'High (80+ bits)',
        guidance: 'High offline-guessing margin when randomly generated and unique to one service.'
    };
}

function formatCombinationsEstimate(bits) {
    if (!Number.isFinite(bits) || bits <= 0) return '1';
    const exponent10 = Math.floor(bits * Math.LOG10E * Math.LN2);
    if (exponent10 < 6) {
        return Math.round(Math.pow(2, bits)).toLocaleString('en-US');
    }
    const mantissa = Math.pow(10, bits * Math.LOG10E * Math.LN2 - exponent10);
    return `~${round1(mantissa)} × 10^${exponent10}`;
}

/**
 * Computes entropy, search space, and UTF-16/UTF-8 footprint estimates for a
 * chosen password format preset without requiring any secret input.
 */
function calculateFormatMetrics({
    format = 'emoji',
    length = 6,
    asciiCharset = 'printable',
    includeTwoDigits = true,
    separatorLength = 0
} = {}) {
    const safeLen = Math.max(1, Math.floor(Number(length) || 1));
    const sepLen = Math.max(0, Math.floor(Number(separatorLength) || 0));
    let poolSize = KEYMOJI_EMOJI_POOL;
    let withoutReplacement = false;
    let extraBits = 0;
    let utf16Min = safeLen;
    let utf16Max = safeLen;
    let utf8Min = safeLen;
    let utf8Max = safeLen;
    let asciiOnly = true;
    let formulaText = '';

    if (format === 'emoji') {
        poolSize = KEYMOJI_EMOJI_POOL;
        withoutReplacement = true;
        const sepTotal = sepLen * Math.max(0, safeLen - 1);
        // Standard emoji = 2 UTF-16 code units / 4 UTF-8 bytes; ZWJ/VS sequences can reach 4-7 UTF-16 / 11-20 UTF-8.
        utf16Min = safeLen * 2 + sepTotal;
        utf16Max = safeLen * 4 + sepTotal;
        utf8Min = safeLen * 4 + sepTotal;
        utf8Max = safeLen * 12 + sepTotal;
        asciiOnly = false;
        formulaText = `Σ log₂(1,910 - i) for i = 0..${safeLen - 1} (without replacement)`;
    } else if (format === 'xkcd') {
        poolSize = EFF_LARGE_WORDLIST;
        withoutReplacement = false;
        // EFF large wordlist words average ~7.0 chars (range 3..9); hyphen separator default = 1.
        const sepTotal = Math.max(0, safeLen - 1) * (sepLen || 1);
        utf16Min = safeLen * 5 + sepTotal;
        utf16Max = safeLen * 8 + sepTotal;
        utf8Min = utf16Min;
        utf8Max = utf16Max;
        asciiOnly = true;
        formulaText = `${safeLen} × log₂(7,776)`;
    } else if (format === 'passphrase-256') {
        poolSize = KEYMOJI_PASSPHRASE_WORDS;
        withoutReplacement = false;
        extraBits = includeTwoDigits ? Math.log2(TWO_DIGIT_SUFFIX_SPACE) : 0;
        const digitChars = includeTwoDigits ? 2 : 0;
        const sepTotal = Math.max(0, safeLen - 1) * (sepLen || 1);
        utf16Min = safeLen * 4 + sepTotal + digitChars;
        utf16Max = safeLen * 7 + sepTotal + digitChars;
        utf8Min = utf16Min;
        utf8Max = utf16Max;
        asciiOnly = true;
        formulaText = includeTwoDigits
            ? `${safeLen} × log₂(256) + log₂(90)`
            : `${safeLen} × log₂(256)`;
    } else {
        const charset = ASCII_CHARSETS[asciiCharset] || ASCII_CHARSETS.printable;
        poolSize = charset.size;
        withoutReplacement = false;
        utf16Min = safeLen;
        utf16Max = safeLen;
        utf8Min = safeLen;
        utf8Max = safeLen;
        asciiOnly = true;
        formulaText = `${safeLen} × log₂(${poolSize})`;
    }

    const baseBits = calculatePoolEntropyBits(poolSize, safeLen, withoutReplacement);
    const entropyBits = round2(baseBits + extraBits);
    const rating = classifyEntropyBits(entropyBits);

    return {
        format,
        length: safeLen,
        poolSize,
        withoutReplacement,
        entropyBits,
        combinationsEstimate: formatCombinationsEstimate(entropyBits),
        formulaText,
        rating,
        asciiOnly,
        utf16Min,
        utf16Max,
        utf8Min,
        utf8Max,
        exceedsBcrypt72: utf8Max > BCRYPT_UTF8_BYTE_LIMIT
    };
}

function countGraphemes(value) {
    if (!value) return 0;
    if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
        const segmenter = new Intl.Segmenter('en', { granularity: 'grapheme' });
        let count = 0;
        for (const _segment of segmenter.segment(value)) {
            count += 1;
        }
        return count;
    }
    return [...value].length;
}

function measureUtf8Bytes(value) {
    if (!value) return 0;
    if (typeof TextEncoder !== 'undefined') {
        return new TextEncoder().encode(value).length;
    }
    let bytes = 0;
    for (const char of value) {
        const code = char.codePointAt(0) || 0;
        if (code <= 0x7f) bytes += 1;
        else if (code <= 0x7ff) bytes += 2;
        else if (code <= 0xffff) bytes += 3;
        else bytes += 4;
    }
    return bytes;
}

function isPrintableAsciiOnly(value) {
    if (!value) return true;
    return /^[\x20-\x7E]*$/.test(value);
}

/**
 * Inspects a lookalike sample pattern strictly in volatile memory.
 * Computes grapheme count, UTF-16 code units (HTML maxlength), UTF-8 bytes
 * (bcrypt 72-byte limit), ASCII-only compatibility, and estimated charset entropy.
 */
function inspectPatternLocally(rawValue) {
    const value = typeof rawValue === 'string' ? rawValue : '';
    const graphemes = countGraphemes(value);
    const utf16Units = value.length;
    const utf8Bytes = measureUtf8Bytes(value);
    const asciiOnly = isPrintableAsciiOnly(value);
    const exceedsBcrypt72 = utf8Bytes > BCRYPT_UTF8_BYTE_LIMIT;

    const hasLower = /[a-z]/.test(value);
    const hasUpper = /[A-Z]/.test(value);
    const hasDigit = /[0-9]/.test(value);
    const hasAsciiSymbol = /[\x20-\x2F\x3A-\x40\x5B-\x60\x7B-\x7E]/.test(value);
    const hasNonAscii = !asciiOnly;

    let detectedPool = 0;
    if (hasLower) detectedPool += 26;
    if (hasUpper) detectedPool += 26;
    if (hasDigit) detectedPool += 10;
    if (hasAsciiSymbol) detectedPool += 33;
    if (hasNonAscii) detectedPool += KEYMOJI_EMOJI_POOL;

    const estimatedBits =
        graphemes > 0 && detectedPool > 1
            ? round2(graphemes * Math.log2(detectedPool))
            : 0;
    const rating = classifyEntropyBits(estimatedBits);

    const maxlengthChecks = [16, 20, 32, 64].map(cap => ({
        cap,
        fits: utf16Units <= cap
    }));

    return {
        isEmpty: value.length === 0,
        graphemes,
        utf16Units,
        utf8Bytes,
        asciiOnly,
        exceedsBcrypt72,
        detectedPool,
        estimatedBits,
        combinationsEstimate: formatCombinationsEstimate(estimatedBits),
        rating,
        maxlengthChecks,
        recommendation:
            value.length === 0
                ? 'Enter a non-real lookalike pattern to check UTF-16 maxlength and UTF-8 bytes.'
                : !asciiOnly
                  ? 'Contains Unicode/emoji characters. Supported on modern UTF-8 forms; switch to a hyphenated ASCII passphrase on 7-bit ASCII or tight maxlength portals.'
                  : exceedsBcrypt72
                    ? 'Exceeds 72 UTF-8 bytes. Legacy bcrypt backends without pre-hashing may truncate trailing characters.'
                    : '7-bit ASCII compatible across modern and legacy login forms.'
    };
}

module.exports = {
    KEYMOJI_EMOJI_POOL,
    EFF_LARGE_WORDLIST,
    KEYMOJI_PASSPHRASE_WORDS,
    TWO_DIGIT_SUFFIX_SPACE,
    BCRYPT_UTF8_BYTE_LIMIT,
    ASCII_CHARSETS,
    calculatePoolEntropyBits,
    classifyEntropyBits,
    formatCombinationsEstimate,
    calculateFormatMetrics,
    countGraphemes,
    measureUtf8Bytes,
    isPrintableAsciiOnly,
    inspectPatternLocally
};
