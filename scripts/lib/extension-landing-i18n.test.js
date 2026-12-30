// Every app language has a complete /extension/ translation: the same set of
// text paths as the English source, and no structural keys.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const seoMeta = require('../../src/data/seoMeta.json');
const base = require('../../src/data/extensionLanding.json');
const { textPaths } = require('../../src/utils/extensionLandingI18n');
const { LOCALE_DIR, loadExtensionLanding } = require('./extension-landing-i18n');

const expected = textPaths(base).sort();
const DERIVED = new Set(['en', 'de-CH']);

for (const lang of seoMeta.languages.filter(l => !DERIVED.has(l))) {
    test(`/extension/ overlay ${lang} matches the English text paths`, () => {
        const file = path.join(LOCALE_DIR, `${lang}.json`);
        assert.ok(fs.existsSync(file), `missing ${file}`);
        const overlay = JSON.parse(fs.readFileSync(file, 'utf8'));
        assert.deepEqual(textPaths(overlay).sort(), expected);
    });
}

test('merged data keeps structure (packages, logos, visuals)', () => {
    const fr = loadExtensionLanding('fr');
    assert.equal(fr.version, base.version);
    assert.deepEqual(
        fr.browsers.map(b => b.package),
        base.browsers.map(b => b.package)
    );
    assert.deepEqual(fr.features.map(f => f.visual), base.features.map(f => f.visual));
    assert.deepEqual(fr.permissions.map(p => p.name), base.permissions.map(p => p.name));
    assert.notEqual(fr.hero.heading, base.hero.heading);
});

test('every language has /extension/ SEO meta within 60/155 characters', () => {
    for (const lang of seoMeta.languages) {
        const meta = seoMeta.pages.extension[lang];
        assert.ok(meta, `${lang}: seoMeta.pages.extension fehlt`);
        assert.ok(meta.title.length <= 60, `${lang}: title ${meta.title.length}`);
        assert.ok(meta.description.length <= 155, `${lang}: description ${meta.description.length}`);
    }
});

test('de-CH is derived from de without ß', () => {
    const deCH = loadExtensionLanding('de-CH');
    assert.ok(!JSON.stringify(deCH).includes('ß'));
    assert.equal(deCH.hero.downloadButton, loadExtensionLanding('de').hero.downloadButton);
});
