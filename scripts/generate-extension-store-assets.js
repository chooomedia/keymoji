/**
 * Store-Assets der Browser-Extension aus der echten Extension erzeugen.
 *
 * Lädt build-extension/ in Chrome, öffnet ein lokales Beispiel-Formular und
 * fotografiert den echten Ablauf (Icon im Passwortfeld, Popover, Vorschau,
 * Passphrase-Modus, eingefügtes Passwort). Die Promo-Kacheln werden ebenfalls
 * in Chrome gerendert und nutzen den echten Popover-Screenshot. Zusätzlich
 * entstehen die zwei Bilder für die Seite /extension/ (public/images/extension/).
 *
 * Voraussetzungen:
 *   npm run build:extension
 *   Playwright erreichbar (require('playwright'), z. B. über NODE_PATH)
 *   CHROME_PATH=<Pfad zu Chrome oder Chromium>
 *
 * Aufruf: npm run generate:extension-assets
 */
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const extensionDir = path.join(rootDir, 'build-extension');
const outputDir = path.join(rootDir, 'store-assets', 'extension');
const logoPath = path.join(rootDir, 'src', 'extension', 'static', 'icons', 'keymoji-logo.svg');
const FORM_HOST = 'signup.example.com';

const BRAND = {
    aubergine: '#0e1e30',
    creme: '#fefefa',
    yellowLight: '#facc15',
    grayText: '#d1d5db'
};
const FONT_STACK = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

// Reihenfolge = Storyboard in docs/EXTENSION_LAUNCH_PLAYBOOK.md
const STEPS = [
    { id: 'icon-in-password-field', action: page => page.click('#password') },
    { id: 'popover', action: (page, ui) => ui.click('data-keymoji-host') },
    { id: 'preview', action: (page, ui) => ui.click('data-action', 'toggle-preview') },
    { id: 'passphrase-mode', action: (page, ui) => ui.click('data-mode', 'passphrase') },
    {
        id: 'inserted',
        action: async (page, ui) => {
            await ui.click('data-mode', 'emoji');
            await ui.click('data-action', 'insert');
        },
        verify: async page => {
            const length = await page.evaluate(() => globalThis.document.getElementById('password').value.length);
            if (!length) throw new Error('Insert hat das Passwortfeld nicht gefüllt.');
        }
    }
];

const TARGETS = [
    { store: 'chrome', width: 1280, height: 800 },
    { store: 'edge', width: 1280, height: 800 },
    { store: 'firefox', width: 1200, height: 900 }
];

// Ausschnitte für den Hero-Slider auf /extension/ (alle fünf Schritte):
// Formularfeld plus Popover, 2-fach
// gerendert und als WebP nach public/images/extension/ geschrieben.
const SITE_TARGET = {
    width: 1200,
    height: 900,
    deviceScaleFactor: 2,
    clip: { x: 340, y: 240, width: 520, height: 570 },
    steps: {
        'icon-in-password-field': 'keymoji-extension-icon',
        popover: 'keymoji-extension-popover',
        preview: 'keymoji-extension-preview',
        'passphrase-mode': 'keymoji-extension-passphrase',
        inserted: 'keymoji-extension-inserted'
    },
    outputDir: path.join(rootDir, 'public', 'images', 'extension')
};

const PROMOS = [
    {
        file: 'chrome-small-promo-tile-440x280.png',
        width: 440,
        height: 280,
        title: 'Keymoji for your browser',
        subtitle: 'Local, private, memorable.',
        showPopover: false
    },
    {
        file: 'chrome-marquee-promo-tile-1400x560.png',
        width: 1400,
        height: 560,
        title: 'Emoji passwords in your browser',
        subtitle: 'Generate locally. Insert only after confirmation. No generated Keymojis on servers.',
        showPopover: true
    }
];

function loadPlaywright() {
    try {
        return require('playwright');
    } catch {
        throw new Error('Playwright fehlt. Installieren oder per NODE_PATH bereitstellen.');
    }
}

