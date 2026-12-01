const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const rootDir = path.resolve(__dirname, '..');
const outputDir = path.join(rootDir, 'store-assets', 'extension');
const logoPath = path.join(
    rootDir,
    'src',
    'extension',
    'static',
    'icons',
    'keymoji-logo.svg'
);

const BRAND = {
    aubergine: '#0e1e30',
    aubergineSoft: '#16283d',
    creme: '#fefefa',
    yellow: '#eab308',
    yellowLight: '#facc15',
    gray: '#e5e7eb',
    grayText: '#d1d5db',
    darkText: '#111827',
    success: '#10b981'
};

const FONT_STACK =
    'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

const scenes = [
    {
        id: 'popup',
        eyebrow: 'Keymoji Extension',
        title: 'Create secure emoji passwords locally',
        body: 'Generate a memorable Keymoji in one click, with no account and no tracking in the extension.',
        ui: 'popup'
    },
    {
        id: 'password-prompt',
        eyebrow: 'Password fields',
        title: 'Keymoji appears only when you need it',
        body: 'Focus a password field, review the prompt, then decide if Keymoji should insert a new password.',
        ui: 'prompt'
    },
    {
        id: 'explicit-confirmation',
        eyebrow: 'User controlled',
        title: 'Insert only after confirmation',
        body: 'The content script never fills a field by itself. A click is required before anything is inserted.',
        ui: 'confirm'
    },
    {
        id: 'settings',
        eyebrow: 'Local preferences',
        title: 'Keep the extension calm and configurable',
        body: 'Choose your Keymoji level, password-field prompt behavior, and copy preference locally.',
        ui: 'settings'
    },
    {
        id: 'privacy',
        eyebrow: 'Privacy-first MVP',
        title: 'No generated Keymojis on servers',
        body: 'Generated Keymojis stay in your browser. The MVP has no extension analytics, no AI backend, and no n8n calls.',
        ui: 'privacy'
    }
];

const exportTargets = [
    {
        store: 'chrome',
        width: 1280,
        height: 800,
        scenes
    },
    {
        store: 'edge',
        width: 1280,
        height: 800,
        scenes: scenes.slice(0, 5)
    },
    {
        store: 'firefox',
        width: 1200,
        height: 900,
        scenes: scenes.slice(0, 4)
    }
];

function ensureDir(dir) {
    fs.mkdirSync(dir, { recursive: true });
}

function escapeXml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function readLogoDataUri() {
    const svg = fs.readFileSync(logoPath, 'utf8');
    const encoded = Buffer.from(svg).toString('base64');
    return `data:image/svg+xml;base64,${encoded}`;
}

function wrapText(text, maxChars) {
    const words = text.split(' ');
    const lines = [];
    let current = '';

    words.forEach(word => {
        const next = current ? `${current} ${word}` : word;
        if (next.length > maxChars && current) {
            lines.push(current);
            current = word;
            return;
        }

        current = next;
    });

    if (current) {
        lines.push(current);
    }

    return lines;
}

function textBlock({ text, x, y, size, color, weight = 700, maxChars, lineGap }) {
    return wrapText(text, maxChars)
        .map((line, index) => {
            const dy = y + index * lineGap;
            return `<text x="${x}" y="${dy}" fill="${color}" font-size="${size}" font-weight="${weight}">${escapeXml(line)}</text>`;
        })
        .join('');
}

function pill({ x, y, width, label, fill, color = BRAND.darkText }) {
    return `
        <g>
            <rect x="${x}" y="${y}" width="${width}" height="42" rx="21" fill="${fill}" />
            <text x="${x + width / 2}" y="${y + 27}" text-anchor="middle" fill="${color}" font-size="16" font-weight="800">${escapeXml(label)}</text>
        </g>
    `;
}

