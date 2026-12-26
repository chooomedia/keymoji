import { normalizeHostname } from '../core/browserApi';
import type { GenerationMode } from '../core/domainRules';
import type { SeparatorOption } from '../core/emojiGenerator';
import providerRulesData from '../data/providerRules.json';

export interface ProviderRule {
    suffix: string;
    mode: GenerationMode;
    separator?: SeparatorOption;
    maxLength?: number;
}

export interface PolicyReport {
    asciiRestricted: boolean;
    asciiReason: 'pattern' | 'hint' | 'provider' | null;
    providerMatched: boolean;
    maxLength: number | null;
    minLength: number | null;
    emojiOverflow: boolean;
    recommendedMode: GenerationMode;
    inShadowDom: boolean;
    hasCrossOriginIframe: boolean;
}

const PROVIDER_RULES: readonly ProviderRule[] = (
    providerRulesData as { rules?: ProviderRule[] }
).rules ?? [];

/**
 * Local static provider ruleset check (no open API exists to query arbitrary
 * sites for emoji password support; runs 100% locally with zero network calls).
 */
export function matchProviderRule(
    rawHostname: string | null | undefined
): ProviderRule | null {
    const host = normalizeHostname(rawHostname);
    if (!host) return null;
    for (const rule of PROVIDER_RULES) {
        const suffix = rule.suffix.toLowerCase();
        if (host === suffix || host.endsWith(`.${suffix}`)) {
            return rule;
        }
    }
    return null;
}

const ASCII_HINT_REGEX =
    /\b(ascii[\s-]*only|only\s+(?:latin|english|ascii)\s+char|letters?\s+and\s+numbers?\s+only|alphanumeric\s+only|no\s+(?:special\s+characters|emojis?|unicode)|nur\s+(?:ascii|buchstaben\s+und\s+zahlen)|keine\s+(?:sonderzeichen|emojis?))\b/i;

const SAMPLE_EMOJI_SEQUENCES = [
    '🔑🔥✨🚀',
    '🔑🔥✨🚀🌟🎯🔒🍀',
    '🔑🔥✨🚀🌟🎯🔒🍀🌙⭐💎🛡️'
];

export function isPatternAsciiRestricted(pattern: string | null | undefined): boolean {
    if (!pattern || typeof pattern !== 'string') {
        return false;
    }
    const trimmed = pattern.trim();
    if (!trimmed || trimmed.length > 256) {
        return false;
    }

    try {
        // HTML pattern attribute implicitly anchors full string match (^(?:pattern)$)
        const regex = new RegExp(`^(?:${trimmed})$`, 'u');
        if (SAMPLE_EMOJI_SEQUENCES.some(sample => regex.test(sample))) {
            return false;
        }
        // If ASCII password passes while emoji fails across standard lengths, treat pattern as ASCII-restricted
        return regex.test('Alpha9-Beta4') || regex.test('Alpha9Beta4') || regex.test('Abcd1234');
    } catch {
        return false;
    }
}

export function isHintTextAsciiRestricted(text: string | null | undefined): boolean {
    if (!text || typeof text !== 'string') {
        return false;
    }
    return ASCII_HINT_REGEX.test(text.slice(0, 800));
}

function collectNearbyHintText(input: HTMLInputElement): string {
    const parts: string[] = [];

    if (input.placeholder) {
        parts.push(input.placeholder);
    }
    if (input.title) {
        parts.push(input.title);
    }

    const describedBy = input.getAttribute('aria-describedby');
    if (describedBy) {
        const root = input.getRootNode() as Document | ShadowRoot;
        for (const id of describedBy.split(/\s+/)) {
            if (!id) continue;
            const target =
                typeof root.getElementById === 'function'
                    ? root.getElementById(id)
                    : null;
            if (target?.textContent) {
                parts.push(target.textContent);
            }
        }
    }

    const container =
        input.closest('fieldset, .form-group, .field, [role="group"]') ??
        input.parentElement;
    if (container) {
        const helperNodes = container.querySelectorAll(
            'small, p, [role="note"], [class*="hint" i], [class*="help" i], [class*="requirement" i], [class*="policy" i]'
        );
        helperNodes.forEach(node => {
            if (node.textContent && parts.join(' ').length < 600) {
                parts.push(node.textContent);
            }
        });
    }

    return parts.join(' ').replace(/\s+/g, ' ').trim().slice(0, 800);
}

