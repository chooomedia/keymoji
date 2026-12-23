// Scrollbar-/Layout-Shift-Test (fix/scrollbar-layout-shift, 23.12.2026).
//
// Nutzer-Report: Elemente verschieben sich, der Scrollbar flackert ein/aus,
// wenn bei Route-Wechseln der Inhalt wächst. Ursache (gemessen): main
// (.app-container, height 100vh + overflow-y auto) war ein zweiter Scroller,
// die intended-Gutter-Regeln standen in index.css hinter Svelte-eigenem
// :global() und waren damit für den Browser tot; der main-Scrollbar
// (ca. 11px) toggelte mit der Inhaltshöhe und verschob zentrierte Spalten um
// die halbe Scrollbar-Breite relativ zum fixen Header (634.5 vs. 640).
//
// Der Test fährt Chromium OHNE das Default-Arg --hide-scrollbars
// (ignoreDefaultArgs), also mit klassischen Scrollbars, und prüft:
// (a) die Gutter ist auch auf kurzer Seite reserviert (clientWidth < innerWidth)
// (b) auf langem Inhalt ist der Scrollbar sichtbar (clientWidth < innerWidth)
// (c) Center der Content-Spalte == Center der Header-Pill <= 1px auf
//     /, /blog/, Artikel, /versions bei 768/1280/1674, light + dark
// (d) Spaltenbreite kurz vs. lang identisch
// (e) Route-Wechsel Artikel -> /blog/: Center-Samples über 2,5s, max Diff <= 1px
//
// Screenshots pro Konstellation nach docs/audit/screenshots/scrollbar/<phase>/
// (SCROLLBAR_PHASE=before|after, Default after); in git keine PNGs, CI lädt
// sie als Artefakt hoch (tests.yml, Layout-Regression-Job).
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
const PHASE = process.env.SCROLLBAR_PHASE || 'after';
const SHOT_DIR = path.join(
    ROOT,
    'docs',
    'audit',
    'screenshots',
    'scrollbar',
    PHASE
);
const TOLERANCE_PX = 1;

const hasBuild = fs.existsSync(path.join(BUILD_DIR, 'index.html'));
const SKIP_REASON = !playwright || !hasBuild ? 'Playwright/Build fehlt' : false;

const PAGES = ['/', '/blog/', '/blog/emoji-passwords/', '/versions/'];
const VIEWPORTS = [
    [768, 900],
    [1280, 900],
    [1674, 900]
];
const THEMES = ['light', 'dark'];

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

async function newContext(browser, width, height, theme) {
    const ctx = await browser.newContext({
        viewport: { width, height },
        deviceScaleFactor: 1
    });
    await ctx.addInitScript(t => {
        localStorage.setItem('keymoji_theme', JSON.stringify(t));
        localStorage.setItem('keymoji_darkMode', t === 'dark' ? 'true' : 'false');
        localStorage.setItem(
            'keymoji_consent',
            JSON.stringify({
                accepted: true,
                timestamp: new Date().toISOString(),
                version: '1.0',
                preferences: { analytics: false, saveHistory: true }
            })
        );
    }, theme);
    return ctx;
}

const MEASURE = () => {
    const de = document.documentElement;
    const pill = document.querySelector('nav');
    const wrap = document.querySelector('.content-wrapper');
    if (!pill || !wrap) return null;
    const p = pill.getBoundingClientRect();
    const c = wrap.getBoundingClientRect();
    return {
        innerW: window.innerWidth,
        clientW: de.clientWidth,
        pillC: p.x + p.width / 2,
        colC: c.x + c.width / 2,
        colW: c.width
    };
};

