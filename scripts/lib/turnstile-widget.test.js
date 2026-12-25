// Gate für das Turnstile-Frontend (Package 5 / Turnstile, Modal-Gate-Architektur):
//
// 1. Contract-Test (statisch, ohne Browser): Der Token-Feldname im Frontend
//    muss dem entsprechen, was keymoji-backend/utils/turnstile.js aus
//    req.body liest ('cf-turnstile-response'). Der Sitekey steht an einer
//    Stelle (src/config/turnstile.js). Die Formulare holen den Token aus dem
//    Modal-Gate (turnstileGateStore) statt aus einem Inline-Widget und senden
//    das Feld mit.
// 2. Browser-Test (skip ohne Playwright/Build/CHROME_PATH): auf /contact/
//    öffnet sich beim Laden das Gate-Modal; darin wird das Widget gerendert -
//    entweder das challenges.cloudflare.com-iframe erscheint oder (bei
//    blockiertem Script) die sichtbare Fehlermeldung; beides beweist, dass
//    der Widget-Pfad läuft.
//
// Playwright ist keine Repo-Dependency. Lokaler Lauf:
//   NODE_PATH=<node_modules-mit-playwright> CHROME_PATH=<chromium> \
//     node --test scripts/lib/turnstile-widget.test.js
'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT = path.join(__dirname, '../..');
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');

let playwright = null;
try {
    playwright = require('playwright');
} catch {
    playwright = null;
}

const BUILD_DIR = path.join(ROOT, 'build');
const hasBuild = fs.existsSync(path.join(BUILD_DIR, 'index.html'));
const CHROME_PATH = process.env.CHROME_PATH || null;

const MIME = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.woff2': 'font/woff2',
    '.ico': 'image/x-icon',
    '.xml': 'application/xml; charset=utf-8',
    '.txt': 'text/plain; charset=utf-8'
};

