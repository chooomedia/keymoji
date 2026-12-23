// Regressionstest für den einzigen Pre-Screen (Paket B, 22.12.2026).
// Prüft den Builder (genau ein Container, aria-Attribute, Content-Slot) und
// das kritische CSS (Dark-Mode-Override, prefers-reduced-motion, keine Skripte).
'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { CRITICAL_CSS, renderPreloadScreen } = require('./preload-screen');

test('renderPreloadScreen: genau ein Container mit Loader-Zone und Content-Slot', () => {
    const html = renderPreloadScreen('<p>Hallo</p>');
    assert.strictEqual(html.split('id="preload-screen"').length - 1, 1);
    assert.strictEqual(html.split('id="preload-loader"').length - 1, 1);
    assert.strictEqual(html.split('id="preload-content"').length - 1, 1);
    assert.ok(html.includes('aria-busy="true"'), 'aria-busy fehlt am Container');
    assert.ok(html.includes('role="status"'), 'role=status fehlt an der Loader-Zone');
    assert.ok(html.includes('aria-live="polite"'), 'aria-live fehlt an der Loader-Zone');
    assert.ok(html.includes('<p>Hallo</p>'), 'Content-HTML fehlt im Slot');
    assert.ok(!/<script/i.test(html), 'Pre-Screen darf keine Skripte enthalten (CSP)');
});

test('renderPreloadScreen: leerer Content bleibt ein gültiger Container', () => {
    const html = renderPreloadScreen('');
    assert.ok(html.includes('id="preload-screen"'));
    assert.ok(html.includes('id="preload-loader"'));
    assert.ok(html.includes('id="preload-content"'));
    const open = (html.match(/<div\b/g) || []).length;
    const close = (html.match(/<\/div>/g) || []).length;
    assert.strictEqual(open, close, 'div-Tag ist unausgeglichen');
});

test('CRITICAL_CSS: Dark-Mode, reduzierte Bewegung und Scoping', () => {
    assert.ok(CRITICAL_CSS.includes('html.dark{'), 'html.dark-Override fehlt');
    assert.ok(
        CRITICAL_CSS.includes('@media (prefers-reduced-motion:reduce)'),
        'prefers-reduced-motion fehlt'
    );
    assert.ok(CRITICAL_CSS.includes('#preload-screen{'), 'Container-Regel fehlt');
    assert.ok(CRITICAL_CSS.includes('@keyframes km-spin'), 'Spinner-Keyframe fehlt');
    // Selektoren dürfen nur den Pre-Screen treffen, nicht das App-DOM.
    for (const selector of CRITICAL_CSS.match(/^[^{]+(?=\{)/gm) || []) {
        const trimmed = selector.trim();
        if (trimmed.startsWith('@') || trimmed.startsWith(':root') || trimmed.startsWith('html.dark')) {
            continue;
        }
        assert.ok(
            trimmed.startsWith('#preload-'),
            `Selektor ist nicht auf den Pre-Screen begrenzt: ${trimmed}`
        );
    }
});