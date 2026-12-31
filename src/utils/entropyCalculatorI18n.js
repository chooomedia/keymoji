/* global module */
// Localisation helpers for the /entropy/ calculator data.
// Mirrors src/utils/extensionLandingI18n.js (no external imports so both
// browser bundles and Node build scripts can use it directly).

function isPlainObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function mergeEntropyCalculator(base, overlay) {
    if (overlay === undefined || overlay === null) return base;
    if (Array.isArray(base) && Array.isArray(overlay)) {
        if (base.every(isPlainObject)) {
            return base.map((item, index) => mergeEntropyCalculator(item, overlay[index]));
        }
        return overlay.slice();
    }
    if (isPlainObject(base) && isPlainObject(overlay)) {
        const result = { ...base };
        for (const key of Object.keys(overlay)) {
            result[key] = mergeEntropyCalculator(base[key], overlay[key]);
        }
        return result;
    }
    return overlay;
}

// Swiss German uses German copy with ß -> ss and a distinct H1 so
// /de-CH/entropy/ does not duplicate /de/entropy/.
const SWISS_ENTROPY_HEADING = 'Passwort-Entropie-Rechner für die Schweiz';

function toSwissGermanEntropy(overlay) {
    const swiss = JSON.parse(JSON.stringify(overlay).replace(/ß/g, 'ss'));
    if (swiss && swiss.hero && typeof swiss.hero.heading === 'string') {
        swiss.hero.heading = SWISS_ENTROPY_HEADING;
    }
    return swiss;
}

module.exports = { mergeEntropyCalculator, toSwissGermanEntropy };