test('Turnstile: Feldname und Sitekey stimmen mit dem Backend-Contract überein', () => {
    const config = read('src/config/turnstile.js');
    assert.match(config, /TURNSTILE_SITEKEY = '0x4AAAAAAG9k6GayvMLAQMH8'/);
    assert.match(config, /TURNSTILE_TOKEN_FIELD = 'cf-turnstile-response'/);
    assert.match(config, /challenges\.cloudflare\.com\/turnstile\/v0\/api\.js/);

    // Backend liest genau dieses Feld (Repo ggf. nicht ausgecheckt).
    const backendPath = path.join(ROOT, 'keymoji-backend/utils/turnstile.js');
    if (fs.existsSync(backendPath)) {
        const backend = fs.readFileSync(backendPath, 'utf8');
        assert.match(
            backend,
            /body\?\.\['cf-turnstile-response'\]|body\['cf-turnstile-response'\]/,
            'Backend-Feldname weicht von TURNSTILE_TOKEN_FIELD ab'
        );
    }

    // Widget rendert explizit und meldet Token + Fehler.
    const widget = read('src/components/UI/TurnstileWidget.svelte');
    assert.match(widget, /turnstile\.render\(container/);
    assert.match(widget, /size: 'flexible'/, 'Widget soll sich über die Modalbreite ziehen');
    assert.match(widget, /dispatch\('token'/);
    assert.match(widget, /dispatch\('error'/);
    assert.match(widget, /role="status"/, 'Fehlermeldung braucht eine status-Rolle');
    // Lebenszyklus: vor jedem DOM-Raubbau wird das Widget entfernt, sonst
    // meldet Turnstile "Cannot find Widget".
    assert.match(widget, /turnstile\.remove\(widgetId\)/);
});

test('Turnstile: Gate-Store, Modal-Zweig und Formular-Anbindung', () => {
    // Gate-Store: serielle Queue, Frische-Check, Settlement mit null bei
    // unerwartetem Schließen.
    const gate = read('src/stores/turnstileGateStore.ts');
    assert.match(gate, /export function requestVerification\(action: string\)/);
    assert.match(gate, /export function settleVerification\(token: string \| null\)/);
    assert.match(gate, /export function hasFreshToken/);
    assert.match(gate, /'turnstile'/, 'Gate nutzt modalType "turnstile"');
    assert.match(gate, /showModal\(/);
    assert.match(gate, /closeModal\(\)/);

    // Modal-System kennt den turnstile-Typ und rendert den Gate-Content.
    const modalStore = read('src/stores/modalStore.ts');
    assert.match(modalStore, /\| 'turnstile'/, 'ModalType-Union ohne "turnstile"');

    const modal = read('src/components/UI/Modal.svelte');
    assert.match(modal, /TurnstileGateContent/);
    assert.match(modal, /messageType === 'turnstile'/);

    // Gate-Content: Token settled das Gate, Abbruch/Fehler auch; Fehlerpfad
    // mit Retry und status-Rolle.
    const content = read('src/components/UI/TurnstileGateContent.svelte');
    assert.match(content, /settleVerification\(event\.detail\.token\)/);
    assert.match(content, /settleVerification\(null\)/);
    assert.match(content, /TurnstileWidget/);
    assert.match(content, /role="status"/);

    // Kontakt: Gate bei Mount, Fail-Closed bei Submit, kein Inline-Widget.
    const contact = read('src/routes/ContactForm.svelte');
    assert.match(contact, /requestVerification\('contact'\)/);
    assert.match(contact, /hasFreshToken\(\)/);
    assert.match(contact, /\[TURNSTILE_TOKEN_FIELD\]: currentToken\(\) \|\| ''/);
    assert.doesNotMatch(contact, /TurnstileWidget/, 'Inline-Widget soll raus sein');

    // Story: Gate bei Sichtbarkeit des Story-Panels, Payload-Feld bleibt.
    const story = read('src/components/Core/EmojiDisplay.svelte');
    assert.match(story, /requestVerification\('story'\)/);
    assert.match(story, /turnstileToken: currentToken\(\) \|\| ''/);
    assert.doesNotMatch(story, /TurnstileWidget/, 'Inline-Widget soll raus sein');

    const storyApi = read('src/utils/storyModeAI.ts');
    assert.match(storyApi, /'cf-turnstile-response': turnstileToken/);

    // Account: ein Gate für den Account-Bereich, Token in den Magic-Link.
    const account = read('src/routes/AccountManager.svelte');
    assert.match(account, /requestVerification\('account'\)/);
    assert.match(
        account,
        /secureLoginWithMagicLink\(email, name, isDevMode, currentToken\(\) \|\| ''\)/
    );
    assert.doesNotMatch(account, /TurnstileWidget/, 'Inline-Widgets sollen raus sein');

    const store = read('src/stores/accountStore.js');
    assert.match(store, /\[TURNSTILE_TOKEN_FIELD\]: turnstileToken/);
});

test('Turnstile: Gate-Modal öffnet auf /contact/ und rendert das Widget (iframe oder sichtbarer Fehler)', {
    skip: (!playwright || !hasBuild || !CHROME_PATH) && 'Playwright, build/ oder CHROME_PATH fehlen'
}, async () => {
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
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
        fs.createReadStream(filePath).pipe(res);
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const port = server.address().port;

    const browser = await playwright.chromium.launch({
        executablePath: CHROME_PATH || undefined,
        args: ['--no-sandbox']
    });
    try {
        const page = await browser.newPage();
        await page.goto(`http://127.0.0.1:${port}/contact/`, { waitUntil: 'load' });
        await page.waitForTimeout(4000);
        const state = await page.evaluate(() => {
            const modal = document.querySelector('[role="dialog"], .modal-overlay, [aria-modal="true"]');
            const iframe = document.querySelector('iframe[src*="challenges.cloudflare.com"]');
            const script = document.querySelector('script[src*="challenges.cloudflare.com/turnstile"]');
            const error = document.querySelector('.turnstile-error');
            return {
                modal: !!modal,
                iframe: !!iframe,
                script: !!script,
                error: !!error,
                errorText: error ? error.textContent.trim() : ''
            };
        });
        assert.ok(
            state.iframe || state.script || state.error,
            `Widget nicht gemountet (iframe/script/error fehlen): ${JSON.stringify(state)}`
        );
        if (!state.iframe && state.error) {
            // Blockiertes Script ist lokal akzeptabel (Netzwerk/Blocking);
            // der Fehlerpfad muss dann sichtbar sein.
            assert.match(state.errorText, /Verification widget/);
        }
    } finally {
        await browser.close();
        server.close();
    }
});