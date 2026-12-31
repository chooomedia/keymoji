// Node loader for localized /entropy/ data (build scripts and tests).
const fs = require('fs');
const path = require('path');
const {
    mergeEntropyCalculator,
    toSwissGermanEntropy
} = require('../../src/utils/entropyCalculatorI18n');
const base = require('../../src/data/entropyCalculator.json');

const LOCALE_DIR = path.resolve(__dirname, '../../src/data/i18n/entropy');

function readOverlay(lang) {
    const file = path.join(LOCALE_DIR, `${lang}.json`);
    if (!fs.existsSync(file)) return null;
    return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function loadEntropyOverlay(lang) {
    if (!lang || lang === 'en') return null;
    if (lang === 'de-CH') {
        const de = readOverlay('de');
        return de ? toSwissGermanEntropy(de) : null;
    }
    return readOverlay(lang);
}

function loadEntropyCalculator(lang) {
    return mergeEntropyCalculator(base, loadEntropyOverlay(lang));
}

module.exports = { LOCALE_DIR, loadEntropyCalculator, loadEntropyOverlay };
