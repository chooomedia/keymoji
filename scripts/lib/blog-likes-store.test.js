// Unit-Tests für blogLikesStore (Paket L, 22.12.2026).
//
// Präzedenz für den TS-Loader: scripts/check-types.js nutzt typescript
// transpileModule; hier wird .ts per require-Hook auf CommonJS transpiliert,
// damit `node --test` den Store ohne Bundler laden kann. import.meta (in
// src/config/storage.js hinter einem typeof-Guard) wird vor dem Compile
// ersetzt, sonst wäre es im CJS-Output ein Syntaxfehler.
'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const Module = require('module');
const ts = require('typescript');

const ROOT = path.join(__dirname, '..', '..');
const LIKES_KEY = 'keymoji_blog_likes';

// ---------------------------------------------------------------------------
// TS/ESM-Loader
// Webpack löst Importe ohne Extension auf; Node kann das nicht. Deshalb:
// - .ts und src/*.js (ESM-Syntax) werden per transpileModule auf CJS gesetzt,
// - fehlende Extensions werden über einen Resolve-Hook ergänzt (.ts/.js).
// node_modules (z. B. svelte/store) bleibt vom Default-Handler unberührt.
// ---------------------------------------------------------------------------
const SRC_DIR = path.join(ROOT, 'src');

function transpileToCjs(module, filename) {
    const source = fs.readFileSync(filename, 'utf8');
    const { outputText } = ts.transpileModule(source, {
        compilerOptions: {
            module: ts.ModuleKind.CommonJS,
            target: ts.ScriptTarget.ES2020,
            esModuleInterop: true
        },
        fileName: filename
    });
    // import.meta (storage.js, hinter typeof-Guard) ist im CJS-Output ein
    // Syntaxfehler; Ersatz ist inert, der Guard greift wie in production.
    module._compile(outputText.replace(/import\.meta/g, 'undefined'), filename);
}

Module._extensions['.ts'] = (module, filename) => transpileToCjs(module, filename);

const defaultJs = Module._extensions['.js'];
Module._extensions['.js'] = function (module, filename) {
    if (filename.startsWith(SRC_DIR + path.sep)) return transpileToCjs(module, filename);
    return defaultJs(module, filename);
};

const defaultResolve = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
    try {
        return defaultResolve.call(this, request, parent, ...rest);
    } catch (err) {
        if (request.startsWith('.') && parent && parent.filename) {
            for (const ext of ['.ts', '.js']) {
                try {
                    return defaultResolve.call(this, request + ext, parent, ...rest);
                } catch {
                    /* nächste Extension probieren */
                }
            }
        }
        throw err;
    }
};

// ---------------------------------------------------------------------------
// Globals-Stub
// ---------------------------------------------------------------------------
function freshStorage() {
    const store = new Map();
    return {
        getItem: (k) => (store.has(k) ? store.get(k) : null),
        setItem: (k, v) => store.set(k, String(v)),
        removeItem: (k) => store.delete(k),
        clear: () => store.clear(),
        key: (i) => [...store.keys()][i] ?? null,
        get length() {
            return store.size;
        }
    };
}

let fetchCalls = [];
let fetchHandler = null;

global.localStorage = freshStorage();
global.fetch = async (...args) => {
    fetchCalls.push(args);
    return fetchHandler(...args);
};

const { createBlogLikesStore } = require(path.join(ROOT, 'src/stores/blogLikesStore.ts'));

function jsonResponse(body, ok = true, status = 200) {
    return {
        ok,
        status,
        statusText: ok ? 'OK' : 'Server Error',
        text: async () => JSON.stringify(body),
        json: async () => body
    };
}