function popupMockup(x, y, scale, logoDataUri) {
    const width = 360 * scale;
    const height = 500 * scale;
    const sx = value => x + value * scale;
    const sy = value => y + value * scale;
    const sw = value => value * scale;

    return `
        <g>
            <rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${sw(28)}" fill="${BRAND.aubergine}" stroke="rgba(250,204,21,0.35)" stroke-width="${sw(2)}" />
            <circle cx="${sx(54)}" cy="${sy(50)}" r="${sw(28)}" fill="rgba(250,204,21,0.14)" />
            <image x="${sx(31)}" y="${sy(27)}" width="${sw(46)}" height="${sw(46)}" href="${logoDataUri}" />
            <text x="${sx(92)}" y="${sy(42)}" fill="${BRAND.yellowLight}" font-size="${sw(12)}" font-weight="900" letter-spacing="${sw(2)}">KEYMOJI</text>
            <text x="${sx(92)}" y="${sy(68)}" fill="${BRAND.creme}" font-size="${sw(20)}" font-weight="850">Emoji password</text>
            <rect x="${sx(24)}" y="${sy(106)}" width="${sw(312)}" height="${sw(106)}" rx="${sw(18)}" fill="${BRAND.creme}" stroke="rgba(250,204,21,0.5)" stroke-width="${sw(1.5)}" />
            <text x="${sx(180)}" y="${sy(170)}" text-anchor="middle" fill="${BRAND.aubergine}" font-size="${sw(34)}" font-weight="800">🔐 🦊 🌙 🚀 🌿</text>
            <text x="${sx(180)}" y="${sy(198)}" text-anchor="middle" fill="#495057" font-size="${sw(12)}" font-weight="800">Generated locally</text>
            <text x="${sx(24)}" y="${sy(255)}" fill="${BRAND.grayText}" font-size="${sw(13)}" font-weight="800">Level</text>
            <text x="${sx(324)}" y="${sy(255)}" text-anchor="end" fill="${BRAND.yellowLight}" font-size="${sw(17)}" font-weight="900">9</text>
            <rect x="${sx(24)}" y="${sy(277)}" width="${sw(312)}" height="${sw(8)}" rx="${sw(4)}" fill="rgba(254,254,250,0.18)" />
            <rect x="${sx(24)}" y="${sy(277)}" width="${sw(260)}" height="${sw(8)}" rx="${sw(4)}" fill="${BRAND.yellow}" />
            <rect x="${sx(24)}" y="${sy(320)}" width="${sw(148)}" height="${sw(44)}" rx="${sw(22)}" fill="${BRAND.yellow}" />
            <text x="${sx(98)}" y="${sy(348)}" text-anchor="middle" fill="${BRAND.aubergine}" font-size="${sw(14)}" font-weight="900">Generate</text>
            <rect x="${sx(188)}" y="${sy(320)}" width="${sw(148)}" height="${sw(44)}" rx="${sw(22)}" fill="rgba(254,254,250,0.13)" />
            <text x="${sx(262)}" y="${sy(348)}" text-anchor="middle" fill="${BRAND.creme}" font-size="${sw(14)}" font-weight="900">Copy</text>
            <rect x="${sx(24)}" y="${sy(392)}" width="${sw(312)}" height="${sw(72)}" rx="${sw(18)}" fill="rgba(254,254,250,0.06)" stroke="rgba(254,254,250,0.12)" />
            <text x="${sx(44)}" y="${sy(422)}" fill="${BRAND.grayText}" font-size="${sw(12)}" font-weight="800">Ask on password fields</text>
            <circle cx="${sx(310)}" cy="${sy(418)}" r="${sw(12)}" fill="${BRAND.yellow}" />
            <text x="${sx(44)}" y="${sy(450)}" fill="${BRAND.grayText}" font-size="${sw(12)}" font-weight="800">Copy when inserting</text>
            <circle cx="${sx(310)}" cy="${sy(446)}" r="${sw(12)}" fill="rgba(254,254,250,0.22)" />
        </g>
    `;
}

