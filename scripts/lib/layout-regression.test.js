// Layout-Regression (Incident 23.12.2026, PR #67 full-width-Regression):
// Bounding Boxes der Haupt-Container eines NEUEN Builds gegen die eines
// Referenz-Builds, je Seite, Viewport und Theme, Toleranz 1 px. Ungescopetes
// Critical CSS überschrieb damals md:max-w-* und machte die UI full-width -
// dieser Test hätte das gefangen.
//
// Referenz-Baseline (SHA in tests.yml, Layout-Regression-Job):
//   474c012 (Parent von 4589d0b) bis 23.12.2026
//   fb68114 (Package 3 Typography) bis 23.12.2026 - Prose-CSS ändert
//   Artikel-Höhen bewusst; der Nutzer hat den Zustand visuell abgenommen.
//   8504fcc (Scrollbar-Package) ab 23.12.2026 - html reserviert die
//   Scrollbar-Breite dauerhaft (overflow-y: scroll + scrollbar-gutter:
//   stable); main ist damit 11px schmaler und die zentrierte Spalte wandert
//   um die Hälfte - die gemessene Abweichung ist genau die beabsichtigte
//   Gutter, kein Regression.
//   b9f3840 (Turnstile-Widget) ab 24.12.2026 - das Widget hängt auf
//   /account/ und /contact/ 81px Höhe an (min-height plus Margin):
//   beabsichtigtes neues UI-Element, keine Regression.
//   1bf17be (Turnstile-Modal-Gate) ab 25.12.2026 - das Inline-Widget
//   fällt aus /contact/ und /account/ raus (Verifikation läuft jetzt im
//   Modal): Höhen sinken, beabsichtigter Umbau, keine Regression.
//   c1c76d1 (Release v0.8.5 / Stage 2, ohne 179c92c-Sektionen) ab 28.12.2026 -
//   kompakte HomeFaqSection auf / und Pillar-GEO-Blöcke auf
//   /blog/emoji-passwords/ erhöhen die Seitenhöhe bei identischen Breiten.
//   16eccba (breite Startseiten-Sektionen) ab 28.12.2026 - Sektionen unter
//   dem Generator ausserhalb des Content-Wrappers: nur auf / wachsen main
//   und die Footer-Position, Breiten und alle anderen Seiten unverändert.
//   1735a9f (Sektionen ohne Kartenhintergrund, Anbieter-Logos) ab 28.12.2026 -
//   wieder nur / (Höhe von main, Footer-Position), sonst identisch.
//   1a2df03 (Logo-Laufband statt Fallback-Zeile, CTA in Wrapper-Breite) ab
//   28.12.2026 - wieder nur / (Höhe von main, Footer-Position).
//   0c13051 (Web-App-CTA mit Verlauf, Extension-Link im Ablauf) ab
//   28.12.2026 - nur / (Höhe von main, Footer-Position).
//   16eda91 (PWA-Install-CTA, Datenschutz-Bento, Footer-Zeile direkt unter dem
//   Generator) ab 28.12.2026 - nur / (Höhe von main, Footer-Position).
//   151b75d (Story-Modus-Kachel mit Illustrationen, gestapelter Ablauf,
//   Install-Slide im Banner) ab 28.12.2026 - nur / (Höhe von main).
//   7e6e3b6 (Datenschutz-Kacheln ohne Icon-Badge, Autorenkarte ohne
//   Hintergrund) ab 28.12.2026 - nur / (Höhe von main).
//   a83175e (Sektions-Headlines in H1-Grösse, Ablauf-Karten bündig) ab
//   28.12.2026 - nur / (Höhe von main).
//   f918e00 (Marken-Logos im Laufband, 40 px) ab 28.12.2026 - nur /.
//   3ecd366 (Install-Karte nur mit Browser-Install-API, im CI ausgeblendet)
//   ab 28.12.2026 - nur / (Höhe von main).
//   0afc95b (4-px-Rand der Sektionskarten) ab 28.12.2026 - nur /.
//
// Aufbau: zwei Build-Verzeichnisse werden ausgeliefert und gemessen.
//   LAYOUT_NEW_DIR  (Default: build/)          neuer Build
//   LAYOUT_REF_DIR  (Referenz-Build, z. B. der Baseline-SHA aus tests.yml)
// Fehlt LAYOUT_REF_DIR, skipt der Test (lokaler Lauf ohne Referenz; CI-Job
// "Layout Regression" baut beide Bäume). Playwright/CHROME_PATH wie im
// csp-browser-Test: ohne Auflösung skip.
//
// Referenz neu erzeugen (bei BEABSICHTIGTEN Layout-Änderungen, SHA aus
// tests.yml einsetzen - siehe Baseline-Historie oben):
//   git worktree add /tmp/km-ref <baseline-sha> && cd /tmp/km-ref && npm ci --legacy-peer-deps && npm run build
//   LAYOUT_REF_DIR=/tmp/km-ref/build node --test scripts/lib/layout-regression.test.js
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

