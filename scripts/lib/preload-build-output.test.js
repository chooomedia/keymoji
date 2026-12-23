// Build-Output-Test für Paket B (22.12.2026): jeder gebaute Routentyp trägt
// genau einen Pre-Screen (#preload-screen) mit kritischem CSS im Head, keine
// nackten Alt-Marker (#static-seo-content, #static-loading-screen). Der Test
// läuft nur, wenn build/ existiert (nach npm run build); sonst skipped er.
'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { extractCriticalCss } = require('./loader-ssr');
const { themeBootScriptTag, THEME_BOOT_JS } = require('./theme-boot');

const BUILD_DIR = path.join(__dirname, '../../build');
const hasBuild = fs.existsSync(path.join(BUILD_DIR, 'index.html'));

const PAGES = [
    'index.html',
    'de/index.html',
    'legal/index.html',
    'blog/index.html',
    'blog/emoji-passwords/index.html',
    'author/christopher-matt/index.html',
    'contact/index.html'
];

test('Build-Output: Pro Seite genau ein Pre-Screen, kein Alt-Marker, kritisches CSS im Head', { skip: !hasBuild && 'build/ fehlt (npm run build zuerst)' }, () => {
    for (const rel of PAGES) {
        const file = path.join(BUILD_DIR, rel);
        assert.ok(fs.existsSync(file), `${rel} fehlt im Build`);
        const html = fs.readFileSync(file, 'utf8');

        assert.strictEqual(
            html.split('id="preload-screen"').length - 1,
            1,
            `${rel}: erwartet genau einen #preload-screen`
        );
        assert.strictEqual(
            html.split('id="preload-loader"').length - 1,
            1,
            `${rel}: erwartet genau eine #preload-loader`
        );
        assert.ok(
            !html.includes('id="static-seo-content"'),
            `${rel}: nackter #static-seo-content-Block vorhanden`
        );
        assert.ok(
            !html.includes('id="static-loading-screen"'),
            `${rel}: alter #static-loading-screen-Spinner vorhanden`
        );
        const head = html.slice(0, html.indexOf('</head>'));
        assert.ok(
            head.includes('@keyframes spin'),
            `${rel}: kritisches CSS fehlt im Head`
        );
        assert.ok(
            head.includes(extractCriticalCss(BUILD_DIR).slice(0, 80)),
            `${rel}: CRITICAL_CSS unvollständig im Head`
        );
    }
});

test('Build-Output: Blog-Index hat gefüllten Pre-Screen-Slot und Prerender-Block', { skip: !hasBuild && 'build/ fehlt (npm run build zuerst)' }, () => {
    const html = fs.readFileSync(path.join(BUILD_DIR, 'blog', 'index.html'), 'utf8');
    const slot = html.match(/<div id="preload-content">([\s\S]*?)<\/div>/);
    assert.ok(slot, 'Blog-Index ohne #preload-content');
    assert.ok(
        slot[1].includes('<ul class="km-plain">') || slot[1].includes('No articles published yet'),
        'Blog-Index-Slot ist leer (weder Liste noch Hinweis)'
    );
    assert.ok(html.includes('id="blog-prerender"'), 'Blog-Index ohne #blog-prerender (#59-Vertrag)');
});

// Step 1b (22.12.2026): Theme-Boot-Script als erstes Element in jedem <head>,
// genau einmal - sonst flackert hell für Dark-Nutzer vor dem ersten Paint.
test('Build-Output: Theme-Boot-Script ganz oben im Head, genau einmal', { skip: !hasBuild && 'build/ fehlt (npm run build zuerst)' }, () => {
    for (const rel of PAGES) {
        const html = fs.readFileSync(path.join(BUILD_DIR, rel), 'utf8');
        assert.strictEqual(
            html.split(THEME_BOOT_JS).length - 1,
            1,
            `${rel}: Theme-Boot-Script nicht genau einmal vorhanden`
        );
        const headStart = html.indexOf('<head>');
        assert.ok(headStart >= 0, `${rel}: kein <head>`);
        const afterHead = html.slice(headStart + '<head>'.length);
        assert.ok(
            /^\s*<script>\(function\(\)\{try\{/.test(afterHead),
            `${rel}: Theme-Boot-Script steht nicht direkt nach <head>`
        );
        assert.ok(
            afterHead.startsWith('\n    ' + themeBootScriptTag()),
            `${rel}: Theme-Boot-Script-Tags weichen von scripts/lib/theme-boot.js ab`
        );
    }
});

test('Build-Output: Startseite hat Fakten/FAQ aus seoMeta im Pre-Screen', { skip: !hasBuild && 'build/ fehlt (npm run build zuerst)' }, () => {
    const html = fs.readFileSync(path.join(BUILD_DIR, 'index.html'), 'utf8');
    assert.ok(html.includes('<dt>What is Keymoji?</dt>'), 'Startseite ohne FAQ-Eintrag im Pre-Screen');
    // injectHomeSchema ersetzt den Marker durch das JSON-LD-Script; das
    // FAQPage-Gram muss im Head stehen.
    assert.ok(html.includes('FAQPage'), 'Home-Schema (FAQPage) fehlt in build/index.html');
});