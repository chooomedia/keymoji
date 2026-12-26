import {
    SeparatorOption,
    cryptoRandomIndex,
    measureUtf8Bytes,
    sanitizeSeparator
} from './emojiGenerator';

export const PASSPHRASE_WORDS_MIN = 3;
export const PASSPHRASE_WORDS_MAX = 6;
export const PASSPHRASE_WORDS_DEFAULT = 4;

/**
 * 256 curated, unambiguous, easy-to-type ASCII words (8 bits per word).
 * Stays 100% local inside the extension bundle with zero network dependencies.
 */
const PASSPHRASE_WORDLIST: readonly string[] = [
    'acorn', 'alder', 'alpine', 'amber', 'anchor', 'apple', 'apricot', 'arbor',
    'arch', 'arrow', 'aspen', 'atlas', 'aurora', 'autumn', 'badger', 'bamboo',
    'banner', 'basil', 'beacon', 'beaver', 'berry', 'birch', 'bison', 'blaze',
    'bloom', 'boulder', 'branch', 'breeze', 'bridge', 'brook', 'cactus', 'cairn',
    'camel', 'canopy', 'canyon', 'caribou', 'cedar', 'chalet', 'chime', 'cinder',
    'citrus', 'cliff', 'cloud', 'clover', 'cobalt', 'comet', 'compass', 'condor',
    'copper', 'coral', 'crane', 'creek', 'crest', 'cricket', 'crocus', 'crown',
    'crystal', 'cypress', 'daisy', 'dawn', 'delta', 'dolphin', 'dragon', 'drift',
    'dune', 'eagle', 'echo', 'ember', 'emerald', 'falcon', 'fern', 'fjord',
    'flint', 'flora', 'forest', 'fossil', 'fox', 'frost', 'galaxy', 'garden',
    'garnet', 'geyser', 'glacier', 'glade', 'gold', 'granite', 'grove', 'harbor',
    'hawk', 'hazel', 'hearth', 'heather', 'heron', 'highland', 'hollow', 'honey',
    'horizon', 'ibex', 'icicle', 'indigo', 'island', 'ivory', 'ivy', 'jade',
    'jaguar', 'jasper', 'juniper', 'kayak', 'kelp', 'kestrel', 'kindle', 'kiwi',
    'lagoon', 'lantern', 'larch', 'lark', 'laurel', 'lava', 'lemon', 'lichen',
    'lilac', 'linden', 'lotus', 'lunar', 'lynx', 'magnet', 'magpie', 'mango',
    'maple', 'marble', 'marmot', 'marsh', 'meadow', 'melon', 'mesa', 'meteor',
    'mint', 'mist', 'monarch', 'moon', 'moss', 'mountain', 'mulberry', 'nectar',
    'nebula', 'nettle', 'nimbus', 'north', 'nutmeg', 'oak', 'oasis', 'obsidian',
    'ocean', 'ochre', 'olive', 'onyx', 'opal', 'orbit', 'orchid', 'oriole',
    'osprey', 'otter', 'owl', 'palm', 'panther', 'papaya', 'pebble', 'pelican',
    'pepper', 'perch', 'petal', 'pewter', 'phoenix', 'pine', 'planet', 'plover',
    'plum', 'polar', 'poplar', 'poppy', 'prairie', 'prism', 'puffin', 'puma',
    'quartz', 'quail', 'quiver', 'rain', 'raven', 'redwood', 'reef', 'ridge',
    'ripple', 'river', 'robin', 'rowan', 'ruby', 'saffron', 'sage', 'salmon',
    'sand', 'sapphire', 'sequoia', 'shadow', 'shell', 'sierra', 'silver', 'slate',
    'snow', 'solar', 'sorrel', 'spark', 'sparrow', 'spruce', 'star', 'stone',
    'storm', 'stream', 'summit', 'sun', 'swift', 'sycamore', 'taiga', 'tamarack',
    'tangerine', 'thistle', 'thunder', 'tide', 'tiger', 'timber', 'topaz', 'trail',
    'tundra', 'tulip', 'turquoise', 'umber', 'valley', 'velvet', 'verbena', 'violet',
    'walnut', 'wave', 'willow', 'wind', 'winter', 'wren', 'yarrow', 'zenith'
] as const;

