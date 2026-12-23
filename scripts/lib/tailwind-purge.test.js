// Regressionstest für den Tailwind-2.2.19-Purge (Paket A der Roadmap, 22.12.2026).
//
// Hintergrund: tailwind.config.js nutzte TW3-Syntax (`content:`), die TW 2.2.19
// ignoriert - der Purge lief nie (styles.cc4b293c.css: 6.366.158 Bytes, 82,9 %
// der Klassen ungenutzt, Messung 21.12.2026). Der Fix stellt auf `purge:` um
// (tailwind.config.js) und gateet über TW_PURGE=1 (webpack/build.js), damit der
// Dev-Server (start.js) ungepurged bleibt.
//
// Zwei Gefahren bleiben beim Purge:
// 1. Der TW2-Default-Extractor (node_modules/tailwindcss/lib/lib/
//    purgeUnusedStyles.js:50-57) erfasst Svelte class:-Direktiven nicht:
//    `class:text-red-500={x}` wird als EIN Token gesehen (broad-Match mit
//    `={x}`, inner-Match mit `class:`-Präfix) - die Utility wäre tot. Die
//    Konfiguration ergänzt deshalb einen defaultExtractor, der die
//    Direktiven-Namen ohne Präfix liefert.
// 2. Klassen aus JS/TS-Tabellen (colorMap in sharedHelpers.ts) brauchen den
//    .ts-Glob - im alten TW3-Glob fehlte er.
//
// Der Test beweist:
// 1. Extraktor: jede class:-Direktive, jeder Tabellen-Token und jedes
//    extraClass-Literal kommt als Klassennamen aus dem Extraktor.
// 2. Gebaut: jede gesammelte Utility-Klasse hat einen Selektor im CSS.
// 3. Canary: .inset-m41 (eigene Theme-Utility, in keiner Quelle verwendet)
//    fehlt im gebauten CSS - der Purge hat tatsächlich gegriffen.
//
// Ohne Build (tests.yml: `node --test scripts/lib/*.test.js`, kein Build) wird
// Teil 2/3 übersprungen; build.yml führt den Test nach dem Produktions-Build
// aus (dort existiert build/static/css).
'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const CONFIG_PATH = path.join(ROOT, 'tailwind.config.js');
const CSS_DIR = path.join(ROOT, 'build', 'static', 'css');

const tailwindConfig = require(CONFIG_PATH);
const extractor =
    tailwindConfig.purge &&
    tailwindConfig.purge.options &&
    tailwindConfig.purge.options.defaultExtractor;

// ---------------------------------------------------------------------------
// Sammler
// ---------------------------------------------------------------------------

function collectFiles(dir, exts, out = []) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            collectFiles(full, exts, out);
        } else if (exts.some((ext) => entry.name.endsWith(ext))) {
            out.push(full);
        }
    }
    return out;
}

const SRC = path.join(ROOT, 'src');
const svelteFiles = collectFiles(SRC, ['.svelte']);
const codeFiles = collectFiles(SRC, ['.js', '.ts']);

