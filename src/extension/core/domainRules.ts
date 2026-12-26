import { getExtensionStorage, normalizeHostname } from './browserApi';
import {
    KEYMOJI_LEVEL_DEFAULT,
    SeparatorOption,
    clampKeymojiLevel,
    sanitizeSeparator
} from './emojiGenerator';
import {
    PASSPHRASE_WORDS_DEFAULT,
    clampPassphraseWords
} from './passphraseGenerator';

export type GenerationMode = 'emoji' | 'passphrase';
export type PolicyPreset = 'default' | 'ascii-passphrase' | 'strict-length';

/**
 * Domain-scoped "No-Store" rule.
 * STRICT PRIVACY INVARIANT: Only generation parameters are permitted here.
 * Passwords, generated values, credentials, full URLs, paths, and queries
 * are NEVER stored.
 */
export interface DomainRule {
    mode: GenerationMode;
    length: number;
    separator: SeparatorOption;
    policyPreset: PolicyPreset;
    includeDigit: boolean;
    capitalize: boolean;
    disableInFieldIcon: boolean;
    updatedAt: number;
}

export type PartialDomainRule = Partial<Omit<DomainRule, 'updatedAt'>>;

export const DOMAIN_RULES_STORAGE_KEY = 'keymoji_domain_rules_v1';
export const MAX_DOMAIN_RULES = 200;

const ALLOWED_MODES: readonly GenerationMode[] = ['emoji', 'passphrase'] as const;
const ALLOWED_PRESETS: readonly PolicyPreset[] = [
    'default',
    'ascii-passphrase',
    'strict-length'
] as const;

export function sanitizeGenerationMode(
    value: unknown,
    fallback: GenerationMode = 'emoji'
): GenerationMode {
    if (typeof value === 'string' && (ALLOWED_MODES as readonly string[]).includes(value)) {
        return value as GenerationMode;
    }
    return fallback;
}

export function sanitizePolicyPreset(
    value: unknown,
    fallback: PolicyPreset = 'default'
): PolicyPreset {
    if (
        typeof value === 'string' &&
        (ALLOWED_PRESETS as readonly string[]).includes(value)
    ) {
        return value as PolicyPreset;
    }
    return fallback;
}

/**
 * Strictly allowlists known DomainRule keys and drops any unrecognized fields
 * (defense-in-depth guarantee that no secret or URL can ever persist).
 */
export function sanitizeDomainRule(
    raw: Record<string, unknown> | PartialDomainRule | null | undefined,
    now: number = Date.now()
): DomainRule {
    const input = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    const policyPreset = sanitizePolicyPreset(input.policyPreset, 'default');
    const mode =
        policyPreset === 'ascii-passphrase'
            ? 'passphrase'
            : sanitizeGenerationMode(input.mode, 'emoji');
    const rawLength = typeof input.length === 'number' ? input.length : Number(input.length);
    const length =
        mode === 'passphrase'
            ? clampPassphraseWords(
                  Number.isFinite(rawLength) ? rawLength : PASSPHRASE_WORDS_DEFAULT
              )
            : clampKeymojiLevel(
                  Number.isFinite(rawLength) ? rawLength : KEYMOJI_LEVEL_DEFAULT
              );
    const defaultSeparator: SeparatorOption = mode === 'passphrase' ? '-' : '';
    const separator = sanitizeSeparator(input.separator, defaultSeparator);
    const rawUpdatedAt =
        typeof input.updatedAt === 'number' && Number.isFinite(input.updatedAt)
            ? input.updatedAt
            : now;

    return {
        mode,
        length,
        separator,
        policyPreset,
        includeDigit:
            typeof input.includeDigit === 'boolean' ? input.includeDigit : true,
        capitalize:
            typeof input.capitalize === 'boolean' ? input.capitalize : true,
        disableInFieldIcon: Boolean(input.disableInFieldIcon),
        updatedAt: rawUpdatedAt
    };
}

export function sanitizeDomainRulesMap(
    rawMap: unknown,
    maxEntries: number = MAX_DOMAIN_RULES
): Record<string, DomainRule> {
    if (!rawMap || typeof rawMap !== 'object' || Array.isArray(rawMap)) {
        return {};
    }

    const entries: Array<[string, DomainRule]> = [];
    for (const [rawHost, rawRule] of Object.entries(rawMap as Record<string, unknown>)) {
        const host = normalizeHostname(rawHost);
        if (!host || !rawRule || typeof rawRule !== 'object') {
            continue;
        }
        entries.push([host, sanitizeDomainRule(rawRule as Record<string, unknown>)]);
    }

    // LRU cap: keep most recently updated domains up to maxEntries
    entries.sort((a, b) => b[1].updatedAt - a[1].updatedAt);
    const capped = entries.slice(0, Math.max(1, maxEntries));
    const clean: Record<string, DomainRule> = {};
    for (const [host, rule] of capped) {
        clean[host] = rule;
    }
    return clean;
}

async function readAllDomainRules(): Promise<Record<string, DomainRule>> {
    const storage = getExtensionStorage();
    if (storage) {
        const result = await storage.get([DOMAIN_RULES_STORAGE_KEY]);
        return sanitizeDomainRulesMap(result[DOMAIN_RULES_STORAGE_KEY]);
    }

    try {
        const raw = localStorage.getItem(DOMAIN_RULES_STORAGE_KEY);
        return raw ? sanitizeDomainRulesMap(JSON.parse(raw)) : {};
    } catch {
        return {};
    }
}

async function writeAllDomainRules(
    rules: Record<string, DomainRule>
): Promise<Record<string, DomainRule>> {
    const clean = sanitizeDomainRulesMap(rules);
    const storage = getExtensionStorage();
    if (storage) {
        await storage.set({ [DOMAIN_RULES_STORAGE_KEY]: clean });
        return clean;
    }

    try {
        localStorage.setItem(DOMAIN_RULES_STORAGE_KEY, JSON.stringify(clean));
    } catch {
        // Ignore storage quota errors in restricted fallback environments
    }
    return clean;
}

export async function getDomainRule(
    rawHostname: string | null | undefined
): Promise<DomainRule | null> {
    const host = normalizeHostname(rawHostname);
    if (!host) {
        return null;
    }
    const all = await readAllDomainRules();
    return all[host] ?? null;
}

export async function saveDomainRule(
    rawHostname: string | null | undefined,
    rule: PartialDomainRule
): Promise<DomainRule | null> {
    const host = normalizeHostname(rawHostname);
    if (!host) {
        return null;
    }
    const all = await readAllDomainRules();
    const existing = all[host];
    const merged = sanitizeDomainRule(
        {
            ...(existing ?? {}),
            ...rule,
            updatedAt: Date.now()
        },
        Date.now()
    );
    all[host] = merged;
    await writeAllDomainRules(all);
    return merged;
}

export async function deleteDomainRule(
    rawHostname: string | null | undefined
): Promise<boolean> {
    const host = normalizeHostname(rawHostname);
    if (!host) {
        return false;
    }
    const all = await readAllDomainRules();
    if (!(host in all)) {
        return false;
    }
    delete all[host];
    await writeAllDomainRules(all);
    return true;
}

export async function clearAllDomainRules(): Promise<void> {
    const storage = getExtensionStorage();
    if (storage) {
        await storage.remove([DOMAIN_RULES_STORAGE_KEY]);
        return;
    }
    try {
        localStorage.removeItem(DOMAIN_RULES_STORAGE_KEY);
    } catch {
        // Ignore
    }
}

export async function getDomainRuleCount(): Promise<number> {
    const all = await readAllDomainRules();
    return Object.keys(all).length;
}
