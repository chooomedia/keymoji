/**
 * Metadata Cleaner Utility
 * 
 * Best Practice: Single Source of Truth
 * - Fields with their own columns in Google Sheets should NOT be in metadata
 * - This prevents duplication, inconsistencies, and data loss
 * 
 * Google Sheets Columns:
 * - userId (UserID)
 * - email (Email)
 * - tier (Tier)
 * - createdAt (CreatedAt)
 * - lastLogin (LastLogin)
 * - profile (Profile) - JSON column
 * - dailyUsage (DailyUsage) - JSON column (NEW!)
 * - metadata (Metadata) - JSON column
 * - status (Status)
 * 
 * What SHOULD be in metadata:
 * - settings (UserSettings)
 * - updatedAt, updatedVia, lastActivity, lastSettingsSave (tracking fields)
 * - Other app-specific metadata
 * NOTE: usageHistory wurde entfernt — Chart-Daten werden lokal in DAILY_USAGE_HISTORY geführt
 * 
 * What should NOT be in metadata (have own columns):
 * - createdAt, dailyUsage, profile, tier, email, userId, lastLogin, status
 *
 * TypeScript Migration: v0.7.7
 */

/**
 * List of fields that have their own columns in Google Sheets
 * These should NEVER be in metadata to avoid duplication
 */
const COLUMN_FIELDS: readonly string[] = [
    'userId',
    'email',
    'tier',
    'createdAt',
    'lastLogin',
    'profile',
    'dailyUsage',
    'status',
    // usageHistory wurde aus metadata entfernt — wird lokal in DAILY_USAGE_HISTORY geführt
    'usageHistory',
    // Also check for capitalized versions (from Google Sheets)
    'UserID',
    'Email',
    'Tier',
    'CreatedAt',
    'LastLogin',
    'Profile',
    'DailyUsage',
    'Status'
] as const;

/**
 * Options for cleaning metadata
 */
export interface CleanMetadataOptions {
    strict?: boolean;
    additionalFields?: string[];
}

/**
 * Context information for logging
 */
export interface CleanMetadataContext {
    source?: string;
    [key: string]: unknown;
}

/**
 * Clean metadata object by removing fields that have their own columns
 * 
 * @param metadata - The metadata object to clean
 * @param options - Options for cleaning
 * @returns Cleaned metadata object
 */
