// scripts/lib/extension-core.test.js
// Unit tests for Keymoji browser extension core modules (Increment 1):
// - Unbiased Web Crypto emoji & passphrase generation
// - UTF-16 / UTF-8 byte-length accounting & ASCII-only passphrase guarantee
// - Hostname normalization & Feature B strict "No-Store" domain ruleset
// - Clipboard auto-clear digest & timer safety
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const EXT_CORE_DIR = path.join(__dirname, '..', '..', 'src', 'extension', 'core');

function createTsLoader(overrides = {}) {
    const cache = new Map();

    function loadModule(absPath) {
        if (cache.has(absPath)) {
            return cache.get(absPath).exports;
        }

        if (absPath.endsWith('.json')) {
            const parsed = JSON.parse(fs.readFileSync(absPath, 'utf8'));
            cache.set(absPath, { exports: parsed });
            return parsed;
        }

        const source = fs.readFileSync(absPath, 'utf8');
        const transpiled = ts.transpileModule(source, {
            compilerOptions: {
                module: ts.ModuleKind.CommonJS,
                target: ts.ScriptTarget.ES2020,
                esModuleInterop: true,
                resolveJsonModule: true
            },
            fileName: absPath
        });

        const mod = { exports: {} };
        cache.set(absPath, mod);

        const localRequire = specifier => {
            if (specifier.startsWith('.')) {
                const base = path.resolve(path.dirname(absPath), specifier);
                for (const candidate of [base, `${base}.ts`, `${base}.js`, `${base}.json`]) {
                    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
                        return loadModule(candidate);
                    }
                }
            }
            return require(specifier);
        };

        const sandbox = {
            ...globalThis,
            ...overrides,
            require: localRequire,
            module: mod,
            exports: mod.exports,
            __filename: absPath,
            __dirname: path.dirname(absPath),
            crypto: globalThis.crypto,
            TextEncoder: globalThis.TextEncoder,
            URL: globalThis.URL,
            setTimeout: globalThis.setTimeout,
            clearTimeout: globalThis.clearTimeout
        };
        sandbox.globalThis = sandbox;

        vm.runInNewContext(transpiled.outputText, sandbox, { filename: absPath });
        return mod.exports;
    }

    return loadModule;
}

test('browserApi: normalizeHostname strips path/query/port and rejects non-http(s)', () => {
    const load = createTsLoader();
    const { normalizeHostname } = load(path.join(EXT_CORE_DIR, 'browserApi.ts'));

    assert.equal(normalizeHostname('https://Login.Example.COM:8443/auth?next=/home#top'), 'login.example.com');
    assert.equal(normalizeHostname('sub.bank.ch'), 'sub.bank.ch');
    assert.equal(normalizeHostname('chrome://extensions'), null);
    assert.equal(normalizeHostname('about:debugging'), null);
    assert.equal(normalizeHostname('javascript:alert(1)'), null);
    assert.equal(normalizeHostname(''), null);
});

test('emojiGenerator: generates unique emojis with separator and accurate UTF-16/UTF-8 lengths', () => {
    const load = createTsLoader();
    const { generateKeymoji } = load(path.join(EXT_CORE_DIR, 'emojiGenerator.ts'));

    const res = generateKeymoji(6, '-');
    assert.equal(res.level, 6);
    assert.equal(res.emojis.length, 6);
    assert.equal(new Set(res.emojis).size, 6);
    assert.equal(res.separator, '-');
    assert.equal(res.utf16Length, res.value.length);
    assert.equal(res.utf8ByteLength, Buffer.byteLength(res.value, 'utf8'));
    assert.ok(res.utf8ByteLength >= res.utf16Length);
});

