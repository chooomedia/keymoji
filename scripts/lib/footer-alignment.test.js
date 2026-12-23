// Footer-Alignment (Package 1, 23.12.2026): Like-Button und Share-Buttons in
// der Blog-Footer-Reihe müssen auf einer gemeinsamen Centerline stehen
// (Toleranz 1 px), auf beiden Seitentypen (Blog-Index-Karte, Artikel-Seite),
// in beiden Viewports (mobile 390, desktop 1280) und beiden Themes.
//
// Ursache vor dem Fix: Der Wrapper von BlogLikeButton enthielt die reservierte
// Fehlerzeile (16 px) unter dem Button; die Zeile zentrierte mit items-center
// Wrapper (48 px) gegen Share-Buttons (32 px) -> Like-Button 8 px höher.
//
// Playwright/CHROME_PATH wie im csp-browser-/layout-regression-Test: ohne
// Auflösung skip (CI läuft ohne Playwright, Skip ist dort Normalzustand).
// Screenshots landen pro Phase (FOOTER_ALIGN_PHASE=before|after, Default
// after) in docs/audit/screenshots/package1/<phase>/.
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
    process.env.FOOTER_ALIGN_BUILD_DIR || path.join(__dirname, '../../build');
const CHROME_PATH = process.env.CHROME_PATH || null;
const LAUNCH_OPTS = CHROME_PATH ? { executablePath: CHROME_PATH } : {};
const PHASE = process.env.FOOTER_ALIGN_PHASE || 'after';
const SHOT_DIR = path.join(
    __dirname,
    '../../docs/audit/screenshots/package1',
    PHASE
);
const TOLERANCE_PX = 1;

const hasBuild = fs.existsSync(path.join(BUILD_DIR, 'index.html'));
const SKIP_REASON =
    !playwright || !hasBuild ? 'Playwright/Build fehlt' : false;

const PAGES = ['/blog/', '/blog/emoji-passwords/'];
const VIEWPORTS = [
    [390, 844],
    [1280, 900]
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
        res.writeHead(
            200,
            { 'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream' }
        );
        fs.createReadStream(filePath).pipe(res);
    });
    return new Promise((resolve) =>
        server.listen(0, '127.0.0.1', () => resolve(server))
    );
}

async function measurePage(browser, port, pagePath) {
    const results = [];
    for (const [w, h] of VIEWPORTS) {
        for (const theme of THEMES) {
            const ctx = await browser.newContext({
                viewport: { width: w, height: h }
            });
            await ctx.addInitScript((t) => {
                localStorage.setItem(
                    'keymoji_consent',
                    JSON.stringify({
                        accepted: true,
                        timestamp: Date.now(),
                        version: '1.0',
                        preferences: { analytics: false, saveHistory: true }
                    })
                );
                if (t === 'dark') {
                    localStorage.setItem('keymoji_theme', JSON.stringify('dark'));
                    localStorage.setItem('keymoji_darkMode', 'true');
                }
            }, theme);
            await ctx.route('**://its.keymoji.wtf/**', (route) =>
                route.fulfill({
                    status: 200,
                    contentType: 'application/json',
                    body: '{}'
                })
            );
            const page = await ctx.newPage();
            const name = `${pagePath.replace(/\//g, '_')}_${theme}_${w}`;
            try {
                await page.goto(`http://127.0.0.1:${port}${pagePath}`, {
                    waitUntil: 'domcontentloaded',
                    timeout: 30000
                });
                await page.waitForSelector('[data-like-button-id]', {
                    timeout: 15000
                });
                await page
                    .waitForLoadState('networkidle', { timeout: 20000 })
                    .catch(() => {});
                await page.waitForTimeout(800);
                // Die Like-/Share-Reihe liegt auf Karten unterhalb des
                // Folds: für die Screenshots in den Viewport scrollen.
                await page.evaluate(() => {
                    const el = document.querySelector('[data-like-button-id]');
                    if (el) el.scrollIntoView({ block: 'center' });
                });
                await page.waitForTimeout(300);
                fs.mkdirSync(SHOT_DIR, { recursive: true });
                await page.screenshot({
                    path: path.join(SHOT_DIR, `${name}.png`)
                });
                const rows = await page.evaluate(() => {
                    const out = [];
                    document
                        .querySelectorAll('[data-like-button-id]')
                        .forEach((like) => {
                            const wrapper = like.parentElement;
                            const row = wrapper && wrapper.parentElement;
                            if (!row) return;
                            const shareEls = [
                                ...row.querySelectorAll('a, button')
                            ].filter((el) => el !== like && !like.contains(el));
                            if (!shareEls.length) {
                                out.push({
                                    slug: like.getAttribute('data-like-button-id'),
                                    error: 'kein Share-Element in der Reihe'
                                });
                                return;
                            }
                            const likeR = like.getBoundingClientRect();
                            const shareR = shareEls[0].getBoundingClientRect();
                            out.push({
                                slug: like.getAttribute('data-like-button-id'),
                                likeCenter: likeR.top + likeR.height / 2,
                                shareCenter: shareR.top + shareR.height / 2,
                                wrapperHeight:
                                    wrapper.getBoundingClientRect().height,
                                shareCount: shareEls.length
                            });
                        });
                    return out;
                });
                results.push({
                    page: pagePath,
                    viewport: `${w}x${h}`,
                    theme,
                    rows
                });
            } catch (e) {
                results.push({
                    page: pagePath,
                    viewport: `${w}x${h}`,
                    theme,
                    error: e.message.slice(0, 120)
                });
            }
            await ctx.close();
        }
    }
    return results;
}

test(
    'Footer-Alignment: Like- und Share-Buttons auf einer Centerline (<= 1 px)',
    { skip: SKIP_REASON },
    async () => {
        const server = await startServer(BUILD_DIR);
        const port = server.address().port;
        const browser = await playwright.chromium.launch({
            ...LAUNCH_OPTS,
            headless: true
        });
        try {
            for (const pagePath of PAGES) {
                const results = await measurePage(browser, port, pagePath);
                for (const r of results) {
                    const where = `${r.page} ${r.viewport} ${r.theme}`;
                    assert.ok(!r.error, `${where}: ${r.error}`);
                    assert.ok(
                        r.rows.length > 0,
                        `${where}: keine Like-Buttons gefunden`
                    );
                    for (const row of r.rows) {
                        assert.ok(
                            !row.error,
                            `${where} slug=${row.slug}: ${row.error}`
                        );
                        const diff = Math.abs(row.likeCenter - row.shareCenter);
                        assert.ok(
                            diff <= TOLERANCE_PX,
                            `${where} slug=${row.slug}: Center-Diff ${diff.toFixed(
                                1
                            )}px > ${TOLERANCE_PX}px (like=${row.likeCenter.toFixed(
                                1
                            )}, share=${row.shareCenter.toFixed(
                                1
                            )}, wrapperH=${row.wrapperHeight.toFixed(0)}, shares=${
                                row.shareCount
                            })`
                        );
                    }
                }
            }
        } finally {
            await browser.close();
            server.close();
        }
    }
);