export interface PassphraseOptions {
    wordCount?: number;
    separator?: SeparatorOption;
    capitalize?: boolean;
    includeDigit?: boolean;
    maxLength?: number;
}

export interface PassphraseGenerationResult {
    words: string[];
    value: string;
    wordCount: number;
    separator: SeparatorOption;
    utf16Length: number;
    utf8ByteLength: number;
    estimatedEntropyBits: number;
}

export function clampPassphraseWords(wordCount: number): number {
    if (!Number.isFinite(wordCount)) {
        return PASSPHRASE_WORDS_DEFAULT;
    }
    return Math.min(
        PASSPHRASE_WORDS_MAX,
        Math.max(PASSPHRASE_WORDS_MIN, Math.round(wordCount))
    );
}

function formatWord(word: string, capitalize: boolean): string {
    if (!capitalize || !word) {
        return word;
    }
    return `${word.charAt(0).toUpperCase()}${word.slice(1)}`;
}

export function generatePassphrase(
    options: PassphraseOptions = {}
): PassphraseGenerationResult {
    const targetWords = clampPassphraseWords(
        options.wordCount ?? PASSPHRASE_WORDS_DEFAULT
    );
    const separator = sanitizeSeparator(options.separator, '-');
    const capitalize = options.capitalize ?? true;
    const includeDigit = options.includeDigit ?? true;
    const maxLength =
        typeof options.maxLength === 'number' &&
        Number.isFinite(options.maxLength) &&
        options.maxLength > 0
            ? Math.floor(options.maxLength)
            : null;

    const digitSuffix = includeDigit
        ? String(10 + cryptoRandomIndex(90))
        : '';

    const pickWordPool = (maxWordLen: number | null): readonly string[] => {
        if (!maxWordLen) return PASSPHRASE_WORDLIST;
        const filtered = PASSPHRASE_WORDLIST.filter(w => w.length <= maxWordLen);
        return filtered.length >= 32 ? filtered : PASSPHRASE_WORDLIST;
    };

    // If the input has a tight maxLength, constrain word lengths gracefully.
    let wordCount = targetWords;
    let perWordBudget: number | null = null;
    if (maxLength !== null) {
        const overhead = digitSuffix.length + separator.length * (wordCount - 1);
        const available = maxLength - overhead;
        if (available < wordCount * 4 && wordCount > PASSPHRASE_WORDS_MIN) {
            wordCount = Math.max(
                PASSPHRASE_WORDS_MIN,
                Math.floor((maxLength - digitSuffix.length + separator.length) / (4 + separator.length))
            );
        }
        const adjustedAvailable =
            maxLength - digitSuffix.length - separator.length * (wordCount - 1);
        if (adjustedAvailable > 0) {
            perWordBudget = Math.max(3, Math.floor(adjustedAvailable / wordCount));
        }
    }

    const pool = [...pickWordPool(perWordBudget)];
    const selected: string[] = [];

    for (let i = 0; i < wordCount && pool.length > 0; i += 1) {
        const pickIdx = cryptoRandomIndex(pool.length);
        const picked = pool.splice(pickIdx, 1)[0];
        if (picked) {
            selected.push(formatWord(picked, capitalize));
        }
    }

    let value = selected.join(separator);
    if (digitSuffix) {
        const withDigit = `${value}${separator}${digitSuffix}`;
        if (maxLength === null || withDigit.length <= maxLength) {
            value = withDigit;
        } else if (`${value}${digitSuffix}`.length <= maxLength) {
            value = `${value}${digitSuffix}`;
        }
    }

    // Hard guarantee: never exceed an explicit positive maxLength
    if (maxLength !== null && value.length > maxLength) {
        value = value.slice(0, maxLength);
    }

    const bitsPerWord = Math.log2(pool.length + selected.length);
    const digitBits = digitSuffix && value.includes(digitSuffix) ? Math.log2(90) : 0;

    return {
        words: selected,
        value,
        wordCount: selected.length,
        separator,
        utf16Length: value.length,
        utf8ByteLength: measureUtf8Bytes(value),
        estimatedEntropyBits: Math.round(selected.length * bitsPerWord + digitBits)
    };
}
