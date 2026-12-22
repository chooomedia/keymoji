// Regressionstests für BlogLikeButton (Hotfix 21.12.2026:
// "$getPostLikes is not a store with a 'subscribe' method").
//
// 1. SSR-Render-Harness: Das Component wird mit svelte/compiler im SSR-Modus
//    kompiliert (Imports auf Stubs umgeschrieben) und mit einem Slug gerendert.
//    Der Original-Bug ($getPostLikes(slug) — Auto-Subscription auf eine
//    Factory-Funktion) wirft beim Rendern; der Fix rendert durch.
// 2. Meta-Test: Der Harness muss den Original-Bug werfen lassen — sonst
//    wäre Test 1 wertlos.
// 3. Codebase-Scan: Kein .svelte-File darf mit $ auf einen Store-Factory-
//    Aufruf zugreifen ($identifier()).
'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { compile } = require('svelte/compiler');

const REPO_ROOT = path.join(__dirname, '../..');
const COMPONENT_PATH = path.join(REPO_ROOT, 'src/components/Features/BlogLikeButton.svelte');
// Absolve Dateipfade, damit der compilierte Code im tmp-Verzeichnis die
// echten Pakete (svelte, svelte/internal) auflösen kann.
const SVELTE_INTERNAL_PATH = require.resolve('svelte/internal');
const SVELTE_PATH = require.resolve('svelte');

const STORE_STUB = [
    'export const blogLikesStore = { addLike: async () => ({ success: true, likes: 1, liked: true }) };',
    'export function getPostLikes() {',
    '    return { subscribe(run) { run({ liked: false, likes: 0 }); return () => {}; } };',
    '}'
].join('\n');

const PARTICLES_STUB = 'export default {};';

async function renderComponent(source, slug) {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'blog-like-button-'));
    fs.writeFileSync(path.join(tmpDir, 'store-stub.mjs'), STORE_STUB);
    fs.writeFileSync(path.join(tmpDir, 'particles-stub.mjs'), PARTICLES_STUB);

    const { js } = compile(source, { generate: 'ssr', dev: false });
    let code = js.code;
    // Import-Specifier auf die Stubs umschreiben (relativen Plichten im
    // tmp-Verzeichnis würden sonst nicht auflösen).
    code = code.replace(/(['"])\.\.\/\.\.\/stores\/blogLikesStore\1/g, "'./store-stub.mjs'");
    code = code.replace(/(['"])\.\/ButtonHeartParticles\.svelte\1/g, "'./particles-stub.mjs'");
    // svelte/svelte/internal auf absolute Pfade umbiegen (Node löst von
    // tmp-Orten keine node_modules-Pakete auf).
    code = code.replace(/(['"])svelte\/internal\1/g, `'${SVELTE_INTERNAL_PATH}'`);
    code = code.replace(/(['"])svelte\1/g, `'${SVELTE_PATH}'`);
    const componentPath = path.join(tmpDir, 'component.mjs');
    fs.writeFileSync(componentPath, code);

    const mod = await import(componentPath);
    const component = mod.default;
    assert.ok(component, 'compiliertes Modul exportiert keine Komponente');
    if (typeof component.render === 'function') {
        return component.render({ slug }).html;
    }
    // Fallback ohne .render-Methode: $$render direkt aufrufen.
    const result = { html: '', head: '', css: { code: '', map: null } };
    component.$$render(result, { slug }, {}, {});
    return result.html;
}

test('BlogLikeButton rendert mit Slug ohne Wurf (SSR)', async () => {
    const source = fs.readFileSync(COMPONENT_PATH, 'utf8');
    const html = await renderComponent(source, 'test-slug');
    assert.ok(html.includes('<button'), 'Button-Markup fehlt');
    assert.ok(
        html.includes('data-like-button-id="test-slug"'),
        'Slug wurde nicht als data-like-button-id gerendert'
    );
});

test('Harness erkennt den Original-Bug ($factory() Auto-Subscription wirft)', async () => {
    // Original-Fehlermuster aus BlogLikeButton.svelte (Stand vor dem Hotfix):
    // $getPostLikes(slug) mit getPostLikes als Factory-Funktion.
    const buggySource = [
        '<script>',
        '    export let slug;',
        '    function getPostLikes() { return "x"; }',
        '    $: likeStatus = $getPostLikes(slug);',
        '</script>',
        '<button>{likeStatus}</button>'
    ].join('\n');
    await assert.rejects(
        () => renderComponent(buggySource, 'test-slug'),
        /subscribe/,
        'Der Harness wirft nicht auf den Original-Bug — Test 1 wäre wertlos'
    );
});

test('kein .svelte-File nutzt $ auf einen Store-Factory-Aufruf', () => {
    const pattern = /\$[A-Za-z_][A-Za-z0-9_]*\s*\(/;
    // Svelte-Instanzmethoden sind keine Store-Factory-Aufrufe: Paket L
    // (22.12.2026) ruft particlesInstance.$destroy() auf, um die imperativ
    // gemountete Partikel-Ebene zu zerstören. Nur diese drei Namen sind
    // erlaubt; alles andere bleibt Befund.
    const ALLOWED_INSTANCE_METHODS = new Set(['$destroy', '$set', '$on']);
    const svelteFiles = [];
    (function walk(dir) {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
            const fullPath = path.join(dir, entry.name);
            if (entry.isDirectory()) walk(fullPath);
            else if (entry.isFile() && entry.name.endsWith('.svelte')) svelteFiles.push(fullPath);
        }
    })(path.join(REPO_ROOT, 'src'));

    const offenders = [];
    for (const file of svelteFiles) {
        // Kommentare rausfiltern: das dokumentierte Fehlermuster darf in
        // Kommentaren stehen (etwa im Hotfix-Hinweis von BlogLikeButton),
        // nur ausführbarer Code mit $factory() ist ein Befund.
        const content = fs
            .readFileSync(file, 'utf8')
            .replace(/\/\*[\s\S]*?\*\//g, '')
            .split('\n')
            .map(line => line.replace(/\/\/.*$/, ''))
            .join('\n');
        const match = content.match(pattern);
        if (match) {
            const name = match[0].replace(/\s*\($/, '');
            if (!ALLOWED_INSTANCE_METHODS.has(name)) {
                offenders.push(`${path.relative(REPO_ROOT, file)}: ${match[0]}`);
            }
        }
    }
    assert.deepStrictEqual(
        offenders,
        [],
        `Store-Factory-Aufrufe mit $-Präfix gefunden:\n${offenders.join('\n')}`
    );
});