function assertPrerequisites() {
    if (!fs.existsSync(path.join(extensionDir, 'manifest.json'))) {
        throw new Error('build-extension/ fehlt. Zuerst: npm run build:extension');
    }
    if (!process.env.CHROME_PATH) {
        throw new Error('CHROME_PATH fehlt (Chrome oder Chromium, kein Chrome-Stable-Build mit gesperrtem --load-extension).');
    }
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function dataUri(filePath, mime) {
    return `data:${mime};base64,${fs.readFileSync(filePath).toString('base64')}`;
}

function formHtml() {
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Sign up</title><style>
*{box-sizing:border-box}
body{margin:0;height:100vh;display:grid;place-items:center;background:radial-gradient(circle at 20% 15%,#24324a 0,${BRAND.aubergine} 55%,#08121f 100%);font-family:${FONT_STACK}}
.card{width:460px;background:${BRAND.creme};border-radius:20px;padding:36px 36px 32px;box-shadow:0 24px 60px rgba(0,0,0,.45)}
h1{margin:0 0 6px;font-size:24px;color:${BRAND.aubergine}}
p{margin:0 0 24px;color:#64748b;font-size:14px}
label{display:block;font-size:13px;font-weight:600;color:#334155;margin:0 0 6px}
input{width:100%;height:46px;border:1px solid #cbd5e1;border-radius:12px;padding:0 14px;font-size:15px;margin-bottom:18px;background:#fff;color:${BRAND.aubergine}}
input:focus{outline:2px solid #eab308;border-color:#eab308}
button{width:100%;height:46px;border:0;border-radius:999px;background:#eab308;color:${BRAND.aubergine};font-weight:700;font-size:15px}
</style></head><body><form class="card" onsubmit="return false">
<h1>Create your account</h1><p>Example sign-up form</p>
<label for="email">Email</label><input id="email" type="email" value="alex@example.com">
<label for="password">Password</label><input id="password" type="password" autocomplete="new-password">
<button type="submit">Sign up</button></form></body></html>`;
}

function promoHtml(promo, logoUri, popoverUri) {
    const isLarge = promo.width > 1000;
    const scale = isLarge ? 1 : 0.5;
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0}
body{width:${promo.width}px;height:${promo.height}px;overflow:hidden;display:flex;align-items:center;gap:48px;padding:0 ${116 * scale}px;
background:linear-gradient(135deg,#101f34,#0a1726);font-family:${FONT_STACK};color:${BRAND.creme}}
.copy{flex:1;min-width:0}
img.logo{width:${92 * scale + 10}px;height:${92 * scale + 10}px;margin-bottom:${24 * scale}px}
.eyebrow{color:${BRAND.yellowLight};font-size:${20 * scale + 3}px;font-weight:900;letter-spacing:${4 * scale}px;text-transform:uppercase;margin-bottom:${16 * scale}px}
h1{font-size:${56 * scale + 4}px;line-height:1.1;font-weight:900;margin-bottom:${20 * scale}px}
p{color:${BRAND.grayText};font-size:${24 * scale + 3}px;line-height:1.4;font-weight:700}
/* Ausschnitt Passwortfeld + Popover aus dem 1280x800-Screenshot, 1,25-fach */
.shot{flex:none;width:540px;height:420px;border-radius:20px;background:url('${popoverUri}') no-repeat;background-size:1600px 1000px;background-position:-530px -495px;box-shadow:0 24px 60px rgba(0,0,0,.45)}
</style></head><body><div class="copy">
<img class="logo" src="${logoUri}" alt="">
<div class="eyebrow">Keymoji Extension</div>
<h1>${escapeHtml(promo.title)}</h1>
<p>${escapeHtml(promo.subtitle)}</p></div>
${promo.showPopover ? '<div class="shot" role="img" aria-label="Keymoji popover"></div>' : ''}
</body></html>`;
}

/**
 * Das Extension-UI hängt in einer geschlossenen Shadow Root. CDP sieht mit
 * pierce:true auch dort hinein, daher werden Elemente per Attribut gesucht
 * und über ihre Box-Mitte angeklickt.
 */
function createShadowClicker(page, client) {
    function findBackendNodeId(node, attr, value) {
        const stack = [node];
        while (stack.length) {
            const current = stack.pop();
            const attrs = current.attributes || [];
            for (let i = 0; i < attrs.length; i += 2) {
                if (attrs[i] === attr && (value === undefined || attrs[i + 1] === value)) {
                    return current.backendNodeId;
                }
            }
            for (const key of ['children', 'shadowRoots']) {
                if (current[key]) stack.push(...current[key]);
            }
            if (current.contentDocument) stack.push(current.contentDocument);
        }
        return null;
    }

    return {
        async click(attr, value) {
            for (let attempt = 0; attempt < 20; attempt++) {
                const { root } = await client.send('DOM.getDocument', { depth: -1, pierce: true });
                const backendNodeId = findBackendNodeId(root, attr, value);
                if (backendNodeId) {
                    const { model } = await client.send('DOM.getBoxModel', { backendNodeId });
                    const [x1, y1, , , x3, y3] = model.border;
                    await page.mouse.click((x1 + x3) / 2, (y1 + y3) / 2);
                    await page.waitForTimeout(900);
                    return;
                }
                await page.waitForTimeout(150);
            }
            throw new Error(`Extension-Element [${attr}${value ? `="${value}"` : ''}] nicht gefunden.`);
        }
    };
}

async function captureTarget(chromium, target, formUrl, saveStep) {
    const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'keymoji-store-'));
    const context = await chromium.launchPersistentContext(profileDir, {
        headless: false,
        executablePath: process.env.CHROME_PATH,
        viewport: { width: target.width, height: target.height },
        deviceScaleFactor: target.deviceScaleFactor || 1,
        args: [
            '--headless=new',
            `--host-resolver-rules=MAP ${FORM_HOST} 127.0.0.1`,
            '--disable-features=DisableLoadExtensionCommandLineSwitch',
            `--disable-extensions-except=${extensionDir}`,
            `--load-extension=${extensionDir}`
        ]
    });
    try {
        const page = await context.newPage();
        const client = await context.newCDPSession(page);
        const ui = createShadowClicker(page, client);
        await page.goto(formUrl);
        await page.waitForTimeout(500);

        for (const [index, step] of STEPS.entries()) {
            await step.action(page, ui);
            await page.waitForTimeout(400);
            if (step.verify) await step.verify(page);
            await saveStep(page, step, index);
        }
    } finally {
        await context.close();
        fs.rmSync(profileDir, { recursive: true, force: true });
    }
}

async function captureStoreTarget(chromium, target, formUrl) {
    const dir = path.join(outputDir, target.store);
    fs.mkdirSync(dir, { recursive: true });
    const files = [];
    await captureTarget(chromium, target, formUrl, async (page, step, index) => {
        const file = path.join(dir, `${String(index + 1).padStart(2, '0')}-${step.id}-${target.width}x${target.height}.png`);
        await page.screenshot({ path: file });
        files.push(file);
        console.log(`Created ${path.relative(rootDir, file)}`);
    });
    return files;
}

async function captureSiteImages(chromium, formUrl) {
    const sharp = require('sharp');
    fs.mkdirSync(SITE_TARGET.outputDir, { recursive: true });
    await captureTarget(chromium, SITE_TARGET, formUrl, async (page, step) => {
        const name = SITE_TARGET.steps[step.id];
        if (!name) return;
        const png = await page.screenshot({ clip: SITE_TARGET.clip });
        const file = path.join(SITE_TARGET.outputDir, `${name}.webp`);
        await sharp(png).webp({ quality: 82 }).toFile(file);
        console.log(`Created ${path.relative(rootDir, file)}`);
    });
}

async function renderPromos(chromium, popoverShot) {
    const dir = path.join(outputDir, 'promo');
    fs.mkdirSync(dir, { recursive: true });
    const logoUri = dataUri(logoPath, 'image/svg+xml');
    const popoverUri = dataUri(popoverShot, 'image/png');
    const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
    try {
        for (const promo of PROMOS) {
            const page = await browser.newPage({ viewport: { width: promo.width, height: promo.height } });
            await page.setContent(promoHtml(promo, logoUri, popoverUri));
            const file = path.join(dir, promo.file);
            await page.screenshot({ path: file });
            await page.close();
            console.log(`Created ${path.relative(rootDir, file)}`);
        }
    } finally {
        await browser.close();
    }
}

function writeManifest() {
    const screenshots = Object.fromEntries(
        TARGETS.map(target => [
            target.store,
            {
                screenshotSize: `${target.width}x${target.height}`,
                count: STEPS.length,
                directory: `store-assets/extension/${target.store}`
            }
        ])
    );
    const manifest = {
        generatedAt: new Date().toISOString(),
        source: 'scripts/generate-extension-store-assets.js',
        extensionVersion: JSON.parse(fs.readFileSync(path.join(extensionDir, 'manifest.json'), 'utf8')).version,
        stores: {
            ...screenshots,
            promo: {
                files: PROMOS.map(promo => promo.file),
                directory: 'store-assets/extension/promo'
            }
        }
    };
    fs.writeFileSync(path.join(outputDir, 'asset-manifest.json'), `${JSON.stringify(manifest, null, 4)}\n`);
}

async function generate() {
    assertPrerequisites();
    const { chromium } = loadPlaywright();
    const server = http.createServer((request, response) => {
        response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        response.end(formHtml());
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const formUrl = `http://${FORM_HOST}:${server.address().port}/`;

    try {
        let popoverShot = null;
        for (const target of TARGETS) {
            const files = await captureStoreTarget(chromium, target, formUrl);
            if (target.width === 1280 && target.height === 800 && !popoverShot) popoverShot = files[1];
        }
        await renderPromos(chromium, popoverShot);
        await captureSiteImages(chromium, formUrl);
        writeManifest();
    } finally {
        server.close();
    }
}

generate().catch(error => {
    console.error(`[store-assets] ${error.message}`);
    process.exit(1);
});
