// Tests für den einzigen Loader (Phase 3, 22.12.2026):
// 1. SSR-Markup: Container, a11y-Attribute, Fakten-Slot, compact-Modus.
// 2. Komponente ohne Debug-Monkey-Patching (Phase 3 hat es entfernt).
// 3. Critical CSS aus dem Build: jede Klasse des Komponenten-Markups hat eine
//    Regel (inkl. dark:/md:-Varianten), Preflight-Universalregel (Spinner-Ring
//    sonst unsichtbar) und Keyframes; der Spinner-Ring ist im statischen
//    Render sichtbar (Breite, Höhe, Border-Breite, Border-Farbe, Keyframe).
// Teil 3 läuft nur, wenn build/ existiert (Muster: preload-build-output.test.js).
'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { renderLoader, renderPreloadShell, extractCriticalCss } = require('./loader-ssr');

const BUILD_DIR = path.join(__dirname, '../../build');
const hasBuild = fs.existsSync(path.join(BUILD_DIR, 'index.html'));
const COMPONENT_SRC = fs.readFileSync(
    path.join(__dirname, '../../src/components/UI/LoadingScreen.svelte'),
    'utf8'
);

test('Loader-SSR: genau ein Container mit Loader-Zone, a11y und Fakten-Slot', () => {
    const html = renderPreloadShell('<p>Fakten</p>', { message: 'Initializing Keymoji...' });
    assert.strictEqual(html.split('id="preload-screen"').length - 1, 1);
    assert.ok(html.includes('aria-busy="true"'), 'Container ohne aria-busy');
    assert.ok(html.includes('role="status"'), 'Loader-Zone ohne role=status');
    assert.ok(html.includes('aria-live="polite"'), 'Loader-Zone ohne aria-live');
    assert.ok(html.includes('Fakten'), 'Fakten-Slot fehlt');
    assert.ok(html.includes('/images/keymoji-logo-11-2023-simple.png'), 'Logo fehlt');
    assert.ok(html.includes('animate-spin'), 'Spinner fehlt');
    assert.ok(html.includes('Initializing Keymoji...'), 'message-Prop ignored');
});

test('Loader-SSR: leerer Fakten-Slot bleibt als Slot im Markup stehen', () => {
    // generate-blog-static.js befüllt den leeren Slot per Regex; :empty blendet
    // ihn optisch aus (src/index.css).
    const html = renderPreloadShell('');
    assert.ok(html.includes('<div id="preload-content"></div>'), 'leerer Slot fehlt');
});

test('Loader-SSR: compact-Modus ohne Fakten-Slot', () => {
    const html = renderLoader({ compact: true, factsHtml: '<p>Fakten</p>' });
    assert.ok(!html.includes('preload-content'), 'compact-Modus rendert den Slot trotzdem');
    assert.ok(!html.includes('Fakten'), 'compact-Modus zeigt Fakten');
    assert.ok(html.includes('animate-spin'), 'compact-Modus ohne Loader-Zone?');
});

test('Komponente: keine toten TW3-Tokens (Seiten-Borderfarben)', () => {
    // Tailwind 2.2.19 registriert im borderColor-Plugin nur border (nicht
    // border-t/r/b/l/x/y); solche Tokens erzeugen keine Regel und wären
    // tote Klassen (Befund 22.12.2026: border-t-yellow-500 im Live-CSS 0x).
    assert.ok(
        !/class="[^"]*\bborder-[trblxy]-[a-z]/.test(COMPONENT_SRC),
        'Seiten-Border-Farbtoken im Komponenten-Markup (in TW 2.2.19 tot)'
    );
});

test('Komponente: kein Console-Monkey-Patching, kein Debug-Prop mehr', () => {
    assert.ok(!/console\.(error|warn)\s*=/.test(COMPONENT_SRC), 'console-Monkey-Patching zurückgekehrt');
    assert.ok(!/addEventListener\(\s*'(error|unhandledrejection)'/.test(COMPONENT_SRC), 'Error-Listener zurückgekehrt');
    assert.ok(!COMPONENT_SRC.includes('showDebugInfo'), 'showDebugInfo-Prop zurückgekehrt');
    assert.ok(!COMPONENT_SRC.includes('copyDebugInfo'), 'copyDebugInfo zurückgekehrt');
});

function usedClasses() {
    const used = new Set();
    for (const match of renderLoader({}).matchAll(/class="([^"]*)"/g)) {
        for (const token of match[1].split(/\s+/)) if (token) used.add(token);
    }
    return [...used];
}

test('Critical CSS: jede Klasse des Komponenten-Markups hat eine Regel', { skip: !hasBuild && 'build/ fehlt (npm run build zuerst)' }, () => {
    const css = extractCriticalCss(BUILD_DIR);
    assert.ok(css.length > 500, 'kritisches CSS suspiciously klein');
    for (const cls of usedClasses()) {
        const escaped = cls.replace(/:/g, '\\:');
        const present = css.includes('.' + cls + '{') || css.includes('.' + cls + ':') || css.includes('.' + escaped + '{') || css.includes('.' + escaped + ':') || css.includes('.' + escaped + ',') || css.includes('.' + escaped + ' ');
        assert.ok(present, `Klasse ${cls} ohne Regel im kritischen CSS`);
    }
});

test('Critical CSS: Preflight-Regel und Spinner-Ring sichtbar im statischen Render', { skip: !hasBuild && 'build/ fehlt (npm run build zuerst)' }, () => {
    const css = extractCriticalCss(BUILD_DIR);
    // Preflight: border-style solid auf * - ohne sie hat der Ring keine Kontur.
    assert.ok(/border[^;}]*solid/.test(css), 'Preflight-Universalregel (border solid) fehlt');
    // Ring: Breite/Höhe/Border-Breite/Border-Farbe/Keyframe.
    assert.ok(/\.w-12\{[^}]*3rem/.test(css), 'Spinner-Breite fehlt');
    assert.ok(/\.h-12\{[^}]*3rem/.test(css), 'Spinner-Höhe fehlt');
    assert.ok(/\.border-4\{[^}]*4px/.test(css), 'Spinner-Border-Breite fehlt');
    assert.ok(/\.border-yellow-200[,{]/.test(css), 'Spinner-Track-Farbe fehlt');
    assert.ok(/\.rounded-full\{[^}]*9999px/.test(css), 'Spinner-Radius fehlt');
    assert.ok(/@keyframes\s+spin\s*\{/.test(css), 'Spinner-Keyframe fehlt');
    assert.ok(/\.dark\\:border-yellow-900/.test(css), 'dark-Variante des Tracks fehlt');
    assert.ok(/prefers-reduced-motion/.test(css), 'reduced-motion-Regel fehlt');
});