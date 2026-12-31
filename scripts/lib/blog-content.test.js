// Unit-Tests für den Content-Vertrag (n8n-Pipeline <-> Markdown-Blog).
// Lauf: node --test scripts/lib/blog-content.test.js (CI: tests.yml Job unit-tests).
// Fixtures liegen unter tests/fixtures/content/ und werden vom echten Build
// nicht gelesen (der liest nur content/posts/).

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');

const {
    loadPosts,
    loadBuildablePosts,
    validatePost,
    isPublished,
    normalizeSources,
    normalizeImage,
    renderMarkdown,
    shortenUrlLabel,
    parseSourceEntry
} = require('./blog-content');

const CONTRACT_DIR = path.join(__dirname, '..', '..', 'tests', 'fixtures', 'content', 'contract');
const DUPLICATES_DIR = path.join(__dirname, '..', '..', 'tests', 'fixtures', 'content', 'duplicates');

test('normalizeSources: Objekt wird zu "Titel - URL (Publisher, accessed DATE)"', () => {
    const out = normalizeSources([
        { title: 'NIST SP 800-63B', url: 'https://pages.nist.gov/800-63-4/sp800-63b.html', publisher: 'NIST', accessed: '2026-12-01' }
    ]);
    assert.deepEqual(out, ['NIST SP 800-63B - https://pages.nist.gov/800-63-4/sp800-63b.html (NIST), accessed 2026-12-01']);
});

test('normalizeSources: Strings bleiben unverändert, Mischmodel erlaubt', () => {
    const out = normalizeSources(['NIST SP 800-63B - https://pages.nist.gov/', { title: 'BSI', url: 'https://www.bsi.bund.de/' }]);
    assert.equal(out.length, 2);
    assert.equal(out[0], 'NIST SP 800-63B - https://pages.nist.gov/');
    assert.equal(out[1], 'BSI - https://www.bsi.bund.de/');
});

test('normalizeSources: leere Einträge fallen raus', () => {
    assert.deepEqual(normalizeSources(['', { title: '', url: '' }, null]), []);
});

test('normalizeImage: flacher String + image_alt', () => {
    assert.deepEqual(
        normalizeImage('images/demo/hero.webp', 'Ein Hero'),
        { src: 'images/demo/hero.webp', alt: 'Ein Hero', width: 0, height: 0 }
    );
});

test('normalizeImage: Objekt bleibt wie bisher', () => {
    assert.deepEqual(
        normalizeImage({ src: 'images/demo/hero.webp', alt: 'Hero', width: 1920, height: 1080 }),
        { src: 'images/demo/hero.webp', alt: 'Hero', width: 1920, height: 1080 }
    );
});

test('normalizeImage: leerer String und sonstiges wird zu {}', () => {
    assert.deepEqual(normalizeImage(''), { src: '', alt: '', width: 0, height: 0 });
    assert.deepEqual(normalizeImage(null), { src: '', alt: '', width: 0, height: 0 });
    assert.deepEqual(normalizeImage(42), { src: '', alt: '', width: 0, height: 0 });
});

test('loadPosts: Objekt-sources werden als Strings geliefert (kein [object Object])', () => {
    const posts = loadPosts({ postsDir: CONTRACT_DIR });
    const published = posts.find((p) => p.slug === 'valid-published');
    assert.ok(published, 'valid-published Fixture fehlt');
    assert.equal(published.sources.length, 1);
    assert.equal(typeof published.sources[0], 'string');
    assert.ok(!published.sources[0].includes('[object Object]'));
    assert.ok(published.sources[0].startsWith('NIST SP 800-63B - https://'));
    assert.deepEqual(published.tags, ['passkeys', 'privacy']);
});

test('loadPosts: image "" und flaches image-alt werden normalisiert', () => {
    const posts = loadPosts({ postsDir: CONTRACT_DIR });
    const draft = posts.find((p) => p.slug === 'draft-post');
    assert.ok(draft, 'draft-post Fixture fehlt');
    assert.deepEqual(draft.image, { src: '', alt: '', width: 0, height: 0 });
});

