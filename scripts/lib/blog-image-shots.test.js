// Blog-Bild-Test (Package 4, 23.12.2026): jedes Post-HTML verweist auf ein
// locales Bild, das URL liefert (keine 404), und die Shell trägt die
// OG/Twitter-Meta-Tags auf der 1200px-JPEG-Variante. Screenshots der vier
// Artikel als CI-Artefakt nach docs/audit/screenshots/blogimages/after/.
//
// Läuft gegen den Build (SCROLLBAR_BUILD_DIR/BUILD_DIR-Muster wie im
// Scrollbar-Test); ohne Build/Playwright skip.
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
const BUILD_DIR = process.env.BUILD_DIR || path.join(ROOT, 'build');
const CHROME_PATH = process.env.CHROME_PATH || null;
const SHOT_DIR = path.join(
    ROOT,
    'docs',
    'audit',
    'screenshots',
    'blogimages',
    'after'
);
const SLUGS = ['password-security', 'emoji-passwords', 'passkeys-2fa', 'data-breaches'];

const MIME = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.avif': 'image/avif',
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
            res.writeHead(404).end('missing: ' + urlPath);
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

test('Blog-Bilder: keine 404, OG-JPEG-Variante, Screenshots', { skip: !playwright || !fs.existsSync(path.join(BUILD_DIR, 'index.html')) ? 'Playwright/Build fehlt' : false }, async () => {
    const server = await startServer(BUILD_DIR);
    const base = `http://127.0.0.1:${server.address().port}`;
    const browser = await playwright.chromium.launch({
        ...(CHROME_PATH ? { executablePath: CHROME_PATH } : {}),
        args: ['--no-sandbox']
    });
    const failures = [];
    try {
        fs.mkdirSync(SHOT_DIR, { recursive: true });
        for (const slug of SLUGS) {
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
            const notFound = [];
            p.on('response', r => {
                // Nur Bild-URLs zählen: Favicons fehlen im lokalen Build und
                // sind nicht Teil dieses Tests.
                if (r.status() === 404 && /\.(webp|avif|jpe?g|png)$/.test(r.url()) && r.url().includes('/images/')) {
                    notFound.push(r.url());
                }
            });
            await p.route(
                '**://its.keymoji.wtf/**',
                r => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' })
            );
            await p.goto(`${base}/blog/${slug}/`, { waitUntil: 'networkidle', timeout: 30000 }).catch(() => {});
            await p.waitForTimeout(1200);
            if (notFound.length) failures.push(`${slug}: 404 auf ${notFound.join(', ')}`);
            // Hero-Bild tatsächlich dekodiert (naturalWidth > 0). Sitzt im Goldenen
            // Schnitt vor .content-wrapper ([data-blog-hero-image]); Fallback auf
            // .content-wrapper img für ältere Layouts.
            const hero = await p.evaluate(() => {
                const img = document.querySelector('.prose, article')
                    ? document.querySelector('[data-blog-hero-image] img') ||
                      [...document.querySelectorAll('img')].find(i => i.closest('.content-wrapper'))
                    : null;
                return img ? { w: img.naturalWidth, src: img.getAttribute('src'), lazy: img.loading } : null;
            });
            if (!hero || !hero.w) {
                failures.push(`${slug}: Hero-Bild nicht dekodiert (${JSON.stringify(hero)})`);
            } else if (hero.lazy !== 'eager' && hero.lazy !== 'lazy') {
                failures.push(`${slug}: Hero-Bild hat ungültiges loading-Attribut (loading=${hero.lazy})`);
            }
            // Shell-Meta: og/twitter auf JPEG-Variante + width/height
            const html = fs.readFileSync(path.join(BUILD_DIR, 'blog', slug, 'index.html'), 'utf8');
            const og = /<meta property="og:image" content="([^"]+)">/.exec(html);
            const tw = /<meta property="twitter:image" content="([^"]+)">/.exec(html);
            const ogw = /<meta property="og:image:width" content="(\d+)">/.exec(html);
            const ogh = /<meta property="og:image:height" content="(\d+)">/.exec(html);
            if (!og || !og[1].endsWith('.jpg')) failures.push(`${slug}: og:image zeigt kein JPEG (${og && og[1]})`);
            if (!tw || !tw[1].endsWith('.jpg')) failures.push(`${slug}: twitter:image zeigt kein JPEG (${tw && tw[1]})`);
            if (!ogw || !ogh) failures.push(`${slug}: og:image:width/height fehlen`);
            // Datei der og-URL exists im Build
            if (og) {
                const rel = og[1].replace(/^https?:\/\/[^/]+/, '');
                if (!fs.existsSync(path.join(BUILD_DIR, rel))) failures.push(`${slug}: og-Datei fehlt im Build (${rel})`);
            }
            await p.screenshot({ path: path.join(SHOT_DIR, `${slug}.png`) });
            await ctx.close();
        }
        // /blog-Liste: Thumbnails dekodiert
        const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
        const p = await ctx.newPage();
        const notFound = [];
        p.on('response', r => {
            if (r.status() === 404 && r.url().includes('/images/')) notFound.push(r.url());
        });
        await p.goto(`${base}/blog/`, { waitUntil: 'networkidle', timeout: 30000 }).catch(() => {});
        await p.waitForTimeout(1200);
        if (notFound.length) failures.push(`/blog: 404 auf ${notFound.join(', ')}`);
        await p.screenshot({ path: path.join(SHOT_DIR, 'blog-list.png') });
        await ctx.close();
    } finally {
        await browser.close();
        server.close();
    }
    assert.deepEqual(failures, [], failures.join('\n'));
});