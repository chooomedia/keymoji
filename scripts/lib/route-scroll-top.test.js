// Route-Scroll-Test (fix/scrollbar-layout-shift, Schritt 0 des Master-Plans).
//
// Contract (gemessen an svelte-routing 2.13.0): Route.svelte:32 ruft bei
// jeder Route-Aktivierung window.scrollTo(0, 0) auf, außer bei Prop
// preserveScroll (im Projekt nirgends gesetzt). Damit:
// (a) nach einem Link-Klick auf eine neue Route steht der Scroll oben
//     (Route.svelte:32, vorwärts gemessen),
// (b) Back/Forward RESTAURIERT die alte Position: der Browser-Restore
//     (history.scrollRestoration 'auto') läuft nach dem scrollTo(0, 0) aus
//     Route.svelte:32 und gewinnt (zurück gemessen: 800). Befund gemeldet,
//     nicht gefixt (Plan Schritt 0); der Test hält beides fest.
//
// Läuft mit klassischen Scrollbars (ignoreDefaultArgs --hide-scrollbars),
// damit die Gutter-Reservierung wie im Scrollbar-Test aktiv ist.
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

const ROOT = path.join(__dirname, '..', '..');
const BUILD_DIR = process.env.SCROLLBAR_BUILD_DIR || path.join(ROOT, 'build');
const CHROME_PATH = process.env.CHROME_PATH || null;
const SKIP_REASON = !playwright || !fs.existsSync(path.join(BUILD_DIR, 'index.html')) ? 'Playwright/Build fehlt' : false;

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
        res.writeHead(200, {
            'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream'
        });
        fs.createReadStream(filePath).pipe(res);
    });
    return new Promise(resolve => {
        server.listen(0, '127.0.0.1', () => resolve(server));
    });
}

test('Route-Wechsel scrollt nach oben, Back/Forward folgen dem gemessenen Reset-Verhalten', { skip: SKIP_REASON }, async () => {
    const server = await startServer(BUILD_DIR);
    const base = `http://127.0.0.1:${server.address().port}`;
    const browser = await playwright.chromium.launch({
        ...(CHROME_PATH ? { executablePath: CHROME_PATH } : {}),
        ignoreDefaultArgs: ['--hide-scrollbars'],
        args: ['--no-sandbox']
    });
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await ctx.addInitScript(() => {
        localStorage.setItem('keymoji_theme', JSON.stringify('light'));
        localStorage.setItem('keymoji_darkMode', 'false');
        localStorage.setItem(
            'keymoji_consent',
            JSON.stringify({
                accepted: true,
                timestamp: new Date().toISOString(),
                version: '1.0',
                preferences: { analytics: false, saveHistory: true }
            })
        );
    });
    const p = await ctx.newPage();
    await p.route(
        '**://its.keymoji.wtf/**',
        r => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' })
    );
    const failures = [];
    try {
        await p.goto(base + '/blog/', { waitUntil: 'networkidle', timeout: 30000 }).catch(() => {});
        await p.waitForSelector('.content-wrapper', { timeout: 15000 }).catch(() => {});
        await p.waitForTimeout(600);
        // runterscrollen
        await p.evaluate(() => window.scrollTo({ top: 800, behavior: 'instant' }));
        await p.waitForTimeout(300);
        const scrolled = await p.evaluate(() => window.scrollY);
        if (scrolled <= 100) {
            failures.push(`Testsetup: /blog/ liesst sich nicht nach unten (scrollY=${scrolled})`);
        }
        // Link-Klick auf Artikel -> neue Route -> scroll oben.
        // getBlogUrl (utils/blogNavigation.ts:15) rendert ohne Trailing-Slash.
        const navigated = await p.evaluate(() => {
            const a = document.querySelector('a[href="/blog/emoji-passwords"]');
            if (!a) return false;
            a.click();
            return true;
        });
        if (!navigated) failures.push('Testsetup: Artikel-Link a[href="/blog/emoji-passwords"] nicht gefunden');
        await p.waitForTimeout(1200);
        const state = await p.evaluate(() => ({ y: window.scrollY, path: location.pathname }));
        if (state.path !== '/blog/emoji-passwords') {
            failures.push(`Testsetup: Navigation stattgefunden? pathname=${state.path}`);
        }
        if (state.y > 1) {
            failures.push(`Route-Wechsel: scrollY=${state.y} nach Link-Klick (Soll <= 1)`);
        }
        // Back -> gemessenes Verhalten: die Position wird RESTAURIERT (800).
        // Der Browser-Restore (history.scrollRestoration 'auto') läuft nach dem
        // scrollTo(0, 0) aus Route.svelte:32 und gewinnt; Befund gemeldet,
        // nicht gefixt (Plan Schritt 0). Der Test hält das gemessene
        // Contract-Verhalten fest: vorwärts Reset, zurück Restore.
        await p.goBack();
        await p.waitForTimeout(1200);
        const afterBack = await p.evaluate(() => window.scrollY);
        if (afterBack < 400) {
            failures.push(
                `Back/Forward: scrollY=${afterBack} - erwartet war der gemessene Restore (> 400 von 800)`
            );
        }
    } finally {
        await browser.close();
        server.close();
    }
    assert.deepEqual(failures, [], failures.join('\n'));
});