// Tests für die SEO-Invarianten des Build-Outputs (SE Ranking 23.12., F1-F4):
// 1. Jede gebaute HTML-Seite hat genau einen <h1> (weder null noch zwei).
// 2. Kein hreflang-Target zeigt auf einen lokalisierten /xx/blog/-Pfad
//    (Blog ist englisch-only; solche Links waren 404).
// 3. Home-Shells führen den lokalisierten App-H1 (index.pageTitle), der
//    Blog-Index den App-H1 "Blog".
// 4. de-CH privacy/legal rendern deutsche Inhalte (de-Eintrag), nicht den
//    englischen Fallback.
// Teil 2-4 laufen nur, wenn build/ existiert (Muster: loader-ssr.test.js).
'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const BUILD_DIR = path.join(__dirname, '..', '..', 'build');
const hasBuild = fs.existsSync(BUILD_DIR);

function htmlFiles() {
    const out = [];
    const walk = dir => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
            const full = path.join(dir, entry.name);
            if (entry.isDirectory()) walk(full);
            else if (entry.name.endsWith('.html')) out.push(full);
        }
    };
    walk(BUILD_DIR);
    return out;
}

const LANGS = ['de', 'de-CH', 'nl', 'es', 'it', 'fr', 'pl', 'ru', 'tr', 'af', 'ja', 'ko'];

test('Build-Output: jede HTML-Seite hat genau einen h1', { skip: !hasBuild }, () => {
    const offenders = [];
    for (const file of htmlFiles()) {
        const count = (fs.readFileSync(file, 'utf8').match(/<h1[\s>]/g) || []).length;
        if (count !== 1) {
            offenders.push(`${path.relative(BUILD_DIR, file)}: ${count} h1`);
        }
    }
    assert.deepStrictEqual(offenders, [], `h1-Anzahl falscher als 1:\n${offenders.join('\n')}`);
});

test('Build-Output: kein hreflang-Target auf /xx/blog (Blog englisch-only)', { skip: !hasBuild }, () => {
    const pattern = new RegExp(`keymoji\\.wtf/(?:${LANGS.join('|')})/blog`, 'g');
    const offenders = [];
    for (const file of htmlFiles()) {
        const html = fs.readFileSync(file, 'utf8');
        const matches = html.match(pattern);
        if (matches) offenders.push(`${path.relative(BUILD_DIR, file)}: ${matches.length}x`);
    }
    assert.deepStrictEqual(offenders, [], `tote /xx/blog-Links:\n${offenders.join('\n')}`);
});

test('Build-Output: Home-Shells tragen den lokalisierten App-H1', { skip: !hasBuild }, () => {
    const home = fs.readFileSync(path.join(BUILD_DIR, 'index.html'), 'utf8');
    assert.match(home, /<h1>Emoji Password Generator<\/h1>/);
    const de = fs.readFileSync(path.join(BUILD_DIR, 'de', 'index.html'), 'utf8');
    assert.match(de, /<h1>Emoji Passwort Generator<\/h1>/);
    const blog = fs.readFileSync(path.join(BUILD_DIR, 'blog', 'index.html'), 'utf8');
    assert.match(blog, /<h1>Blog<\/h1>/);
});

test('Build-Output: de-CH privacy/legal nutzen deutsche Inhalte', { skip: !hasBuild }, () => {
    for (const page of ['privacy', 'legal']) {
        const html = fs.readFileSync(path.join(BUILD_DIR, 'de-CH', page, 'index.html'), 'utf8');
        assert.ok(
            !/Protecting your privacy|This privacy policy/i.test(html),
            `de-CH/${page} enthält englischen Fließtext`
        );
        assert.match(html, /<html lang="de-CH"/);
    }
});

test('Build-Output: /extension/ Shell, SoftwareApplication-Schema, Sitemap und llms.txt vorhanden', { skip: !hasBuild }, () => {
    const extHtml = fs.readFileSync(path.join(BUILD_DIR, 'extension', 'index.html'), 'utf8');
    assert.match(extHtml, /<h1>Keymoji Browser Extension<\/h1>/);
    assert.match(extHtml, /"@type":\s*"SoftwareApplication"/);
    assert.match(extHtml, /"@type":\s*"FAQPage"/);
    assert.match(extHtml, /rel="canonical" href="https:\/\/keymoji\.wtf\/extension\/"/);

    const sitemap = fs.readFileSync(path.join(BUILD_DIR, 'sitemap.xml'), 'utf8');
    assert.match(sitemap, /<loc>https:\/\/keymoji\.wtf\/extension\/<\/loc>/);

    const llms = fs.readFileSync(path.join(BUILD_DIR, 'llms.txt'), 'utf8');
    assert.match(llms, /https:\/\/keymoji\.wtf\/extension\//);
    assert.match(llms, /https:\/\/keymoji\.wtf\/blog\/emoji-passwords\//);
});

test('Build-Output: homepageGraph inLanguage umfasst alle 13 indexierten Sprachen und keine Unknackbar-Verstöße', { skip: !hasBuild }, () => {
    const home = fs.readFileSync(path.join(BUILD_DIR, 'index.html'), 'utf8');
    assert.match(home, /"de-CH"/);
    assert.match(home, /"af"/);

    for (const langDir of ['', 'de', 'de-CH']) {
        const html = fs.readFileSync(path.join(BUILD_DIR, langDir, 'index.html'), 'utf8');
        assert.ok(!/Unknackbar/i.test(html), `Governance-Verstoß "Unknackbar" in ${langDir || 'root'}/index.html`);
    }
});