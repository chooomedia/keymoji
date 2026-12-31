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
    assert.match(llms, /https:\/\/keymoji\.wtf\/entropy\//);
    assert.match(llms, /https:\/\/keymoji\.wtf\/blog\/emoji-passwords\//);

    const entropyHtml = fs.readFileSync(path.join(BUILD_DIR, 'entropy', 'index.html'), 'utf8');
    assert.match(entropyHtml, /<h1>Password Entropy &amp; Compatibility Calculator<\/h1>/);
    assert.match(entropyHtml, /"@type":\s*"WebApplication"/);
    assert.match(entropyHtml, /"@type":\s*"FAQPage"/);
    assert.match(entropyHtml, /rel="canonical" href="https:\/\/keymoji\.wtf\/entropy\/"/);
    assert.match(sitemap, /<loc>https:\/\/keymoji\.wtf\/entropy\/<\/loc>/);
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

test('Build-Output: 0 verwaiste Sitemap-URLs (alle haben eingehende statische Links) und kein build/en/', { skip: !hasBuild }, () => {
    assert.ok(!fs.existsSync(path.join(BUILD_DIR, 'en')), 'build/en/ darf nicht erzeugt werden (/en/* 301t auf /*)');

    const sitemap = fs.readFileSync(path.join(BUILD_DIR, 'sitemap.xml'), 'utf8');
    const smPaths = [...sitemap.matchAll(/<loc>https:\/\/keymoji\.wtf([^<]*)<\/loc>/g)].map(m => m[1] || '/');
    const inlinks = new Map(smPaths.map(p => [p, 0]));

    for (const file of htmlFiles()) {
        const html = fs.readFileSync(file, 'utf8');
        for (const m of html.matchAll(/<a\s[^>]*href="([^"]+)"/g)) {
            let href = m[1].replace(/^https:\/\/keymoji\.wtf/, '').split(/[?#]/)[0];
            if (!href.startsWith('/')) continue;
            if (href !== '/' && !href.endsWith('/') && !/\.\w+$/.test(href)) href += '/';
            if (inlinks.has(href)) inlinks.set(href, inlinks.get(href) + 1);
        }
    }

    const orphans = [...inlinks.entries()].filter(([, count]) => count === 0).map(([p]) => p);
    assert.deepStrictEqual(orphans, [], `Verwaiste Sitemap-URLs ohne statischen <a href>-Link:\n${orphans.join('\n')}`);
});

test('Build-Output: English-only Seiten ohne hreflang, eindeutige de/de-CH Metadaten, Längen & lokalisierte Contact-H1s', { skip: !hasBuild }, () => {
    const extractTitle = html => (html.match(/<title>(.*?)<\/title>/) || [])[1] || '';
    const extractDesc = html => (html.match(/<meta\s+name="description"\s+content="([^"]*)"/) || [])[1] || '';

    for (const rel of ['blog/index.html', 'blog/emoji-passwords/index.html', 'author/christopher-matt/index.html']) {
        const html = fs.readFileSync(path.join(BUILD_DIR, rel), 'utf8');
        assert.ok(!/rel="alternate"\s+hreflang="/.test(html), `${rel} darf keine hreflang-Alternates tragen`);
    }

    // /extension/ and /entropy/ are localized across all 13 indexed languages.
    const extHtml = fs.readFileSync(path.join(BUILD_DIR, 'extension', 'index.html'), 'utf8');
    assert.ok(/hreflang="fr" href="https:\/\/keymoji\.wtf\/fr\/extension\/"/.test(extHtml), 'extension: hreflang fr fehlt');
    const frExt = fs.readFileSync(path.join(BUILD_DIR, 'fr', 'extension', 'index.html'), 'utf8');
    assert.notStrictEqual(extractTitle(frExt), extractTitle(extHtml), 'fr/extension: Title nicht übersetzt');

    const entHtml = fs.readFileSync(path.join(BUILD_DIR, 'entropy', 'index.html'), 'utf8');
    assert.ok(/hreflang="fr" href="https:\/\/keymoji\.wtf\/fr\/entropy\/"/.test(entHtml), 'entropy: hreflang fr fehlt');
    const frEnt = fs.readFileSync(path.join(BUILD_DIR, 'fr', 'entropy', 'index.html'), 'utf8');
    assert.notStrictEqual(extractTitle(frEnt), extractTitle(entHtml), 'fr/entropy: Title nicht übersetzt');

    for (const sub of ['', 'versions', 'contact', 'privacy', 'legal', 'extension', 'entropy']) {
        const deHtml = fs.readFileSync(path.join(BUILD_DIR, 'de', sub, 'index.html'), 'utf8');
        const chHtml = fs.readFileSync(path.join(BUILD_DIR, 'de-CH', sub, 'index.html'), 'utf8');
        assert.notStrictEqual(extractTitle(deHtml), extractTitle(chHtml), `de vs de-CH doppelter Title auf /${sub}`);
        assert.notStrictEqual(extractDesc(deHtml), extractDesc(chHtml), `de vs de-CH doppelte Description auf /${sub}`);
    }

    const homeHtml = fs.readFileSync(path.join(BUILD_DIR, 'index.html'), 'utf8');
    const homeTitle = extractTitle(homeHtml).replace(/&amp;/g, '&');
    assert.ok(homeTitle.length <= 60, `Home-Title zu lang (${homeTitle.length})`);
    assert.match(homeTitle, /Emoji Password Generator/);

    const extTitle = extractTitle(fs.readFileSync(path.join(BUILD_DIR, 'extension', 'index.html'), 'utf8'));
    assert.ok(extTitle.length <= 60, `/extension/ Title zu lang (${extTitle.length})`);

    for (const rel of ['author/christopher-matt/index.html', 'fr/privacy/index.html', 'ru/privacy/index.html']) {
        const desc = extractDesc(fs.readFileSync(path.join(BUILD_DIR, rel), 'utf8'));
        assert.ok(desc.length <= 155, `${rel} Description zu lang (${desc.length})`);
    }

    for (const lang of LANGS) {
        const html = fs.readFileSync(path.join(BUILD_DIR, lang, 'contact', 'index.html'), 'utf8');
        assert.ok(!/<h1>📧 Contact Us<\/h1>/.test(html), `${lang}/contact/ trägt englischen H1`);
    }

    for (const rel of ['versions/index.html', 'contact/index.html', 'privacy/index.html', 'legal/index.html']) {
        const html = fs.readFileSync(path.join(BUILD_DIR, rel), 'utf8');
        assert.match(html, /"@type":\s*"WebPage"/, `${rel} sollte WebPage statt WebApplication tragen`);
        assert.ok(!/"@type":\s*"WebApplication"/.test(html), `${rel} darf kein WebApplication tragen`);
    }

    const htaccess = fs.readFileSync(path.join(__dirname, '..', '..', 'deploy', 'htaccess.conf'), 'utf8');
    assert.ok(!/Header set X-Robots-Tag "index, follow"/.test(htaccess), 'deploy/htaccess.conf darf kein globales X-Robots-Tag setzen');

    // Keine 301-Regel darf eine URL aus der Sitemap umleiten (Regression
    // nach PR #97: /xx/extension/ war gebaut und in der Sitemap, wurde live
    // aber per 301 auf /extension/ umgeleitet).
    const sitemap = fs.readFileSync(path.join(BUILD_DIR, 'sitemap.xml'), 'utf8');
    const smPaths = [...sitemap.matchAll(/<loc>https:\/\/keymoji\.wtf\/([^<]*)<\/loc>/g)].map(m => m[1]);
    // HTTPS-Erzwingung (RewriteCond %{HTTPS} off) betrifft nur http://, nicht die Sitemap-URLs.
    const redirects = [...htaccess.matchAll(/((?:^RewriteCond[^\n]*\n)*)^RewriteRule\s+(\S+)\s+\S+\s+\[[^\]]*R=301[^\]]*\]/gm)]
        .filter(m => !/%\{HTTPS\}/.test(m[1]))
        .map(m => new RegExp(m[2]));
    assert.ok(redirects.length > 0, 'keine 301-Regeln gefunden, Parser prüfen');
    for (const rel of smPaths) {
        const hit = redirects.find(re => re.test(rel));
        assert.ok(!hit, `/${rel} steht in der Sitemap, wird aber per 301 umgeleitet (${hit})`);
    }
});
test('sitemap pages: unique titles (20-65 chars), one unique H1, title differs from H1', { skip: !hasBuild }, () => {
    // SE Ranking 29.12.2026: duplicate/short titles, duplicate H1,
    // identical title and H1. Checked on the static shells crawlers see.
    const decode = s => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim();
    const sitemap = fs.readFileSync(path.join(BUILD_DIR, 'sitemap.xml'), 'utf8');
    const rels = [...sitemap.matchAll(/<loc>https:\/\/keymoji\.wtf\/([^<]*)<\/loc>/g)].map(m => m[1]);
    assert.ok(rels.length > 0, 'sitemap is empty');
    const titles = new Map();
    const h1s = new Map();
    for (const rel of rels) {
        const html = fs.readFileSync(path.join(BUILD_DIR, rel, 'index.html'), 'utf8');
        const title = decode((html.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '');
        const pageH1s = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map(m => decode(m[1]));
        const where = `/${rel}`;
        assert.ok([...title].length >= 20 && [...title].length <= 65, `${where}: title length ${[...title].length} (${title})`);
        assert.equal(pageH1s.length, 1, `${where}: expected one H1, got ${pageH1s.length}`);
        assert.notEqual(pageH1s[0], title, `${where}: title equals H1`);
        assert.ok(!titles.has(title), `${where}: duplicate title with ${titles.get(title)} (${title})`);
        assert.ok(!h1s.has(pageH1s[0]), `${where}: duplicate H1 with ${h1s.get(pageH1s[0])} (${pageH1s[0]})`);
        titles.set(title, where);
        h1s.set(pageH1s[0], where);
    }
});
