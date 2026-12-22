// Unit-Test für das Theme-Boot-Script (Step 1b, 22.12.2026): die generierte
// Zeile wird in einer vm-Sandbox gegen die Entscheidungs-Tabelle der App
// geprüft (userSettingsStore.js:253-268, appStores.ts:576-595) plus Key-
// Parität gegen src/config/storage.js.
'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { THEME_BOOT_JS, THEME_KEY, DARK_MODE_KEY, themeBootScriptTag } = require('./theme-boot');

// Führt THEME_BOOT_JS in einer Sandbox aus und liefert true, wenn die
// Klasse "dark" gesetzt wurde. storage: Map für localStorage, systemDark:
// Antwort von matchMedia, throwOnGet: localStorage.getItem wirft (Private Mode).
function runBoot({ storage = {}, systemDark = false, throwOnGet = false } = {}) {
    const added = [];
    const sandbox = {
        window: {
            matchMedia: (query) => {
                assert.strictEqual(query, '(prefers-color-scheme: dark)');
                return { matches: systemDark };
            }
        },
        document: {
            documentElement: {
                classList: { add: (cls) => added.push(cls) }
            }
        },
        JSON,
        localStorage: {
            getItem: (key) => {
                if (throwOnGet) throw new Error('SecurityError');
                return key in storage ? storage[key] : null;
            }
        }
    };
    vm.createContext(sandbox);
    vm.runInContext(THEME_BOOT_JS, sandbox);
    return { dark: added.includes('dark'), added };
}

const j = (v) => JSON.stringify(v);

test('theme-boot: keymoji_theme dark gewinnt über alles', () => {
    assert.strictEqual(runBoot({ storage: { [THEME_KEY]: j('dark') }, systemDark: false }).dark, true);
    assert.strictEqual(runBoot({ storage: { [THEME_KEY]: j('dark'), [DARK_MODE_KEY]: j(false) } }).dark, true);
});

test('theme-boot: keymoji_theme light gewinnt über gespeichertes darkMode', () => {
    assert.strictEqual(
        runBoot({ storage: { [THEME_KEY]: j('light'), [DARK_MODE_KEY]: j(true) }, systemDark: true }).dark,
        false
    );
});

test('theme-boot: auto folgt gespeichertem darkMode (schlägt System)', () => {
    assert.strictEqual(
        runBoot({ storage: { [THEME_KEY]: j('auto'), [DARK_MODE_KEY]: j(true) }, systemDark: false }).dark,
        true
    );
    assert.strictEqual(
        runBoot({ storage: { [THEME_KEY]: j('auto'), [DARK_MODE_KEY]: j(false) }, systemDark: true }).dark,
        false
    );
});

test('theme-boot: fehlend/ungültig ohne darkMode folgt prefers-color-scheme', () => {
    assert.strictEqual(runBoot({ systemDark: true }).dark, true);
    assert.strictEqual(runBoot({ systemDark: false }).dark, false);
    assert.strictEqual(
        runBoot({ storage: { [THEME_KEY]: j('system') }, systemDark: true }).dark,
        true
    );
    assert.strictEqual(
        runBoot({ storage: { [THEME_KEY]: j(42) }, systemDark: false }).dark,
        false
    );
});

test('theme-boot: darkMode als Nicht-Boolean wird ignoriert (System zählt)', () => {
    assert.strictEqual(
        runBoot({ storage: { [THEME_KEY]: j('auto'), [DARK_MODE_KEY]: j('yes') }, systemDark: true }).dark,
        true
    );
});

// Blockierter Storage (Private Mode): storageHelpers.get der App gibt in dem
// Fall ebenfalls null zurück und darkMode fällt auf das System zurück
// (appStores.ts:582-594) - das Boot-Script muss gleich reagieren, ohne zu
// werfen.
test('theme-boot: blockierter localStorage wirft nicht und folgt dem System', () => {
    const dark = runBoot({ throwOnGet: true, systemDark: true });
    assert.strictEqual(dark.dark, true);
    assert.deepStrictEqual(dark.added, ['dark']);
    const light = runBoot({ throwOnGet: true, systemDark: false });
    assert.strictEqual(light.dark, false);
    assert.deepStrictEqual(light.added, []);
});

test('theme-boot: Key-Parität gegen src/config/storage.js', () => {
    const storageSrc = fs.readFileSync(
        path.join(__dirname, '../../src/config/storage.js'),
        'utf8'
    );
    assert.ok(
        storageSrc.includes(`THEME: '${THEME_KEY}'`),
        `storage.js kennt THEME: '${THEME_KEY}' nicht (wörtlich)`
    );
    assert.ok(
        storageSrc.includes(`DARK_MODE: '${DARK_MODE_KEY}'`),
        `storage.js kennt DARK_MODE: '${DARK_MODE_KEY}' nicht (wörtlich)`
    );
});

test('theme-boot: Tag ist blockierend, einzeilig, ohne src-Attribut', () => {
    const tag = themeBootScriptTag();
    assert.ok(tag.startsWith('<script>'), 'Tag beginnt nicht mit <script>');
    assert.ok(tag.endsWith('</script>'), 'Tag endet nicht mit </script>');
    assert.ok(!tag.includes('src='), 'Tag darf kein src-Attribut tragen');
    assert.ok(!tag.includes('defer') && !tag.includes('async'), 'Tag muss blockierend sein');
    assert.ok(!THEME_BOOT_JS.includes('\n'), 'Script muss einzeilig bleiben (Hash-Stabilität)');
    assert.ok(!THEME_BOOT_JS.includes('</script'), 'Script darf kein </script enthalten');
});