function promptMockup(x, y, scale, logoDataUri) {
    const sx = value => x + value * scale;
    const sy = value => y + value * scale;
    const sw = value => value * scale;

    return `
        <g>
            <rect x="${x}" y="${y}" width="${sw(520)}" height="${sw(360)}" rx="${sw(32)}" fill="${BRAND.creme}" />
            <text x="${sx(54)}" y="${sy(72)}" fill="${BRAND.darkText}" font-size="${sw(22)}" font-weight="850">Create account</text>
            <rect x="${sx(54)}" y="${sy(112)}" width="${sw(412)}" height="${sw(56)}" rx="${sw(16)}" fill="#f3f4f6" stroke="#d1d5db" />
            <text x="${sx(74)}" y="${sy(147)}" fill="#6b7280" font-size="${sw(16)}" font-weight="700">name@example.com</text>
            <rect x="${sx(54)}" y="${sy(198)}" width="${sw(412)}" height="${sw(56)}" rx="${sw(16)}" fill="#f3f4f6" stroke="#d1d5db" />
            <text x="${sx(74)}" y="${sy(234)}" fill="#6b7280" font-size="${sw(16)}" font-weight="700">Password</text>
            <rect x="${sx(114)}" y="${sy(134)}" width="${sw(292)}" height="${sw(48)}" rx="${sw(16)}" fill="${BRAND.aubergine}" stroke="rgba(250,204,21,0.45)" stroke-width="${sw(1.5)}" />
            <image x="${sx(130)}" y="${sy(146)}" width="${sw(24)}" height="${sw(24)}" href="${logoDataUri}" />
            <text x="${sx(164)}" y="${sy(164)}" fill="${BRAND.creme}" font-size="${sw(12)}" font-weight="800">Create Keymoji?</text>
            <rect x="${sx(290)}" y="${sy(144)}" width="${sw(98)}" height="${sw(28)}" rx="${sw(14)}" fill="${BRAND.yellow}" />
            <text x="${sx(339)}" y="${sy(163)}" text-anchor="middle" fill="${BRAND.aubergine}" font-size="${sw(12)}" font-weight="900">Create</text>
            <rect x="${sx(54)}" y="${sy(282)}" width="${sw(180)}" height="${sw(46)}" rx="${sw(23)}" fill="${BRAND.yellow}" />
            <text x="${sx(144)}" y="${sy(312)}" text-anchor="middle" fill="${BRAND.aubergine}" font-size="${sw(15)}" font-weight="900">Sign up</text>
        </g>
    `;
}

function settingsMockup(x, y, scale) {
    const sx = value => x + value * scale;
    const sy = value => y + value * scale;
    const sw = value => value * scale;

    return `
        <g>
            <rect x="${x}" y="${y}" width="${sw(480)}" height="${sw(310)}" rx="${sw(28)}" fill="${BRAND.aubergineSoft}" stroke="rgba(254,254,250,0.14)" />
            <text x="${sx(40)}" y="${sy(60)}" fill="${BRAND.creme}" font-size="${sw(24)}" font-weight="850">Local settings</text>
            <text x="${sx(40)}" y="${sy(94)}" fill="${BRAND.grayText}" font-size="${sw(15)}" font-weight="650">Preferences stay in browser storage.</text>
            <rect x="${sx(40)}" y="${sy(128)}" width="${sw(400)}" height="${sw(56)}" rx="${sw(18)}" fill="rgba(254,254,250,0.06)" />
            <text x="${sx(62)}" y="${sy(163)}" fill="${BRAND.creme}" font-size="${sw(15)}" font-weight="800">Ask on password fields</text>
            <circle cx="${sx(408)}" cy="${sy(156)}" r="${sw(14)}" fill="${BRAND.yellow}" />
            <rect x="${sx(40)}" y="${sy(202)}" width="${sw(400)}" height="${sw(56)}" rx="${sw(18)}" fill="rgba(254,254,250,0.06)" />
            <text x="${sx(62)}" y="${sy(237)}" fill="${BRAND.creme}" font-size="${sw(15)}" font-weight="800">Copy when inserting</text>
            <circle cx="${sx(408)}" cy="${sy(230)}" r="${sw(14)}" fill="rgba(254,254,250,0.24)" />
        </g>
    `;
}