function detectCrossOriginIframe(doc: Document): boolean {
    try {
        const currentOrigin = window.location.origin;
        const iframes = doc.querySelectorAll('iframe');
        for (const frame of Array.from(iframes)) {
            const src = frame.getAttribute('src');
            if (!src || src.startsWith('about:') || src.startsWith('javascript:')) {
                continue;
            }
            try {
                const resolved = new URL(src, window.location.href);
                if (resolved.origin !== currentOrigin && resolved.origin !== 'null') {
                    return true;
                }
            } catch {
                // Ignore malformed iframe URLs
            }
        }
    } catch {
        return false;
    }
    return false;
}

export function analyzePasswordPolicy(params: {
    pattern?: string | null;
    hintText?: string | null;
    hostname?: string | null;
    maxLength?: number | null;
    minLength?: number | null;
    candidateUtf16Length: number;
    inShadowDom?: boolean;
    hasCrossOriginIframe?: boolean;
}): PolicyReport {
    const providerRule = matchProviderRule(params.hostname);
    const providerAscii = providerRule?.mode === 'passphrase';
    const patternAscii = isPatternAsciiRestricted(params.pattern);
    const hintAscii = !patternAscii && isHintTextAsciiRestricted(params.hintText);
    const asciiRestricted = providerAscii || patternAscii || hintAscii;
    const asciiReason: PolicyReport['asciiReason'] = providerAscii
        ? 'provider'
        : patternAscii
          ? 'pattern'
          : hintAscii
            ? 'hint'
            : null;

    const inputMaxLength =
        typeof params.maxLength === 'number' &&
        Number.isFinite(params.maxLength) &&
        params.maxLength > 0
            ? Math.floor(params.maxLength)
            : null;
    const ruleMaxLength =
        typeof providerRule?.maxLength === 'number' &&
        Number.isFinite(providerRule.maxLength) &&
        providerRule.maxLength > 0
            ? Math.floor(providerRule.maxLength)
            : null;
    const maxLength =
        inputMaxLength !== null && ruleMaxLength !== null
            ? Math.min(inputMaxLength, ruleMaxLength)
            : inputMaxLength ?? ruleMaxLength;
    const minLength =
        typeof params.minLength === 'number' &&
        Number.isFinite(params.minLength) &&
        params.minLength > 0
            ? Math.floor(params.minLength)
            : null;

    const emojiOverflow =
        maxLength !== null && params.candidateUtf16Length > maxLength;

    const recommendedMode: GenerationMode =
        asciiRestricted || (maxLength !== null && maxLength < 10)
            ? 'passphrase'
            : 'emoji';

    return {
        asciiRestricted,
        asciiReason,
        providerMatched: providerAscii,
        maxLength,
        minLength,
        emojiOverflow,
        recommendedMode,
        inShadowDom: Boolean(params.inShadowDom),
        hasCrossOriginIframe: Boolean(params.hasCrossOriginIframe)
    };
}

export function analyzePasswordInput(
    input: HTMLInputElement,
    candidateUtf16Length: number,
    hostname?: string | null
): PolicyReport {
    const rootNode = input.getRootNode();
    const inShadowDom =
        typeof ShadowRoot !== 'undefined' && rootNode instanceof ShadowRoot;
    const maxLen = input.maxLength > 0 ? input.maxLength : null;
    const minLen = input.minLength > 0 ? input.minLength : null;

    return analyzePasswordPolicy({
        pattern: input.getAttribute('pattern'),
        hintText: collectNearbyHintText(input),
        hostname,
        maxLength: maxLen,
        minLength: minLen,
        candidateUtf16Length,
        inShadowDom,
        hasCrossOriginIframe:
            typeof document !== 'undefined' ? detectCrossOriginIframe(document) : false
    });
}

export function verifyInsertedValue(
    input: HTMLInputElement,
    expectedValue: string
): boolean {
    if (input.value !== expectedValue) {
        return false;
    }
    if (input.validity) {
        if (input.validity.patternMismatch || input.validity.tooLong) {
            return false;
        }
    }
    return true;
}