test('Scrollbar: Gutter reserviert, Center-Pill == Center-Spalte, kein Route-Shift', { skip: SKIP_REASON }, async () => {
    const server = await startServer(BUILD_DIR);
    const base = `http://127.0.0.1:${server.address().port}`;
    // Klassische Scrollbars: Playwright-Default enthält --hide-scrollbars.
    const browser = await playwright.chromium.launch({
        ...(CHROME_PATH ? { executablePath: CHROME_PATH } : {}),
        ignoreDefaultArgs: ['--hide-scrollbars'],
        args: ['--no-sandbox']
    });
    const failures = [];
    try {
        for (const [width, height] of VIEWPORTS) {
            for (const theme of THEMES) {
                const colWidths = {};
                for (const page of PAGES) {
                    const ctx = await newContext(browser, width, height, theme);
                    const p = await ctx.newPage();
                    await p.route(
                        '**://its.keymoji.wtf/**',
                        r =>
                            r.fulfill({
                                status: 200,
                                contentType: 'application/json',
                                body: '{}'
                            })
                    );
                    await p
                        .goto(base + page, { waitUntil: 'networkidle', timeout: 30000 })
                        .catch(() => {});
                    await p.waitForSelector('.content-wrapper', { timeout: 15000 }).catch(() => {});
                    await p.waitForTimeout(800);
                    const m = await p.evaluate(MEASURE);
                    if (!m) {
                        failures.push(`${page} ${width} ${theme}: Pill/Spalte nicht gefunden`);
                        await ctx.close();
                        continue;
                    }
                    // (a)+(b): Gutter/Scrollbar kosten Breite - auf kurzer Seite
                    // reserviert die Gutter Platz, auf langer Seite zeigt der
                    // Scrollbar sich; in beiden Fällen clientW < innerW.
                    if (m.clientW >= m.innerW) {
                        failures.push(
                            `${page} ${width} ${theme}: keine Gutter/Scrollbar (clientW=${m.clientW} == innerW=${m.innerW})`
                        );
                    }
                    // (c): Center-Pill == Center-Spalte
                    const diff = Math.abs(m.colC - m.pillC);
                    if (diff > TOLERANCE_PX) {
                        failures.push(
                            `${page} ${width} ${theme}: Center-Diff ${diff.toFixed(1)}px > ${TOLERANCE_PX}px (pillC=${m.pillC.toFixed(1)}, colC=${m.colC.toFixed(1)})`
                        );
                    }
                    colWidths[page] = m.colW;
                    fs.mkdirSync(SHOT_DIR, { recursive: true });
                    await p.screenshot({
                        path: path.join(
                            SHOT_DIR,
                            `${page.replace(/\//g, '_') || '_root'}__${theme}_${width}.png`
                        )
                    });
                    await ctx.close();
                }
                // (d): Spaltenbreite kurz (/) vs. lang (Artikel) identisch
                if (colWidths['/'] !== undefined && colWidths['/blog/emoji-passwords/'] !== undefined) {
                    const d = Math.abs(colWidths['/'] - colWidths['/blog/emoji-passwords/']);
                    if (d > TOLERANCE_PX) {
                        failures.push(
                            `${width} ${theme}: Spaltenbreite kurz vs. lang weicht ${d.toFixed(1)}px ab (${colWidths['/']} vs ${colWidths['/blog/emoji-passwords/']})`
                        );
                    }
                }
            }
        }
        // (e): Route-Wechsel Artikel -> /blog/, Center-Samples über 2,5s
        for (const theme of THEMES) {
            const ctx = await newContext(browser, 1280, 900, theme);
            const p = await ctx.newPage();
            await p.route(
                '**://its.keymoji.wtf/**',
                r =>
                    r.fulfill({ status: 200, contentType: 'application/json', body: '{}' })
            );
            // Start ist der Artikel (lang), Ziel /blog: die App verlinkt /blog
            // nicht von "/" aus (kein Link in Header/Footer), sondern nur von
            // Artikel- und Blog-Seiten aus (BlogPost.svelte:231).
            await p.goto(base + '/blog/emoji-passwords/', { waitUntil: 'networkidle', timeout: 30000 }).catch(() => {});
            await p.waitForSelector('.content-wrapper', { timeout: 15000 }).catch(() => {});
            await p.waitForTimeout(800);
            const samples = [];
            const sample = async () => {
                const m = await p.evaluate(MEASURE);
                if (m) samples.push(Math.abs(m.colC - m.pillC));
            };
            await sample();
            // getBlogUrl rendert /blog ohne Trailing-Slash (blogNavigation.ts:15);
            // mit Trailing-Slash fiele der Click ins Leere und der Test wäre
            // wertlos (Navigation fände nie statt).
            const clicked = await p.evaluate(() => {
                const a = document.querySelector('a[href="/blog"]');
                if (!a) return false;
                a.click();
                return true;
            });
            if (!clicked) failures.push(`route-change 1280 ${theme}: Link a[href="/blog"] nicht gefunden`);
            await p.waitForTimeout(400);
            const navPath = await p.evaluate(() => location.pathname);
            if (!navPath.startsWith('/blog')) {
                failures.push(`route-change 1280 ${theme}: Navigation ausgeblieben (pathname=${navPath})`);
            }
            for (let i = 0; i < 12; i++) {
                await p.waitForTimeout(250);
                await sample();
            }
            const maxDiff = samples.length ? Math.max(...samples) : 0;
            if (maxDiff > TOLERANCE_PX) {
                failures.push(
                    `route-change 1280 ${theme}: max Center-Diff ${maxDiff.toFixed(1)}px > ${TOLERANCE_PX}px (Samples: ${samples.length})`
                );
            }
            await ctx.close();
        }
    } finally {
        await browser.close();
        server.close();
    }
    assert.deepEqual(failures, [], failures.join('\n'));
});