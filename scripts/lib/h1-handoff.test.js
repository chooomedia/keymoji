// H1-Handoff-Test (SE Ranking 23.12., F1): vom ersten Paint bis zum
// Handoff darf nie mehr als ein <h1> im DOM stehen, nach dem Handoff genau
// einer (der App-H1). Der frühere rAF-Callback (src/index.js) ließ
// prinzipiell ein Fenster zwischen Svelte-Flush und rAF-Task zu, in dem
// Shell-H1 und App-H1 koexistieren konnten (timingabhängig; bei Lazy-Routes
// nicht reproduzierbar, aber by construction ausgeschlossen, seit die
// Entfernung synchron im Subscriber läuft). Der Test sichert die Invariante
// und schließt künftige Regressionen (z. B. zurückgebauter rAF bei
// gecachten Chunks). Zusätzlich: kein /xx/blog-hreflang zur Laufzeit (F4).
//
// Playwright/CHROME_PATH wie im loader-contrast-Test; ohne Auflösung skip.
'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const http = require('http');

let playwright = null;
try {
    playwright = require('playwright');
} catch {
    playwright = null;
}

const BUILD_DIR = process.env.LAYOUT_NEW_DIR || path.join(__dirname, '../../build');
const CHROME_PATH = process.env.CHROME_PATH || null;
const LAUNCH_OPTS = CHROME_PATH ? { executablePath: CHROME_PATH } : {};

const MIME = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.woff2': 'font/woff2',
    '.ico': 'image/x-icon',
    '.xml': 'application/xml; charset=utf-8',
    '.txt': 'text/plain; charset=utf-8'
};

function startServer(dir) {
    const server = http.createServer((req, res) => {
        const urlPath = decodeURIComponent(req.url.split('?')[0]);
        let filePath = path.join(dir, urlPath);
        if (!filePath.startsWith(dir)) {
            res.writeHead(403).end();
            return;
        }
        if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
            filePath = path.join(filePath, 'index.html');
        }
        if (!fs.existsSync(filePath)) {
            res.writeHead(404).end();
            return;
        }
        res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream' });
        fs.createReadStream(filePath).pipe(res);
    });
    return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

const PAGES = ['/', '/contact/', '/blog/', '/extension/', '/fr/extension/', '/blog/emoji-passwords/', '/de-CH/contact/'];

test(
    'H1-Handoff: nie mehr als ein h1 im DOM, nach dem Handoff genau einer',
    { skip: (!playwright || !fs.existsSync(path.join(BUILD_DIR, 'index.html'))) && 'Playwright/Build fehlt' },
    async () => {
        const server = await startServer(BUILD_DIR);
        const port = server.address().port;
        const browser = await playwright.chromium.launch({ ...LAUNCH_OPTS, headless: true });
        const failures = [];
        const report = [];
        try {
            for (const pagePath of PAGES) {
                const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
                await ctx.addInitScript(() => {
                    window.__h1 = { max: 0, ticks: 0 };
                    const tick = () => {
                        const n = document.querySelectorAll('h1').length;
                        window.__h1.max = Math.max(window.__h1.max, n);
                        window.__h1.ticks++;
                    };
                    const start = () => {
                        tick();
                        new MutationObserver(tick).observe(document, { childList: true, subtree: true });
                        setInterval(tick, 25);
                    };
                    if (document.readyState === 'loading') {
                        document.addEventListener('DOMContentLoaded', start);
                    } else {
                        start();
                    }
                });
                await ctx.addInitScript(() => {
                    localStorage.setItem(
                        'keymoji_consent',
                        JSON.stringify({ accepted: true, timestamp: Date.now(), version: '1.0', preferences: { analytics: false, saveHistory: true } })
                    );
                });
                const page = await ctx.newPage();
                await page.goto(`http://127.0.0.1:${port}${pagePath}`, { waitUntil: 'commit' });
                // Handoff abwarten: #preload-screen verschwindet (src/index.js
                // bzw. BlogGrid.removePreloadScreen auf dem Blog-Index).
                let handedOff = true;
                try {
                    await page.waitForFunction(() => !document.getElementById('preload-screen'), null, { timeout: 15000 });
                } catch {
                    handedOff = false;
                }
                await page.waitForTimeout(750);
                const stats = await page.evaluate((pp) => {
                    const hreflangLinks = Array.from(
                        document.querySelectorAll('link[rel="alternate"][hreflang]')
                    ).map(l => ({
                        lang: l.getAttribute('hreflang') || '',
                        href: l.getAttribute('href') || ''
                    }));
                    // /extension/ is localized since 29.12.2026 and carries hreflang.
                    const isEnOnly = pp === '/blog/' || pp === '/blog/emoji-passwords/';
                    return {
                        ...window.__h1,
                        final: document.querySelectorAll('h1').length,
                        // Runtime-Updater (src/utils/seo.ts) darf auf English-only
                        // Routen gar keine hreflang/x-default-Links injizieren und
                        // auf /de-CH/* keine doppelt präfigierten URLs erzeugen.
                        badHreflang: isEnOnly
                            ? hreflangLinks.length
                            : hreflangLinks.filter(l =>
                                  /keymoji\.wtf\/(de|de-CH|nl|es|it|fr|pl|ru|tr|af|ja|ko)\/(de-CH|blog)/.test(
                                      l.href
                                  )
                              ).length
                    };
                }, pagePath);
                await ctx.close();
                report.push(`${pagePath}: max=${stats.max} final=${stats.final} ticks=${stats.ticks} handedOff=${handedOff} badHreflang=${stats.badHreflang}`);
                if (!handedOff) failures.push(`${pagePath}: Handoff (#preload-screen entfernt) nicht beobachtet`);
                if (stats.max > 1) failures.push(`${pagePath}: ${stats.max} h1 gleichzeitig im DOM`);
                if (stats.final !== 1) failures.push(`${pagePath}: nach dem Handoff ${stats.final} h1 (erwartet 1)`);
                if (stats.badHreflang > 0) failures.push(`${pagePath}: ${stats.badHreflang} tote /xx/blog-hreflang-Links zur Laufzeit`);
            }
        } finally {
            await browser.close();
            server.close();
        }
        console.log(report.join('\n'));
        assert.deepStrictEqual(failures, [], `H1-Handoff-Verstöße:\n${failures.join('\n')}`);
    }
);