test('status-Gate: nur wörtliches "published" wird gebaut', () => {
    const posts = loadPosts({ postsDir: CONTRACT_DIR });
    const draft = posts.find((p) => p.slug === 'draft-post');
    assert.equal(isPublished(draft), false);
    // Streng wörtlich: Normalisierung (trim+lowercase) passiert beim Laden.
    assert.equal(isPublished({ status: 'published' }), true);
    assert.equal(isPublished({ status: 'Published' }), false);
    assert.equal(isPublished({ status: '' }), false);
});

test('loadBuildablePosts: Drafts kommen nicht in den Build-Output', () => {
    const posts = loadBuildablePosts({ postsDir: CONTRACT_DIR });
    assert.equal(posts.length, 1);
    assert.equal(posts[0].slug, 'valid-published');
});

test('doppelte Slugs brechen den Build ab', () => {
    assert.throws(() => loadBuildablePosts({ postsDir: DUPLICATES_DIR }), /Duplicate blog slugs/);
});

test('description: 155 Zeichen passen, 156 scheitern mit klarer Meldung', () => {
    const base = loadPosts({ postsDir: CONTRACT_DIR }).find((p) => p.slug === 'valid-published');
    const ok = validatePost({ ...base, description: 'a'.repeat(155) });
    assert.deepEqual(ok, []);
    const tooLong = validatePost({ ...base, description: 'a'.repeat(156) });
    assert.ok(tooLong.some((m) => m.includes('max 155')), tooLong.join('\n'));
});

test('renderMarkdown: lange rohe URLs werden gekürzt und als extern markiert', () => {
    const url = 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html';
    const { html } = renderMarkdown(`**Sources:** OWASP - ${url}\n\nInternal [guide](/blog/emoji-passwords/).`);
    assert.ok(html.includes(`href="${url}"`), 'vollständiges href bleibt erhalten');
    assert.ok(html.includes('target="_blank"'), 'target=_blank auf externem Link');
    assert.ok(html.includes('rel="noopener noreferrer"'), 'rel=noopener noreferrer');
    assert.ok(html.includes('class="km-external-link"'), 'km-external-link Klasse');
    assert.ok(html.includes(`${shortenUrlLabel(url, 38)}</a>`), 'angezeigter URL-Text gekürzt');
    assert.ok(!html.includes('href="/blog/emoji-passwords/" target="_blank"'), 'interne Links bleiben im selben Tab');
});

test('renderMarkdown: TL;DR, Callouts und FAQ-Akkordeons werden strukturiert gerendert', () => {
    const md = [
        '## TL;DR',
        '',
        'Short core answer.',
        '',
        '## Details',
        '',
        '> **Warning:** Watch out for 72-byte limits.',
        '',
        '## Frequently asked questions',
        '',
        '### First question?',
        '',
        'First answer.'
    ].join('\n');
    const { html } = renderMarkdown(md);
    assert.ok(html.includes('<aside id="tldr" class="km-tldr"'), 'TL;DR aside fehlt');
    assert.ok(html.includes('<aside class="km-callout km-callout-warning"'), 'Warning callout fehlt');
    assert.ok(html.includes('<details class="km-faq-item"><summary><h3>First question?</h3></summary>'), 'FAQ details fehlt');
});

test('parseSourceEntry: trennt Titel, URL und gekürzte Anzeige sauber', () => {
    const parsed = parseSourceEntry('OWASP Authentication Cheat Sheet - https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html');
    assert.equal(parsed.label, 'OWASP Authentication Cheat Sheet');
    assert.equal(parsed.url, 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html');
    assert.ok(parsed.displayUrl.endsWith('...'));
});

test('renderMarkdown: Tabellen werden in scrollbaren .km-table-wrap verpackt', () => {
    const md = '| Provider | Support |\n| --- | --- |\n| Gmail | Yes |';
    const { html } = renderMarkdown(md);
    assert.ok(html.includes('<div class="km-table-wrap" tabindex="0" role="region" aria-label="Scrollable comparison table"><table>'), 'km-table-wrap fehlt');
});