function reset(fetchImpl) {
    global.localStorage = freshStorage();
    fetchCalls = [];
    fetchHandler = fetchImpl;
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

test('Optimistic: Like ist vor der Antwort sichtbar (liked + Count +1)', async () => {
    reset(() => jsonResponse({ success: true, likes: 5 }));
    const store = createBlogLikesStore();
    await store.initialize();

    const pending = store.addLike('post-a', true);
    // Kein await: der optimistic-Update muss synchron im Store stehen.
    let status = store.getLikeStatus('post-a');
    assert.deepStrictEqual(status, { liked: true, likes: 1 }, 'optimistischer Zustand fehlt');
    assert.strictEqual(fetchCalls.length, 1, 'API-Call fehlt');

    await pending;
    status = store.getLikeStatus('post-a');
    assert.deepStrictEqual(status, { liked: true, likes: 5 }, 'Serverwert nicht übernommen');
});

test('Erfolg: Serverwert landet in State und Cache', async () => {
    reset(() => jsonResponse({ success: true, likes: 7 }));
    const store = createBlogLikesStore();
    await store.initialize();

    const result = await store.addLike('post-a', true);
    assert.strictEqual(result.success, true);
    assert.deepStrictEqual(store.getLikeStatus('post-a'), { liked: true, likes: 7 });

    const cache = JSON.parse(global.localStorage.getItem(LIKES_KEY) || '{}');
    assert.deepStrictEqual(cache['post-a'], { liked: true, likes: 7 }, 'Cache weicht vom Store ab');
});

test('Fehler: Rollback auf den Zustand vor dem Like, Cache folgt', async () => {
    reset(() => jsonResponse({ message: 'nope' }, false, 500));
    const store = createBlogLikesStore();
    await store.initialize();

    const result = await store.addLike('post-a', true);
    assert.strictEqual(result.success, false);
    assert.ok(result.error, 'Fehlermeldung fehlt');
    assert.deepStrictEqual(store.getLikeStatus('post-a'), { liked: false, likes: 0 }, 'kein Rollback');

    const cache = JSON.parse(global.localStorage.getItem(LIKES_KEY) || '{}');
    assert.strictEqual(cache['post-a'].liked, false, 'Cache liked nach Rollback falsch');
    assert.strictEqual(cache['post-a'].likes, 0, 'Cache likes nach Rollback falsch');
});

test('Fetch wirft: Rollback läuft ebenfalls', async () => {
    reset(() => {
        throw new Error('network down');
    });
    const store = createBlogLikesStore();
    await store.initialize();

    const result = await store.addLike('post-a', true);
    assert.strictEqual(result.success, false);
    assert.deepStrictEqual(store.getLikeStatus('post-a'), { liked: false, likes: 0 });
});

test('Doppelsklick und Klick im Liked-Zustand: abgewiesen, kein zweiter Fetch', async () => {
    reset(() => jsonResponse({ success: true, likes: 2 }));
    const store = createBlogLikesStore();
    await store.initialize();

    await store.addLike('post-a', true);
    const second = await store.addLike('post-a', true);
    assert.strictEqual(second.success, false);
    assert.strictEqual(second.error, 'Already liked');
    assert.strictEqual(fetchCalls.length, 1, 'zweiter API-Call trotz Liked-Zustand');
});

test('Cache-Eintrag mit likes > 0 und liked false ist likbar (Guard-Fix Paket L)', async () => {
    // Alter Guard (`current.likes > 0`) wies solche Einträge mit 'Already
    // liked' ab; Paket L (sperrt nur liked) lässt den Like zu.
    global.localStorage = freshStorage();
    global.localStorage.setItem(
        LIKES_KEY,
        JSON.stringify({ 'post-a': { liked: false, likes: 3 } })
    );
    fetchCalls = [];
    fetchHandler = () => jsonResponse({ success: true, likes: 4 });

    const store = createBlogLikesStore();
    await store.initialize();
    const result = await store.addLike('post-a', true);
    assert.strictEqual(result.success, true, 'Like wurde abgewiesen');
    assert.deepStrictEqual(store.getLikeStatus('post-a'), { liked: true, likes: 4 });
});

test('Ohne optimistic wird nichts vorbereitet und nichts zurückgerollt', async () => {
    reset(() => jsonResponse({ success: true, likes: 9 }, false, 500));
    const store = createBlogLikesStore();
    await store.initialize();

    const result = await store.addLike('post-a', false);
    assert.strictEqual(result.success, false);
    assert.deepStrictEqual(store.getLikeStatus('post-a'), { liked: false, likes: 0 }, 'Zustand unverändert');
});