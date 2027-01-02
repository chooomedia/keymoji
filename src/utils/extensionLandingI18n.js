// Localisation helpers for the /extension/ landing data.
//
// src/data/extensionLanding.json is the English source and holds the
// structure (version, package names, logos, visuals, permission names).
// src/data/i18n/extension/<lang>.json holds only the translated strings, in
// the same shape. This module has no imports, so both the browser bundle and
// the Node build scripts (scripts/lib/extension-landing-i18n.js) can use it.

// Keys that are structure, not copy: never translated, never in an overlay.
const NON_TEXT_KEYS = new Set([
    'version',
    'canonicalPath',
    'downloadPath',
    'id',
    'package',
    'storeUrl',
    'logos',
    'visual',
    'image',
    'src'
]);

// Permission names (storage, clipboardWrite, ...) are API identifiers; logo
// names are brand names.
function isNonTextPath(pathParts) {
    if (pathParts.some(part => NON_TEXT_KEYS.has(part))) return true;
    const last = pathParts[pathParts.length - 1];
    return pathParts[0] === 'permissions' && last === 'name';
}

function isPlainObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}

// Deep merge: objects by key, arrays of objects by index, everything else
// (strings, arrays of strings) replaced by the overlay value.
function mergeExtensionLanding(base, overlay) {
    if (overlay === undefined || overlay === null) return base;
    if (Array.isArray(base) && Array.isArray(overlay)) {
        if (base.every(isPlainObject)) {
            return base.map((item, index) => mergeExtensionLanding(item, overlay[index]));
        }
        return overlay.slice();
    }
    if (isPlainObject(base) && isPlainObject(overlay)) {
        const result = { ...base };
        for (const key of Object.keys(overlay)) {
            result[key] = mergeExtensionLanding(base[key], overlay[key]);
        }
        return result;
    }
    return overlay;
}

// Leaf paths of all translatable strings (used by the completeness test).
function textPaths(value, pathParts = []) {
    if (Array.isArray(value)) {
        if (value.every(isPlainObject)) {
            return value.flatMap((item, index) => textPaths(item, pathParts.concat(String(index))));
        }
        return isNonTextPath(pathParts) ? [] : [pathParts.join('.')];
    }
    if (isPlainObject(value)) {
        return Object.keys(value).flatMap(key => textPaths(value[key], pathParts.concat(key)));
    }
    if (typeof value === 'string' && !isNonTextPath(pathParts)) {
        return [pathParts.join('.')];
    }
    return [];
}

// Swiss German uses the German text with ß -> ss (same rule as the homepage).
// The H1 gets its own wording so /de-CH/extension/ does not duplicate the
// /de/extension/ heading (SE Ranking 29.12.2026: Duplicate H1).
const SWISS_HERO_HEADING = 'Keymoji Browser-Extension für die Schweiz';

function toSwissGerman(overlay) {
    const swiss = JSON.parse(JSON.stringify(overlay).replace(/ß/g, 'ss'));
    if (swiss && swiss.hero && typeof swiss.hero.heading === 'string') {
        swiss.hero.heading = SWISS_HERO_HEADING;
    }
    return swiss;
}

module.exports = { NON_TEXT_KEYS, mergeExtensionLanding, textPaths, toSwissGerman };