// 1. class:-Direktiven aus allen .svelte-Dateien (Token ohne `class:`-Präfix)
const DIRECTIVE_RE = /class:([^\s<>"'`={}\[\]()]+)/g;
const directiveTokens = new Map(); // token -> erste Datei
for (const file of svelteFiles) {
    const source = fs.readFileSync(file, 'utf8');
    for (const match of source.matchAll(DIRECTIVE_RE)) {
        if (!directiveTokens.has(match[1])) directiveTokens.set(match[1], file);
    }
}

// 2. Klassen-Tabellen: die im Paket-Plan benannten Dateien. Quoted Strings
//    extrahieren, whitespace-getrennt, nur Tokens, die wie TW2-Utilities
//    aussehen. Objekt-Schlüssel ('default', 'sm', 'coming-soon', 'container')
//    fallen über die Stamm-Liste raus.
const TABLE_FILES = [
    'src/utils/sharedHelpers.ts',
    'src/components/Features/FeatureCard.svelte',
    'src/components/UI/ContextBadge.svelte',
    'src/components/UI/Checkbox.svelte',
    'src/components/UI/Toggle.svelte',
    'src/components/UI/ModularForm.svelte',
    'src/components/Features/AccountStatus.svelte',
    'src/components/UI/ContextMenu.svelte'
];

const UTILITY_STEMS = [
    'bg', 'text', 'border', 'from', 'to', 'via', 'ring', 'shadow', 'opacity',
    'h', 'w', 'min', 'max', 'p', 'px', 'py', 'pt', 'pr', 'pb', 'pl',
    'm', 'mx', 'my', 'mt', 'mr', 'mb', 'ml', 'rounded', 'font', 'leading',
    'tracking', 'scale', 'rotate', 'translate', 'skew', 'animate', 'duration',
    'ease', 'delay', 'space', 'gap', 'items', 'justify', 'self', 'content',
    'order', 'overflow', 'z', 'inset', 'top', 'right', 'bottom', 'left',
    'cursor', 'pointer', 'select', 'transition', 'transform', 'origin',
    'appearance', 'resize', 'whitespace', 'break', 'underline', 'overline',
    'line', 'list', 'align', 'object', 'fill', 'stroke', 'sr', 'divide',
    'placeholder', 'accent', 'caret', 'outline', 'decoration', 'backdrop'
];
const BARE_UTILITIES = new Set([
    'flex', 'grid', 'block', 'inline-block', 'inline', 'table', 'table-row',
    'table-cell', 'hidden', 'visible', 'invisible', 'static', 'fixed',
    'absolute', 'relative', 'sticky', 'isolate', 'contents',
    'truncate', 'uppercase', 'lowercase', 'capitalize', 'italic', 'ordinal',
    'antialiased', 'sr-only', 'not-sr-only'
]);

function stripVariants(token) {
    return token.replace(/^(?:[a-z-]+:)+/, '');
}

function isUtilityToken(token) {
    const base = stripVariants(token);
    if (BARE_UTILITIES.has(base)) return true;
    // Der Stamm braucht einen Wert: 'from-purple-100' ist eine Utility, nackte
    // Wörter wie 'from', 'top' oder 'bottom' (Objekt-Schlüssel in den Tabellen)
    // keine.
    return UTILITY_STEMS.some((stem) => base.startsWith(stem + '-'));
}

// TW3-Slash-Opacity (bg-red-500/50, dark:bg-aubergine-800/50): TW 2.2.19 im
// AOS-Modus generiert dafür keine Selektoren (verifiziert: kein einziger
// '/20'-Selektor im gebauten CSS VOR dem Purge). Vor und nach dem Purge
// identisch (tot) - kein Purge-Problem, eigener Befund wie prose/prose-gray/
// prose-invert (die @tailwindcss/typography bräuchten). Bruchteile wie
// translate-x-1/2 sind keine Farbtokens und fallen nicht darunter (TW2 kennt
// sie und generiert sie).
const TW3_SLASH_OPACITY_RE =
    /^(?:[a-z-]+:)*(?:bg|text|border|ring|via|from|to|placeholder|shadow|divide|accent|caret|fill|stroke|outline|decoration)-[\w-]+\/\d+$/;

// Willkürwerte (w-[28rem], top-[-4px]): nur per JIT generierbar. Der AOS-Modus
// in TW 2.2.19 erzeugt keine Selektoren (verifiziert: 0 Treffer im CSS vor UND
// nach dem Purge). Toter TW3-ism wie die Slash-Opacity.
const ARBITRARY_VALUE_RE = /\[/;
// Befund 22.12.2026 (Paket A): 9 Tabellen-Tokens sind Tot-Classes - sie kamen
// im finalen DOM der Vorher-Seite (unpurged Build, DOM-Scan über / /de/ /blog/
// /contact/ /legal/ /account/) nie vor undfehlten bereits im unpurged CSS:
// - Toggle colorMap: 9 der 17 Farb-Einträge (teal, emerald, cyan, lime, amber,
//   rose, violet, sky, slate) - gerendert wird nur der gelbe Pfad (color="yellow"
//   bzw. Default), 8 der übrigenutilities existieren im CSS, die 9 nicht.
//   Die Einträge zu entfernen ist ein eigener Aufräum-Schritt (kein Purge-Risiko).
// - ModularForm: disabled:opacity-50 / disabled:cursor-not-allowed (Variante
//   ':disabled' wird von TW 2.2.19 nicht generiert; disabled-Buttons tragen
//   stattdessen die klassischen opacity-/cursor-Klassen im class-String).
// - AccountStatus: border-yellow (ohne Scale-Zahl existiert die Utility nicht).
// - ContextMenu: min-w-48 (Spacing-Skala endet bei 64).
// Die Liste ist damit eine dokumentierte Ausnahme, keine Deklination: sie wird
// mit wachsender Codebasis bewusst gepflegt.
const DEAD_CLASS_EXACT = new Set([
    'text-md', // FeatureCard: weder TW2 noch TW3-Kennung
    'bg-teal-500', // Toggle colorMap (kein Aufrufer mit color="teal")
    'bg-emerald-500', // Toggle colorMap
    'bg-cyan-500', // Toggle colorMap
    'bg-lime-500', // Toggle colorMap
    'bg-amber-500', // Toggle colorMap
    'bg-rose-500', // Toggle colorMap
    'bg-violet-500', // Toggle colorMap
    'bg-sky-500', // Toggle colorMap
    'bg-slate-500', // Toggle colorMap (slate ist nicht TW2-Default)
    'disabled:opacity-50', // ModularForm
    'disabled:cursor-not-allowed', // ModularForm
    'border-yellow', // AccountStatus
    'min-w-48' // ContextMenu
]);

function isDeadTw3Ism(token) {
    return ARBITRARY_VALUE_RE.test(token) || DEAD_CLASS_EXACT.has(token);
}

const tableTokens = new Map(); // token -> Datei (rel)
for (const rel of TABLE_FILES) {
    const file = path.join(ROOT, rel);
    assert.ok(fs.existsSync(file), `Klassen-Tabelle fehlt: ${rel} (Testliste anpassen)`);
    const source = fs.readFileSync(file, 'utf8');
    const strings = source.match(/'[^']*'|"[^"]*"|`[^`]*`/g) || [];
    for (const quoted of strings) {
        for (const token of quoted.slice(1, -1).split(/\s+/)) {
            // Zeichenfilter: verschachtelte Quotes in Svelte-Ausdrücken liefern
            // sonst Müll-Tokens wie "py-2'}" (Klassennamen enthalten keine
            // Quotes oder Klammern).
            if (!token || !/^[A-Za-z0-9:/.#%_-]+$/.test(token)) continue;
            if (!isUtilityToken(token)) continue;
            if (TW3_SLASH_OPACITY_RE.test(token) || isDeadTw3Ism(token)) continue;
            if (!tableTokens.has(token)) tableTokens.set(token, rel);
        }
    }
}

// 3. extraClass-Literale an Call-Sites. Audit 22.12.2026: ExternalLinkIcon
//    bekommt an keiner Call-Site ein extraClass (StaticSection, UserSettings,
//    Modal, AccountManager nutzen den Default ''); Input erhält in
//    ContactForm.svelte ein leeres Literal. Der Test sammelt alle
//    extraClass="..."-Literale und fängt zukünftige Call-Sites automatisch.
const extraClassTokens = new Map(); // token -> Datei
for (const file of svelteFiles) {
    const source = fs.readFileSync(file, 'utf8');
    for (const match of source.matchAll(/extraClass="([^"]*)"/g)) {
        for (const token of match[1].split(/\s+/).filter(Boolean)) {
            if (!extraClassTokens.has(token)) extraClassTokens.set(token, file);
        }
    }
}

// ---------------------------------------------------------------------------
// Erwartete Menge (ohne Hooks und TW3-Slash-Tokens)
// ---------------------------------------------------------------------------

// Hooks ohne eigenen Utility-Selektor: Stil läuft über Compound-Selektoren bzw.
// JS-Klassenlogik. An authored CSS (Komponenten-<style>, index.css) greift der
// Purge strukturell nicht an: diese Blöcke haben keine Tailwind-Layer-Marker,
// purgeUnusedStyles.js:207 überspringt sie (mode 'layers' ohne Marker).
const NON_UTILITY_HOOKS = new Set([
    'active', // FixedMenu.svelte class:active - Navigations-Hook
    'announcement-progress-static' // AISetupBanner: .rainbow-chip.announcement-progress-static
]);

const expected = new Map(); // token -> { source, kind }
function addExpected(token, source, kind) {
    if (NON_UTILITY_HOOKS.has(token)) return;
    if (TW3_SLASH_OPACITY_RE.test(token) || isDeadTw3Ism(token)) return;
    if (!expected.has(token)) expected.set(token, { source, kind });
}
for (const [token, file] of directiveTokens) addExpected(token, file, 'class:-Direktive');
for (const [token, rel] of tableTokens) addExpected(token, path.join(ROOT, rel), 'Klassen-Tabelle');
for (const [token, file] of extraClassTokens) addExpected(token, file, 'extraClass');

// ---------------------------------------------------------------------------
// Paket L (22.12.2026): Willkür-Token-Verbot und benannte Selektoren
// ---------------------------------------------------------------------------

// TW 2.2.19 ohne JIT erzeugt für Willkürwerte (top-[-4px], w-[28rem]) keine
// Selektoren - die Klassen waren bis zu Paket L toter Markup. Der Lookahead
// prüft jetzt ganz src: ein utility-förmiger Token mit eckiger Klammer
// (Stamm aus UTILITY_STEMS, Boundary links, damit min-h-* nicht als h-*
// doppelt zählt) lässt den Test fehlschlagen. Kommentare zählen mit: die
// Umformulierung der Paket-L-Kommentare hält src sauber.
const ARBITRARY_SCAN_RE = new RegExp(
    `(?<![\\w-])(${UTILITY_STEMS.join('|')})-\\[[^\\]]*\\]`,
    'g'
);
const arbitraryFindings = [];
for (const file of [...svelteFiles, ...codeFiles, ...collectFiles(SRC, ['.css', '.html', '.json'])]) {
    const lines = fs.readFileSync(file, 'utf8').split('\n');
    lines.forEach((line, idx) => {
        for (const match of line.matchAll(ARBITRARY_SCAN_RE)) {
            arbitraryFindings.push(`${path.relative(ROOT, file)}:${idx + 1} ${match[0]}`);
        }
    });
}

// Benannte Ersetzungen (tailwind.config.js theme.extend) müssen als Selektor
// im gebauten CSS stehen; sonst wäre die Konvertierung ins Leere gelaufen.
const NAMED_TOKENS = [
    'z-heart',
    'z-headerBar',
    'z-headerBadge',
    'z-tooltip',
    // Nur die Varianten zählen: bare scale-102 nutzt kein Markup (der Build
    // erzeugt für ungenutzte Token keinen Selektor - korrektes Verhalten).
    'hover:scale-102',
    'focus:scale-102',
    'min-w-chart',
    'max-w-chart',
    'w-context',
    'min-w-badge',
    'text-badge',
    'text-infinity',
    'text-micro',
    'text-mini',
    'min-h-fallback',
    'min-h-chart',
    'shadow-hint-ring',
    'dark:shadow-hint-ring-dark',
    'shadow-demo-card',
    'dark:shadow-demo-card-dark'
];

// ---------------------------------------------------------------------------
// Gebautes CSS (falls vorhanden)
// ---------------------------------------------------------------------------

const cssAvailable = fs.existsSync(CSS_DIR);
const builtSelectors = new Set();
if (cssAvailable) {
    const css = fs
        .readdirSync(CSS_DIR)
        .filter((f) => f.endsWith('.css'))
        .map((f) => fs.readFileSync(path.join(CSS_DIR, f), 'utf8'))
        .join('\n');
    // Alle Klassenselektoren einsammeln und CSS-Escapes lösen (\: -> :, \/ -> /),
    // dann exakte Membership-Prüfung (kein Präfix-False-Positive wie
    // bg-yellow-50 inside bg-yellow-500).
    for (const match of css.matchAll(/\.((?:\\.|[a-zA-Z0-9_-])+)/g)) {
        builtSelectors.add(match[1].replace(/\\(.)/g, '$1'));
    }
}
const SKIP_NO_BUILD = cssAvailable
    ? false
    : 'kein Build vorhanden - build/static/css fehlt (tests.yml läuft ohne Build; build.yml führt den Test nach dem Build aus)';

// Paket 3 (23.12.2026): Das Prose-Theme besteht aus zwei Hälften, deren
// Zusammenspiel der Purge nicht kaputtmachen darf: den Plugin-Regeln
// (.prose aus @tailwindcss/typography, Component-Layer) und dem authierten
// Theme in src/index.css (--km-prose-* Variablen, purge-fest). Fällt eine
// Hälfte weg, fällt die Blog-/Legal-Prose wieder in Plugin-Gray oder ganz aus.
test('Build: Prose-Theme (Plugin-Regeln + authierte Variablen) im CSS', { skip: SKIP_NO_BUILD }, () => {
    const css = fs
        .readdirSync(CSS_DIR)
        .filter((f) => f.endsWith('.css'))
        .map((f) => fs.readFileSync(path.join(CSS_DIR, f), 'utf8'))
        .join('\n');
    assert.match(css, /\.prose\s*\{/, '.prose-Regel des Plugins fehlt im gebauten CSS');
    assert.match(
        css,
        /--km-prose-body:\s*#343a40/,
        'Helles Prose-Theme (--km-prose-body) fehlt im gebauten CSS'
    );
    assert.match(
        css,
        /html\.dark\s*\{[^}]*--km-prose-body:\s*#e9ecef/,
        'Dunkles Prose-Theme (html.dark --km-prose-body) fehlt im gebauten CSS'
    );
});

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

test('Config: purge-Block ersetzt die toten TW3-Keys', () => {
    assert.ok(tailwindConfig.purge, 'purge-Block fehlt in tailwind.config.js');
    assert.strictEqual(tailwindConfig.content, undefined, 'TW3-Key "content" muss entfernt sein');
    assert.strictEqual(tailwindConfig.safelist, undefined, 'TW3-Top-Level-"safelist" muss entfernt sein');
    assert.strictEqual(
        tailwindConfig.future,
        undefined,
        'TW3-"future"-Block muss entfernt sein (featureFlags.future ist in 2.2.19 leer)'
    );
    assert.strictEqual(tailwindConfig.darkMode, 'class', 'darkMode "class" muss bleiben');
    // .ts ist Pflicht (colorMap in sharedHelpers.ts), .css deckt :global()-
    // Selektoren und @apply-Werte in index.css ab
    assert.ok(tailwindConfig.purge.content.includes('./src/**/*.ts'), 'Content-Glob ./src/**/*.ts fehlt');
    assert.ok(tailwindConfig.purge.content.includes('./src/**/*.css'), 'Content-Glob ./src/**/*.css fehlt');
    // Safelist: nur 'dark', keine Regex-Blanket (Nutzer-Vorgabe Paket A)
    assert.deepStrictEqual(tailwindConfig.purge.safelist, ['dark']);
});

test('Config: Gate läuft über TW_PURGE, nicht über NODE_ENV', () => {
    // NODE_ENV=production allein darf den Purge NICHT einschalten (CI setzt kein
    // NODE_ENV - Befund aus PR #61; ein Blind-Gate wäre dort wirkungslos).
    delete require.cache[CONFIG_PATH];
    const savedNodeEnv = process.env.NODE_ENV;
    const savedTwPurge = process.env.TW_PURGE;
    try {
        process.env.NODE_ENV = 'production';
        delete process.env.TW_PURGE;
        assert.strictEqual(
            require(CONFIG_PATH).purge.enabled,
            false,
            'Purge darf nicht allein über NODE_ENV laufen'
        );
        delete require.cache[CONFIG_PATH]; // sonst liefert require den Cache mit enabled:false
        process.env.TW_PURGE = '1';
        assert.strictEqual(require(CONFIG_PATH).purge.enabled, true, 'TW_PURGE=1 muss den Purge einschalten');
    } finally {
        if (savedNodeEnv === undefined) delete process.env.NODE_ENV;
        else process.env.NODE_ENV = savedNodeEnv;
        if (savedTwPurge === undefined) delete process.env.TW_PURGE;
        else process.env.TW_PURGE = savedTwPurge;
        delete require.cache[CONFIG_PATH];
    }
});

test('Extraktor: class:-Direktive wird auf den Klassennamen gekürzt', () => {
    assert.ok(typeof extractor === 'function', 'purge.options.defaultExtractor fehlt');
    const out = extractor('class:text-red-500={x} class:dark:bg-aubergine-800={y} class:pb-0 class:opacity-60={p}');
    for (const token of ['text-red-500', 'dark:bg-aubergine-800', 'pb-0', 'opacity-60']) {
        assert.ok(out.includes(token), `Extraktor liefert "${token}" nicht`);
    }
});

test('Extraktor: normale Klassen bleiben erhalten (TW2-Extraktion läuft weiter)', () => {
    const out = extractor('class="bg-red-500 hover:text-white" <div class="flex">');
    assert.ok(out.includes('bg-red-500'), 'normale Klasse fehlt');
    assert.ok(out.includes('hover:text-white'), 'Varianten-Klasse fehlt');
});

test('Extraktor: jede Direktive und jeder Tabellen-Token kommt aus dem Extraktor', () => {
    assert.ok(typeof extractor === 'function', 'purge.options.defaultExtractor fehlt');
    for (const [token, file] of directiveTokens) {
        const out = extractor(fs.readFileSync(file, 'utf8'));
        assert.ok(
            out.includes(token),
            `Direktive "${token}" (${path.relative(ROOT, file)}) fehlt im Extraktor-Output`
        );
    }
    for (const [token, rel] of tableTokens) {
        const out = extractor(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
        assert.ok(out.includes(token), `Tabellen-Token "${token}" (${rel}) fehlt im Extraktor-Output`);
    }
});

test('Gebaut: jede gesammelte Utility-Klasse hat einen Selektor im CSS', { skip: SKIP_NO_BUILD }, () => {
    const missing = [];
    for (const [token, info] of expected) {
        if (!builtSelectors.has(token)) {
            missing.push(`${token}  (${info.kind}, ${path.relative(ROOT, info.source)})`);
        }
    }
    assert.deepStrictEqual(missing, [], 'Klassen ohne Selektor im gebauten CSS:\n' + missing.join('\n'));
});

test('Scan: keine Willkür-Tokens mehr in src (Paket L)', () => {
    assert.deepStrictEqual(
        arbitraryFindings,
        [],
        'Willkür-Tokens erzeugen in TW 2.2.19 ohne JIT keine Selektoren:\n' +
            arbitraryFindings.join('\n')
    );
});

test('Paket L: benannte Tokens stehen in src und im gebauten CSS', { skip: SKIP_NO_BUILD }, () => {
    const missingInBuild = [];
    for (const token of NAMED_TOKENS) {
        if (!builtSelectors.has(token)) missingInBuild.push(token);
    }
    assert.deepStrictEqual(missingInBuild, [], 'Benannte Selektoren fehlen im gebauten CSS:\n' + missingInBuild.join('\n'));
});

test('Paket L: benannte Tokens werden in src verwendet', () => {
    // Gegenprobe zur Purge-Wirkung: jede benannte Klasse kommt in einer
    // gescannten Quelle vor; wäre sie unbenutzt, prüfte der Build-Test einen
    // Selektor, den kein Markup zieht.
    const sources = [...svelteFiles, ...codeFiles].map((file) => ({
        rel: path.relative(ROOT, file),
        text: fs.readFileSync(file, 'utf8')
    }));
    const unused = [];
    for (const token of NAMED_TOKENS) {
        const base = token.replace(/^[a-z-]+:/, '');
        if (!sources.some((s) => s.text.includes(base))) unused.push(token);
    }
    assert.deepStrictEqual(unused, [], 'Benannte Tokens ohne Quelle in src:\n' + unused.join('\n'));
});

test('Gebaut: Purge hat gegriffen - Canary .inset-m41 fehlt', { skip: SKIP_NO_BUILD }, () => {
    // Canary-Schutz: 'm41' darf in keiner gescannten Quelle vorkommen, sonst
    // wäre .inset-m41 ein legitimer Selektor und der Canary invalide.
    const scanned = [
        ...svelteFiles,
        ...codeFiles,
        ...collectFiles(SRC, ['.css', '.html', '.json']),
        ...collectFiles(path.join(ROOT, 'public'), ['.html']),
        path.join(ROOT, 'scripts', 'generate-static-routes.js'),
        path.join(ROOT, 'scripts', 'generate-blog-static.js')
    ];
    for (const file of scanned) {
        const source = fs.readFileSync(file, 'utf8');
        assert.ok(
            !source.includes('m41'),
            `Canary invalide: "m41" in ${path.relative(ROOT, file)} - andere Canary-Utility wählen`
        );
    }
    assert.ok(!builtSelectors.has('inset-m41'), '.inset-m41 im gebauten CSS - der Purge lief nicht (Canary)!');
    // Gegenprobe: tatsächlich benutzte Klassen müssen da sein
    assert.ok(builtSelectors.has('bg-white'), 'Gegenprobe: .bg-white fehlt im CSS');
    assert.ok(builtSelectors.has('dark:bg-aubergine-800'), 'Gegenprobe: .dark\\:bg-aubergine-800 fehlt im CSS');
    // Gebrochene negative Utility (Tooltip-Pfeil): im Usage steht nur die
    // negative Form -translate-x-1/2; die positive wurde korrekt gepurged.
    assert.ok(builtSelectors.has('-translate-x-1/2'), 'Gegenprobe: .-translate-x-1\\/2 fehlt im CSS');
});