export function cleanMetadataForUpdate(
    metadata: Record<string, unknown> | null | undefined,
    options: CleanMetadataOptions = {}
): Record<string, unknown> {
    if (!metadata || typeof metadata !== 'object') {
        return {};
    }

    const { strict = true, additionalFields = [] } = options;
    const fieldsToRemove = [...COLUMN_FIELDS, ...additionalFields];

    // Create a copy to avoid mutating the original
    const cleaned = { ...metadata };

    // Remove top-level duplicates
    fieldsToRemove.forEach(field => {
        if (field in cleaned) {
            delete cleaned[field];
        }
    });

    // Also check nested objects if strict mode is enabled
    if (strict) {
        Object.keys(cleaned).forEach(key => {
            if (isPlainObject(cleaned[key])) {
                // Copy nested objects so the caller's metadata is never mutated
                const nested = { ...cleaned[key] } as Record<string, unknown>;
                fieldsToRemove.forEach(field => {
                    if (field in nested) {
                        delete nested[field];
                    }
                });
                cleaned[key] = nested;
            }
        });
    }

    return cleaned;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNumericKey(key: string): boolean {
    return /^\d+$/.test(key);
}

/**
 * Parse a JSON metadata string. A string that was encoded twice is parsed a
 * second time. Only a plain object is accepted as the final result.
 */
function parseMetadataJsonString(
    value: string
): Record<string, unknown> | null {
    let current: unknown = value;

    for (let attempt = 0; attempt < 2; attempt += 1) {
        if (typeof current !== 'string') {
            return null;
        }

        let parsed: unknown;
        try {
            parsed = JSON.parse(current);
        } catch {
            return null;
        }

        if (isPlainObject(parsed)) {
            return parsed;
        }

        current = parsed;
    }

    return null;
}

/**
 * Repair an object that was created by spreading a JSON string:
 * { "0": "{", "1": "\"", ... }. The character values are joined in index
 * order, parsed, and any remaining non-numeric keys are merged over the result.
 */
function repairCharacterKeyObject(
    value: Record<string, unknown>
): Record<string, unknown> | null {
    const keys = Object.keys(value);
    const numericKeys = keys.filter(isNumericKey);

    if (numericKeys.length === 0) {
        return null;
    }

    const indexes = numericKeys.map(Number).sort((a, b) => a - b);
    for (let index = 0; index < indexes.length; index += 1) {
        if (indexes[index] !== index) {
            return null;
        }
    }

    let joined = '';
    for (const index of indexes) {
        const part = value[String(index)];
        if (typeof part !== 'string') {
            return null;
        }
        joined += part;
    }

    const parsed = parseMetadataJsonString(joined);
    if (!parsed) {
        return null;
    }

    const rest: Record<string, unknown> = {};
    for (const key of keys) {
        if (!isNumericKey(key)) {
            rest[key] = value[key];
        }
    }

    return { ...parsed, ...rest };
}

/**
 * Normalize metadata coming from the API or localStorage before any spread.
 *
 * Accepts a plain object, a JSON string (also double encoded) and an object
 * with numeric character keys. Unparseable input returns an empty object and
 * logs a warning, so callers always work with an object.
 */
export function normalizeMetadata(
    metadata: unknown,
    context: CleanMetadataContext = {}
): Record<string, unknown> {
    if (metadata === null || metadata === undefined) {
        return {};
    }

    if (typeof metadata === 'string') {
        const parsed = parseMetadataJsonString(metadata);
        if (parsed) {
            return parsed;
        }

        console.warn(
            `⚠️ [METADATA] Could not parse metadata from ${context.source || 'unknown source'}, using an empty object`
        );
        return {};
    }

    if (isPlainObject(metadata)) {
        return repairCharacterKeyObject(metadata) || metadata;
    }

    console.warn(
        `⚠️ [METADATA] Unsupported metadata type from ${context.source || 'unknown source'}, using an empty object`
    );
    return {};
}

/**
 * Remove provider API keys from nested settings before a sync request.
 * Keys belong to localStorage only and must never reach n8n or Sheets.
 */
function stripSecretsFromMetadata(metadata: Record<string, unknown>): void {
    if (!isPlainObject(metadata.settings)) {
        return;
    }

    const settings = { ...metadata.settings };

    if (isPlainObject(settings.storyMode)) {
        const storyMode = { ...settings.storyMode };

        delete storyMode.apiKeys;
        delete storyMode.apiKey;

        settings.storyMode = storyMode;
    }

    metadata.settings = settings;
}

/**
 * Clean metadata before sending to API
 * This is the main function to use before any UPDATE/CREATE request
 * 
 * @param metadata - The metadata object to clean
 * @param context - Context information (for logging)
 * @returns Cleaned metadata object
 */
export function prepareMetadataForAPI(
    metadata: unknown,
    context: CleanMetadataContext = {}
): Record<string, unknown> {
    const normalized = normalizeMetadata(metadata, context);
    const cleaned = cleanMetadataForUpdate(normalized, { strict: true });

    stripSecretsFromMetadata(cleaned);

    // Log what was removed (only in development)
    if (typeof window !== 'undefined' && window.location?.hostname === 'localhost') {
        const removed = Object.keys(normalized).filter(key =>
            COLUMN_FIELDS.includes(key) || COLUMN_FIELDS.includes(key.charAt(0).toUpperCase() + key.slice(1))
        );
        if (removed.length > 0) {
            console.log(`🧹 [METADATA CLEANER] Removed ${removed.length} duplicate field(s) from metadata:`, removed);
            if (context.source) {
                console.log(`   Source: ${context.source}`);
            }
        }
    }

    return cleaned;
}

/**
 * Validate that metadata doesn't contain duplicate fields
 * Throws error in development, warns in production
 * 
 * @param metadata - The metadata object to validate
 * @param source - Source of the metadata (for error messages)
 */
export function validateMetadataNoDuplicates(
    metadata: Record<string, unknown> | null | undefined,
    source: string = 'unknown'
): void {
    if (!metadata || typeof metadata !== 'object') {
        return;
    }

    const duplicates = Object.keys(metadata).filter(key => 
        COLUMN_FIELDS.includes(key) || COLUMN_FIELDS.includes(key.charAt(0).toUpperCase() + key.slice(1))
    );

    if (duplicates.length > 0) {
        const message = `⚠️ [METADATA VALIDATION] Found ${duplicates.length} duplicate field(s) in metadata from ${source}: ${duplicates.join(', ')}`;
        
        if (typeof window !== 'undefined' && window.location?.hostname === 'localhost') {
            console.error(message);
            console.error('   This should be cleaned before sending to API!');
        } else {
            console.warn(message);
        }
    }
}

