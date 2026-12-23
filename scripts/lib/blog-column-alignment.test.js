// Blog-Spalten-Ausrichtung (23.12.2026, Nutzer-Report "Blog-Body verschoben"):
// Blog-Liste und Artikel müssen dieselbe Content-Spalte und Centerline wie
// alle anderen Seiten teilen - die gemeinsame Spalte ist der
// content-wrapper aus PageLayout (md:w-27), derselbe Token wie die
// Header-Pill. Vorher trugen BlogGrid (max-w-7xl, max-w-4xl lg:max-w-5xl
// xl:max-w-6xl) und BlogPost (max-w-4xl) eigene Breiten, die der Wrapper
// ohnehin überschrieb (toter Code): die Blog-Inhalte hatten keine eigene,
// mit dem Rest geteilte Spalte.
//
// Assertion: Center der Content-Spalte (.content-wrapper > div) == Center der
// Header-Pill (nav) innerhalb 1 px auf /blog/ und einem Artikel, bei
// 768/1280/1674 px und beiden Themes.
//
// Playwright/CHROME_PATH wie im footer-alignment-Test: ohne Auflösung skip
// (CI läuft der Test nur im Layout-Regression-Job, Screenshots als Artefakt).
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

const BUILD_DIR =
    process.env.BLOG_COL_BUILD_DIR || path.join(__dirname, '../../build');
const CHROME_PATH = process.env.CHROME_PATH || null;
const LAUNCH_OPTS = CHROME_PATH ? { executablePath: CHROME_PATH } : {};
const PHASE = process.env.BLOG_COL_PHASE || 'after';
const SHOT_DIR = path.join(
    __dirname,
    '../../docs/audit/screenshots/blogcolumn',
    PHASE
);
const TOLERANCE_PX = 1;

const hasBuild = fs.existsSync(path.join(BUILD_DIR, 'index.html'));
const SKIP_REASON =
    !playwright || !hasBuild ? 'Playwright/Build fehlt' : false;

const PAGES = ['/blog/', '/blog/emoji-passwords/'];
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

test('Blog-Spalte: Content-Column center == Header-Pill center (<= 1 px)', { skip: SKIP_REASON }, async () => {
    const server = await startServer(BUILD_DIR);
    const base = `http://127.0.0.1:${server.address().port}`;
    const browser = await playwright.chromium.launch(LAUNCH_OPTS);
    const failures = [];
    try {
        for (const [width, height] of VIEWPORTS) {
            for (const theme of THEMES) {
                for (const page of PAGES) {
                    const ctx = await browser.newContext({
                        viewport: { width, height },
                        deviceScaleFactor: 1
                    });
                    await ctx.addInitScript(t => {
                        localStorage.setItem('keymoji_theme', JSON.stringify(t));
                        localStorage.setItem(
                            'keymoji_darkMode',
                            t === 'dark' ? 'true' : 'false'
                        );
                        localStorage.setItem(
                            'keymoji_consent',
                            JSON.stringify({
                                necessary: true,
                                analytics: false,
                                marketing: false,
                                ts: Date.now()
                            })
                        );
                    }, theme);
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
                    await p
                        .waitForSelector('.content-wrapper > div', { timeout: 15000 })
                        .catch(() => {});
                    await p
                        .waitForSelector('nav', { timeout: 15000 })
                        .catch(() => {});
                    await p.waitForTimeout(800);
                    fs.mkdirSync(SHOT_DIR, { recursive: true });
                    await p.screenshot({
                        path: path.join(
                            SHOT_DIR,
                            `${page.replace(/\//g, '_') || '_root'}__${theme}_${width}.png`
                        )
                    });
                    const m = await p.evaluate(() => {
                        const col = document.querySelector('.content-wrapper > div');
                        const pill = document.querySelector('nav');
                        if (!col || !pill) return null;
                        const c = col.getBoundingClientRect();
                        const p = pill.getBoundingClientRect();
                        return {
                            colC: c.x + c.width / 2,
                            colW: c.width,
                            pillC: p.x + p.width / 2,
                            pillW: p.width
                        };
                    });
                    await ctx.close();
                    if (!m) {
                        failures.push(`${page} ${width} ${theme}: Spalte/Pill nicht gefunden`);
                        continue;
                    }
                    const diff = Math.abs(m.colC - m.pillC);
                    if (diff > TOLERANCE_PX) {
                        failures.push(
                            `${page} ${width} ${theme}: Center-Diff ${diff.toFixed(1)}px > ${TOLERANCE_PX}px (colC=${m.colC.toFixed(1)}, pillC=${m.pillC.toFixed(1)}, colW=${m.colW}, pillW=${m.pillW})`
                        );
                    }
                }
            }
        }
    } finally {
        await browser.close();
        server.close();
    }
    assert.deepEqual(failures, [], failures.join('\n'));
});