const NEW_DIR = process.env.LAYOUT_NEW_DIR || path.join(__dirname, '../../build');
const REF_DIR = process.env.LAYOUT_REF_DIR || null;
const CHROME_PATH = process.env.CHROME_PATH || null;
// Ohne CHROME_PATH startet Playwright sein eigenes Chromium (CI-Job
// "Layout Regression"); lokal kann chromium-1260 gepinnt werden.
const LAUNCH_OPTS = CHROME_PATH ? { executablePath: CHROME_PATH } : {};
const TOLERANCE_PX = 1;

const PAGES = ['/', '/account/', '/blog/', '/blog/emoji-passwords/', '/contact/'];
const VIEWPORTS = [
    [390, 844],
    [768, 1024],
    [1280, 900]
];
const THEMES = ['light', 'dark'];
const SELECTORS = ['header', 'header nav', 'main', 'main > *', 'main > * > *', '.container', 'form', 'footer'];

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

async function measureAll(browser, port) {
    const out = {};
    for (const pagePath of PAGES) {
        for (const [w, h] of VIEWPORTS) {
            for (const theme of THEMES) {
                const ctx = await browser.newContext({ viewport: { width: w, height: h } });
                await ctx.addInitScript((t) => {
                    localStorage.setItem(
                        'keymoji_consent',
                        JSON.stringify({ accepted: true, timestamp: Date.now(), version: '1.0', preferences: { analytics: false, saveHistory: true } })
                    );
                    if (t === 'dark') {
                        localStorage.setItem('keymoji_theme', JSON.stringify('dark'));
                        localStorage.setItem('keymoji_darkMode', 'true');
                    }
                }, theme);
                await ctx.route('**://its.keymoji.wtf/**', (route) =>
                    route.fulfill({ status: 200, contentType: 'application/json', body: '{}' })
                );
                const page = await ctx.newPage();
                const key = `${pagePath}|${w}|${theme}`;
                try {
                    await page.goto(`http://127.0.0.1:${port}${pagePath}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
                    await page.waitForLoadState('networkidle', { timeout: 20000 }).catch(() => {});
                    await page.waitForTimeout(1500);
                    out[key] = await page.evaluate((sels) => {
                        const res = {};
                        sels.forEach((s, i) => {
                            const el = document.querySelector(s);
                            if (!el) {
                                res[i] = null;
                                return;
                            }
                            const r = el.getBoundingClientRect();
                            res[i] = [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)];
                        });
                        return res;
                    }, SELECTORS);
                } catch (e) {
                    out[key] = { error: e.message.slice(0, 120) };
                }
                await ctx.close();
            }
        }
    }
    return out;
}

test(
    'Layout-Regression: Bounding Boxes gegen Referenz-Build (Toleranz 1 px)',
    { skip: !playwright || !fs.existsSync(path.join(NEW_DIR, 'index.html')) || !REF_DIR || !fs.existsSync(path.join(REF_DIR, 'index.html')) && 'Playwright/Build/Referenz fehlt' },
    async () => {
        const [newServer, refServer] = await Promise.all([startServer(NEW_DIR), startServer(REF_DIR)]);
        const newPort = newServer.address().port;
        const refPort = refServer.address().port;
        const browser = await playwright.chromium.launch({ ...LAUNCH_OPTS, headless: true });
        try {
            const [neue, referenz] = await Promise.all([measureAll(browser, newPort), measureAll(browser, refPort)]);
            const diffs = [];
            for (const pagePath of PAGES) {
                for (const [w] of VIEWPORTS) {
                    for (const theme of THEMES) {
                        const key = `${pagePath}|${w}|${theme}`;
                        const a = neue[key];
                        const b = referenz[key];
                        if (!a || !b || a.error || b.error) {
                            diffs.push(`${key}: Messfehler new=${a && a.error} ref=${b && b.error}`);
                            continue;
                        }
                        for (let i = 0; i < SELECTORS.length; i++) {
                            const va = a[i];
                            const vb = b[i];
                            if (JSON.stringify(va) !== JSON.stringify(vb)) {
                                const delta = va && vb ? Math.max(...[0, 1, 2, 3].map((k) => Math.abs(va[k] - vb[k]))) : Infinity;
                                if (delta > TOLERANCE_PX) diffs.push(`${key} [${SELECTORS[i]}] new=${JSON.stringify(va)} ref=${JSON.stringify(vb)} delta=${delta}px`);
                            }
                        }
                    }
                }
            }
            assert.deepStrictEqual(diffs, [], `Layout-Abweichungen > ${TOLERANCE_PX}px:\n${diffs.slice(0, 10).join('\n')}`);
        } finally {
            await browser.close();
            newServer.close();
            refServer.close();
        }
    }
);