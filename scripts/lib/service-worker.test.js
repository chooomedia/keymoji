// Service worker contract (docs/SERVICE-WORKER.md): only the initial hashed
// app-shell JS/CSS is precached, never HTML or lazy chunks, the old
// hand-written worker is gone, and the server never caches the worker file.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const BUILD = path.join(ROOT, 'build');
const SW = path.join(BUILD, 'service-worker.js');
const hasBuild = fs.existsSync(SW);

function precachedUrls() {
    const source = fs.readFileSync(SW, 'utf8');
    // Minified: {'revision':null,'url':'/static/js/app.1234abcd.js'}
    return [...source.matchAll(/['"]url['"]\s*:\s*['"]\/?([^'"]+)['"]/g)].map(match => match[1]);
}

test('SW: kein handgeschriebener Worker mehr in public/', () => {
    assert.ok(!fs.existsSync(path.join(ROOT, 'public', 'service-worker.js')));
});

test('SW: htaccess liefert service-worker.js ohne Cache aus', () => {
    const htaccess = fs.readFileSync(path.join(ROOT, 'deploy', 'htaccess.conf'), 'utf8');
    const block = htaccess.match(/<Files "service-worker\.js">([\s\S]*?)<\/Files>/);
    assert.ok(block, 'Files-Block für service-worker.js fehlt');
    assert.match(block[1], /Cache-Control "[^"]*no-cache/);
    assert.ok(
        htaccess.indexOf('<Files "service-worker.js">') > htaccess.indexOf('<FilesMatch "\\.(js|css)$">'),
        'no-cache muss nach der immutable-Regel für .js stehen'
    );
});

test('SW: Precache nur initiale App-Shell (JS/CSS), kein HTML, keine Lazy-Chunks', { skip: !hasBuild }, () => {
    const urls = precachedUrls();
    assert.ok(urls.length > 0, 'Precache-Manifest ist leer');
    for (const url of urls) {
        assert.match(url, /^static\/(js|css)\/[^/]+\.(js|css)$/, url);
        assert.doesNotMatch(url, /\.chunk\./, url);
        assert.ok(fs.existsSync(path.join(BUILD, url)), `${url} fehlt im Build`);
    }
    const indexHtml = fs.readFileSync(path.join(BUILD, 'index.html'), 'utf8');
    for (const [, src] of indexHtml.matchAll(/<script[^>]+src="\/(static\/js\/[^"]+)"/g)) {
        assert.ok(urls.includes(src), `Startskript ${src} ist nicht precached`);
    }
});