test('passphraseGenerator: outputs strictly ASCII passphrases and respects maxLength', () => {
    const load = createTsLoader();
    const { generatePassphrase } = load(path.join(EXT_CORE_DIR, 'passphraseGenerator.ts'));

    const standard = generatePassphrase({ wordCount: 4, separator: '-', capitalize: true, includeDigit: true });
    assert.match(standard.value, /^[A-Za-z0-9-]+$/);
    assert.equal(standard.wordCount, 4);
    assert.ok(standard.estimatedEntropyBits >= 35);

    const tight = generatePassphrase({ wordCount: 5, separator: '-', maxLength: 16 });
    assert.match(tight.value, /^[A-Za-z0-9-]+$/);
    assert.ok(tight.value.length <= 16, `Expected <=16 chars, got ${tight.value.length}`);
});

test('domainRules: strict no-store sanitizer strips passwords/URLs and enforces 200-domain LRU cap', async () => {
    const store = {};
    const mockBrowser = {
        storage: {
            local: {
                async get(keys) {
                    const out = {};
                    for (const k of keys) out[k] = store[k];
                    return out;
                },
                async set(items) {
                    Object.assign(store, items);
                },
                async remove(keys) {
                    for (const k of keys) delete store[k];
                }
            }
        }
    };

    const load = createTsLoader({ browser: mockBrowser });
    const domainRules = load(path.join(EXT_CORE_DIR, 'domainRules.ts'));

    const saved = await domainRules.saveDomainRule('https://App.Bank.CH/login?token=secret', {
        mode: 'passphrase',
        length: 5,
        separator: '-',
        policyPreset: 'ascii-passphrase',
        password: 'MUST_NEVER_BE_STORED',
        generatedValue: '🔑🔥🚀',
        url: 'https://app.bank.ch/login'
    });

    assert.equal(saved.mode, 'passphrase');
    assert.equal(saved.length, 5);
    assert.equal('password' in saved, false);
    assert.equal('generatedValue' in saved, false);
    assert.equal('url' in saved, false);

    // Raw storage must hold normalized hostname key only and zero secret keys
    const rawMap = store[domainRules.DOMAIN_RULES_STORAGE_KEY];
    assert.deepEqual(Object.keys(rawMap), ['app.bank.ch']);
    assert.equal(JSON.stringify(rawMap).includes('MUST_NEVER_BE_STORED'), false);
    assert.equal(JSON.stringify(rawMap).includes('token=secret'), false);

    // LRU cap test (210 entries -> capped to 200 keeping newest)
    const oversized = {};
    for (let i = 0; i < 210; i += 1) {
        oversized[`site-${i}.example.com`] = {
            mode: 'emoji',
            length: 6,
            updatedAt: 1000 + i
        };
    }
    const capped = domainRules.sanitizeDomainRulesMap(oversized);
    assert.equal(Object.keys(capped).length, 200);
    assert.equal('site-209.example.com' in capped, true);
    assert.equal('site-0.example.com' in capped, false);

    await domainRules.deleteDomainRule('app.bank.ch');
    assert.equal(await domainRules.getDomainRule('app.bank.ch'), null);
});

test('clipboardGuard: computes SHA-256 digest and clears clipboard cleanly when focused', async () => {
    let clipboardText = '';
    let clearedCallbackCount = 0;

    const load = createTsLoader({
        navigator: {
            clipboard: {
                async writeText(text) {
                    clipboardText = text;
                },
                async readText() {
                    return clipboardText;
                }
            }
        },
        document: {
            hasFocus() {
                return true;
            }
        }
    });

    const { copyTextWithAutoClear, cancelClipboardAutoClear, sha256Hex } = load(
        path.join(EXT_CORE_DIR, 'clipboardGuard.ts')
    );

    const hash = await sha256Hex('test-secret');
    assert.match(hash, /^[0-9a-f]{64}$/);

    const outcome = await copyTextWithAutoClear('🔑🔥✨', 30, {
        onCleared: () => {
            clearedCallbackCount += 1;
        }
    });
    assert.equal(outcome.copied, true);
    assert.equal(outcome.scheduledClearSeconds, 30);
    assert.equal(clipboardText, '🔑🔥✨');

    cancelClipboardAutoClear();
    assert.equal(clearedCallbackCount, 0);
});
