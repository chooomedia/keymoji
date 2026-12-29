// Node loader for the localized /extension/ data (build scripts and tests).
// The browser loads the same overlays via dynamic import in
// src/routes/ExtensionPage.svelte; both merge with the shared helper.
const fs = require('fs');
const path = require('path');
const {
    mergeExtensionLanding,
    toSwissGerman
} = require('../../src/utils/extensionLandingI18n');
const base = require('../../src/data/extensionLanding.json');

const LOCALE_DIR = path.resolve(__dirname, '../../src/data/i18n/extension');

function readOverlay(lang) {
    const file = path.join(LOCALE_DIR, `${lang}.json`);
    if (!fs.existsSync(file)) return null;
    return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function loadExtensionOverlay(lang) {
    if (!lang || lang === 'en') return null;
    if (lang === 'de-CH') {
        const de = readOverlay('de');
        return de ? toSwissGerman(de) : null;
    }
    return readOverlay(lang);
}

function loadExtensionLanding(lang) {
    return mergeExtensionLanding(base, loadExtensionOverlay(lang));
}

module.exports = { LOCALE_DIR, loadExtensionLanding, loadExtensionOverlay };
