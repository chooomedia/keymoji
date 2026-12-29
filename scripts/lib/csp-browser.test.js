// Browser-Test für die CSP-Policy (Phase 3, 22.12.2026): Die gebauten Seiten
// werden mit der echten Policy (build/.htaccess) ausgeliefert und geladen;
// jedes script-src-Vergehen MUSS fehlen - unsere eigenen Inline-Skripte
// (Theme-Boot) sind gehasht. Cloudflare-Injektionen kommen lokal nicht vor.
//
// Playwright ist keine Repo-Dependency. Der Test skipped, wenn das Paket
// nichtauflösbar ist; lokaler Lauf mit:
//   NODE_PATH=<pfad-zu-node_modules-mit-playwright> CHROME_PATH=<chromium> \
//     node --test scripts/lib/csp-browser.test.js
// CI-Hook: Die CI läuft ohne Playwright - der Skip ist dort Normalzustand,
// der Beweis kommt aus dem CI-Job selbst (build.yml fährt die CSP-Injection
// und prüft die Policy-Text-Tests).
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

const BUILD_DIR = path.join(__dirname, '../../build');
const hasBuild = fs.existsSync(path.join(BUILD_DIR, 'index.html'));
const htaccess = path.join(BUILD_DIR, '.htaccess');
const CHROME_PATH = process.env.CHROME_PATH || null;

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

function policyFromHtaccess(file) {
    if (!fs.existsSync(file)) return null;
    const match = fs.readFileSync(file, 'utf8').match(
        /Header set (Content-Security-Policy(?:-Report-Only)?)\s+"([^"]+)"/
    );
    return match ? { header: match[1], value: match[2] } : null;
}

function startServer(policy) {
    const server = http.createServer((req, res) => {
        const urlPath = decodeURIComponent(req.url.split('?')[0]);
        let filePath = path.join(BUILD_DIR, urlPath);
        if (!filePath.startsWith(BUILD_DIR)) {
            res.writeHead(403).end();
            return;
        }
        if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
            filePath = path.join(filePath, 'index.html');
        }
        if (!fs.existsSync(filePath)) {
            res.writeHead(404).end('not found');
            return;
        }
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, {
            'Content-Type': MIME[ext] || 'application/octet-stream',
            [policy.header]: policy.value
        });
        fs.createReadStream(filePath).pipe(res);
    });
    return new Promise((resolve) => {
        server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
    });
}

// Pfad einer existierenden Artikelseite (/blog/<slug>/) oder null.
function firstBlogPost() {
    const blogDir = path.join(BUILD_DIR, 'blog');
    if (!fs.existsSync(blogDir)) return null;
    for (const entry of fs.readdirSync(blogDir, { withFileTypes: true })) {
        if (!entry.isDirectory()) continue;
        const candidate = path.join(blogDir, entry.name, 'index.html');
        if (fs.existsSync(candidate)) return `/blog/${entry.name}/`;
    }
    return null;
}

const testPages = ['/'];

test('CSP: gebaute Seiten mit Policy - keine CSP-Verstöße', { skip: (!playwright || !hasBuild || !CHROME_PATH || !policyFromHtaccess(htaccess)) && 'Playwright, build/, CHROME_PATH oder build/.htaccess fehlen' }, async () => {
    const policy = policyFromHtaccess(htaccess);
    const blogPost = firstBlogPost();
    const pages = [
        '/',
        '/blog/',
        ...(blogPost ? [blogPost] : []),
        '/legal/',
        '/contact/',
        '/versions/',
        '/impressum/'
    ];
    const { server, port } = await startServer(policy);
    const browser = await playwright.chromium.launch({
        executablePath: CHROME_PATH || undefined,
        args: ['--no-sandbox']
    });
    const violations = [];
    try {
        for (const pagePath of pages) {
            const page = await browser.newPage();
            page.on('console', (msg) => {
                const text = msg.text();
                // Alle Direktiven: seit der Erzwingung blockiert jeder Verstoss.
                if (/Content Security Policy/i.test(text)) {
                    violations.push(`${pagePath}: ${text}`);
                }
            });
            await page.goto(`http://127.0.0.1:${port}${pagePath}`, { waitUntil: 'load' });
            await page.waitForTimeout(1500);
            // Der Shell-Handoff muss laufen: #preload-screen verschwindet.
            const shellGone = await page.evaluate(() => !document.getElementById('preload-screen'));
            assert.ok(shellGone, `${pagePath}: #preload-screen nach Load noch im DOM`);
            await page.close();
        }
    } finally {
        await browser.close();
        server.close();
    }
    assert.deepStrictEqual(violations, [], 'CSP-Verstöße mit Policy:');
});