function privacyMockup(x, y, scale, logoDataUri) {
    const sx = value => x + value * scale;
    const sy = value => y + value * scale;
    const sw = value => value * scale;

    return `
        <g>
            <rect x="${x}" y="${y}" width="${sw(500)}" height="${sw(330)}" rx="${sw(32)}" fill="${BRAND.creme}" />
            <image x="${sx(40)}" y="${sy(38)}" width="${sw(54)}" height="${sw(54)}" href="${logoDataUri}" />
            <text x="${sx(112)}" y="${sy(64)}" fill="${BRAND.darkText}" font-size="${sw(24)}" font-weight="900">Privacy-first</text>
            <text x="${sx(112)}" y="${sy(90)}" fill="#4b5563" font-size="${sw(15)}" font-weight="700">Extension MVP</text>
            ${[
                'Generated locally',
                'No account required',
                'No extension tracking',
                'No generated Keymojis on servers'
            ]
                .map((item, index) => {
                    const rowY = sy(130 + index * 46);
                    return `
                        <circle cx="${sx(58)}" cy="${rowY - 7}" r="${sw(12)}" fill="${BRAND.success}" />
                        <text x="${sx(58)}" y="${rowY - 2}" text-anchor="middle" fill="${BRAND.creme}" font-size="${sw(13)}" font-weight="900">✓</text>
                        <text x="${sx(84)}" y="${rowY}" fill="${BRAND.darkText}" font-size="${sw(17)}" font-weight="800">${escapeXml(item)}</text>
                    `;
                })
                .join('')}
        </g>
    `;
}

function browserMockup(scene, logoDataUri) {
    switch (scene.ui) {
        case 'popup':
            return popupMockup(732, 170, 1.05, logoDataUri);
        case 'prompt':
        case 'confirm':
            return promptMockup(690, 240, 1.0, logoDataUri);
        case 'settings':
            return settingsMockup(720, 260, 1.0);
        case 'privacy':
        default:
            return privacyMockup(710, 245, 1.0, logoDataUri);
    }
}

function renderScreenshotSvg(scene, width, height, logoDataUri) {
    const isTall = height > 820;
    const titleMax = isTall ? 25 : 31;
    const bodyMax = isTall ? 38 : 48;
    const copyX = isTall ? 88 : 92;
    const uiScale = Math.min(width / 1280, height / 800);
    const titleY = isTall ? 230 : 255;

    return `
        <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <radialGradient id="glow" cx="18%" cy="8%" r="76%">
                    <stop offset="0%" stop-color="${BRAND.yellowLight}" stop-opacity="0.2" />
                    <stop offset="58%" stop-color="${BRAND.aubergine}" stop-opacity="0" />
                </radialGradient>
                <linearGradient id="bg" x1="0%" x2="100%" y1="0%" y2="100%">
                    <stop offset="0%" stop-color="#101f34" />
                    <stop offset="100%" stop-color="#0a1726" />
                </linearGradient>
            </defs>
            <rect width="100%" height="100%" fill="url(#bg)" />
            <rect width="100%" height="100%" fill="url(#glow)" />
            <circle cx="${width - 120}" cy="94" r="220" fill="${BRAND.yellowLight}" opacity="0.08" />
            <image x="${copyX}" y="${isTall ? 72 : 84}" width="72" height="72" href="${logoDataUri}" />
            <text x="${copyX}" y="${isTall ? 190 : 210}" fill="${BRAND.yellowLight}" font-size="18" font-weight="900" letter-spacing="3">${escapeXml(scene.eyebrow.toUpperCase())}</text>
            ${textBlock({
                text: scene.title,
                x: copyX,
                y: titleY,
                size: isTall ? 52 : 58,
                color: BRAND.creme,
                weight: 900,
                maxChars: titleMax,
                lineGap: isTall ? 60 : 66
            })}
            ${textBlock({
                text: scene.body,
                x: copyX,
                y: isTall ? 430 : 455,
                size: 22,
                color: BRAND.grayText,
                weight: 650,
                maxChars: bodyMax,
                lineGap: 34
            })}
            ${pill({
                x: copyX,
                y: isTall ? 660 : 655,
                width: isTall ? 260 : 300,
                label: 'keymoji.wtf',
                fill: BRAND.yellow
            })}
            <text x="${copyX}" y="${isTall ? 765 : 730}" fill="rgba(254,254,250,0.54)" font-size="16" font-weight="700">Secure emoji passwords. Generated locally.</text>
            <g transform="scale(${uiScale})">
                ${browserMockup(scene, logoDataUri)}
            </g>
        </svg>
    `;
}

