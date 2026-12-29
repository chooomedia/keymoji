// Every app language gets its own homepage-section text file, so no language
// silently falls back to English. de-CH is derived from de in
// src/data/homeSections.ts; TypeScript (HomeSectionsText) enforces that each
// file is complete.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const seoMeta = require('../../src/data/seoMeta.json');

const HOME_DIR = path.resolve(__dirname, '../../src/data/i18n/home');
const SECTIONS = path.resolve(__dirname, '../../src/data/homeSections.ts');
const DERIVED = new Set(['de-CH']);

test('every app language has a homepage-section text file', () => {
    const files = new Set(
        fs.readdirSync(HOME_DIR).filter(f => f.endsWith('.ts')).map(f => f.replace(/\.ts$/, ''))
    );
    for (const lang of seoMeta.languages) {
        if (DERIVED.has(lang)) continue;
        assert.ok(files.has(lang), `missing src/data/i18n/home/${lang}.ts`);
    }
});

test('homeSections.ts registers every text file', () => {
    const source = fs.readFileSync(SECTIONS, 'utf8');
    for (const lang of seoMeta.languages) {
        const key = lang.includes('-') ? `'${lang}'` : lang;
        assert.match(source, new RegExp(`\\n\\s+${key}[,:\\n]`), `${lang} not in TEXT map`);
    }
});
