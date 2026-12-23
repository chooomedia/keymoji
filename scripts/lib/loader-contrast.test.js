// Kontrast-Test für die Fakten/FAQ im statischen Loader (Incident 23.12.2026,
// zweiter Befund von PR #67: Antworten im Dark-Modus zu dunkel). Gemessen
// wird die computed Color von Fragen (dt), Antworten (p/dd), Links und muted
// gegen die Karten-Hintergrund-Farbe, light und dark, nach WCAG AA
// (>= 4.5:1 für Body-Text, >= 3:1 für große Texte >= 24px bzw. >= 18.66px
// fett). Die Messung läuft mit delaytem Bundle: der statische #preload-screen
// bleibt sichtbar, während theme-boot und die App im Hintergrund laden.
//
// Playwright/CHROME_PATH wie im csp-browser-Test; ohne Auflösung skip.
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
// Ohne CHROME_PATH startet Playwright sein eigenes Chromium (CI-Job
// "Layout Regression"); lokal kann chromium-1260 gepinnt werden.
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

function srgb(channel) {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function luminance([r, g, b]) {
    return 0.2126 * srgb(r) + 0.7152 * srgb(g) + 0.0722 * srgb(b);
}

function contrast(fg, bg) {
    const l1 = luminance(fg);
    const l2 = luminance(bg);
    const [hi, lo] = l1 >= l2 ? [l1, l2] : [l2, l1];
    return (hi + 0.05) / (lo + 0.05);
}

function parseRgb(value) {
    const m = value.match(/rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/);
    if (!m) return null;
    return [Number(m[1]), Number(m[2]), Number(m[3])];
}

const ELEMENTS = [
    ['frage (dt)', '#preload-content dt'],
    ['antwort (p)', '#preload-content p'],
    ['antwort (dd)', '#preload-content dd'],
    ['link (a)', '#preload-content a'],
    ['muted', '#preload-content .km-muted']
];
// Nicht jede Seite trägt alle Elemente (home: keine Links/muted; contact:
// mailto-Link; Artikel: muted-Zeile). Gemessen wird pro Element auf der
// ersten Seite, die es trägt.
const PAGES = ['/', '/contact/', '/blog/emoji-passwords/'];

test(
    'Loader-Fakten: Kontrast WCAG AA in light und dark (Incident 23.12.)',
    { skip: !playwright || !fs.existsSync(path.join(BUILD_DIR, 'index.html')) && 'Playwright/Build fehlt' },
    async () => {
        const server = await startServer(BUILD_DIR);
        const port = server.address().port;
        const browser = await playwright.chromium.launch({ ...LAUNCH_OPTS, headless: true });
        const failures = [];
        const report = [];
        try {
            for (const theme of ['light', 'dark']) {
                const measured = {};
                for (const pagePath of PAGES) {
                    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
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
                    // Bundle 6 s halten: statischer Loader bleibt während der Messung sichtbar.
                    await ctx.route(/\.js(\?|$)/, async (route) => {
                        await new Promise((r) => setTimeout(r, 6000));
                        route.continue();
                    });
                    const page = await ctx.newPage();
                    await page.goto(`http://127.0.0.1:${port}${pagePath}`, { waitUntil: 'commit' });
                    await page.waitForSelector('#preload-content', { timeout: 15000 });
                    await page.waitForTimeout(800);
                    const pageMeasured = await page.evaluate((sels) => {
                        const card = document.getElementById('preload-content');
                        if (!card) return null;
                        const bg = getComputedStyle(card).backgroundColor;
                        const out = { bg };
                        sels.forEach(([name, sel]) => {
                            const el = document.querySelector(sel);
                            if (!el) {
                                out[name] = null;
                                return;
                            }
                            const cs = getComputedStyle(el);
                            out[name] = { color: cs.color, size: parseFloat(cs.fontSize), weight: cs.fontWeight };
                        });
                        return out;
                    }, ELEMENTS);
                    await ctx.close();
                    if (!pageMeasured) {
                        failures.push(`${theme} ${pagePath}: #preload-content nicht gefunden`);
                        continue;
                    }
                    for (const [name] of ELEMENTS) {
                        if (!measured[name] && pageMeasured[name]) measured[name] = { ...pageMeasured[name], bg: pageMeasured.bg, page: pagePath };
                    }
                }
                for (const [name] of ELEMENTS) {
                    const el = measured[name];
                    if (!el) {
                        failures.push(`${theme}: Element ${name} auf keiner Seite gefunden`);
                        continue;
                    }
                    const elBg = parseRgb(el.bg);
                    const fg = parseRgb(el.color);
                    const ratio = contrast(fg, elBg);
                    const min = el.size >= 24 || (el.size >= 18.66 && Number(el.weight) >= 700) ? 3 : 4.5;
                    report.push(`${theme} ${name} (${el.page}): ${ratio.toFixed(2)}:1 (min ${min}) fg=${el.color} bg=${el.bg}`);
                    if (ratio < min) failures.push(`${theme} ${name}: ${ratio.toFixed(2)}:1 < ${min}:1`);
                }
            }
        } finally {
            await browser.close();
            server.close();
        }
        console.log(report.join('\n'));
        assert.deepStrictEqual(failures, [], `Kontrast-Verstöße:\n${failures.join('\n')}`);
    }
);