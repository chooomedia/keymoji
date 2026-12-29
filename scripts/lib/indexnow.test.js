const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { findKey, parseSitemap, KEY_FILE_RE } = require('../indexnow-submit');

test('IndexNow: genau eine Key-Datei in public/, Inhalt = Dateiname', () => {
    const key = findKey(path.join(__dirname, '..', '..', 'public'));
    assert.match(`${key}.txt`, KEY_FILE_RE);
    assert.ok(key.length >= 8 && key.length <= 128);
});

test('IndexNow: Sitemap-Parser nimmt nur keymoji.wtf-URLs, ohne Duplikate', () => {
    const xml = '<urlset><url><loc>https://keymoji.wtf/</loc></url><url><loc>https://keymoji.wtf/de/</loc></url>'
        + '<url><loc>https://keymoji.wtf/de/</loc></url><url><loc>https://example.com/x/</loc></url></urlset>';
    assert.deepEqual(parseSitemap(xml), ['https://keymoji.wtf/', 'https://keymoji.wtf/de/']);
});

test('IndexNow: Key-Datei landet im Build-Root', { skip: !fs.existsSync(path.join(__dirname, '..', '..', 'build')) }, () => {
    const key = findKey(path.join(__dirname, '..', '..', 'public'));
    const built = path.join(__dirname, '..', '..', 'build', `${key}.txt`);
    assert.ok(fs.existsSync(built), `${key}.txt fehlt in build/`);
    assert.equal(fs.readFileSync(built, 'utf8').trim(), key);
});