function renderPromoSvg({ width, height, type, logoDataUri }) {
    const isMarquee = type === 'marquee';
    const titleSize = isMarquee ? 68 : 32;
    const copyX = isMarquee ? 116 : 34;
    const title = isMarquee
        ? 'Emoji passwords in your browser'
        : 'Keymoji for your browser';
    const subtitle = isMarquee
        ? 'Generate locally. Insert only after confirmation. No generated Keymojis on servers.'
        : 'Local, private, memorable.';

    return `
        <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <linearGradient id="bg" x1="0%" x2="100%" y1="0%" y2="100%">
                    <stop offset="0%" stop-color="#101f34" />
                    <stop offset="100%" stop-color="#0a1726" />
                </linearGradient>
            </defs>
            <rect width="100%" height="100%" fill="url(#bg)" />
            <circle cx="${width - 120}" cy="${isMarquee ? 80 : 38}" r="${isMarquee ? 300 : 130}" fill="${BRAND.yellowLight}" opacity="0.12" />
            <image x="${copyX}" y="${isMarquee ? 92 : 32}" width="${isMarquee ? 92 : 54}" height="${isMarquee ? 92 : 54}" href="${logoDataUri}" />
            <text x="${copyX}" y="${isMarquee ? 246 : 124}" fill="${BRAND.yellowLight}" font-size="${isMarquee ? 20 : 13}" font-weight="900" letter-spacing="${isMarquee ? 4 : 2}">KEYMOJI EXTENSION</text>
            ${textBlock({
                text: title,
                x: copyX,
                y: isMarquee ? 330 : 164,
                size: titleSize,
                color: BRAND.creme,
                weight: 900,
                maxChars: isMarquee ? 38 : 22,
                lineGap: titleSize + 8
            })}
            ${textBlock({
                text: subtitle,
                x: copyX,
                y: isMarquee ? 438 : 224,
                size: isMarquee ? 24 : 15,
                color: BRAND.grayText,
                weight: 700,
                maxChars: isMarquee ? 74 : 26,
                lineGap: isMarquee ? 34 : 20
            })}
            ${isMarquee ? popupMockup(936, 72, 0.86, logoDataUri) : ''}
        </svg>
    `;
}

async function writePng(filePath, svg) {
    ensureDir(path.dirname(filePath));
    await sharp(Buffer.from(svg)).png().toFile(filePath);
    console.log(`Created ${path.relative(rootDir, filePath)}`);
}

async function generate() {
    const logoDataUri = readLogoDataUri();
    ensureDir(outputDir);

    for (const target of exportTargets) {
        for (const [index, scene] of target.scenes.entries()) {
            const fileName = `${String(index + 1).padStart(2, '0')}-${scene.id}-${target.width}x${target.height}.png`;
            const filePath = path.join(outputDir, target.store, fileName);
            const svg = renderScreenshotSvg(
                scene,
                target.width,
                target.height,
                logoDataUri
            );
            await writePng(filePath, svg);
        }
    }

    await writePng(
        path.join(outputDir, 'promo', 'chrome-small-promo-tile-440x280.png'),
        renderPromoSvg({
            width: 440,
            height: 280,
            type: 'small',
            logoDataUri
        })
    );
    await writePng(
        path.join(outputDir, 'promo', 'chrome-marquee-promo-tile-1400x560.png'),
        renderPromoSvg({
            width: 1400,
            height: 560,
            type: 'marquee',
            logoDataUri
        })
    );

    const manifest = {
        generatedAt: new Date().toISOString(),
        source: 'scripts/generate-extension-store-assets.js',
        stores: {
            chrome: {
                screenshotSize: '1280x800',
                maxScreenshots: 5,
                directory: 'store-assets/extension/chrome'
            },
            edge: {
                screenshotSize: '1280x800',
                maxScreenshots: 6,
                directory: 'store-assets/extension/edge'
            },
            firefox: {
                screenshotSize: '1200x900',
                ratio: '4:3',
                directory: 'store-assets/extension/firefox'
            },
            promo: {
                files: [
                    'chrome-small-promo-tile-440x280.png',
                    'chrome-marquee-promo-tile-1400x560.png'
                ],
                directory: 'store-assets/extension/promo'
            }
        }
    };

    fs.writeFileSync(
        path.join(outputDir, 'asset-manifest.json'),
        `${JSON.stringify(manifest, null, 4)}\n`
    );
}

generate().catch(error => {
    console.error(error);
    process.exit(1);
});
