// scripts/lib/loader-ssr.js
// Phase 3 (22.12.2026): eine Quelle für den einzigen Loader aller Routen.
//
// LoadingScreen.svelte ist zur Build-Zeit per svelte/compiler SSR-fähig (die
// Komponente ist SSR-sicher: Browser-Zugriffe nur hinter typeof window, onMount
// im SSR ein No-op). renderPreloadShell() setzt das SSR-Markup plus den
// Content-Slot (Fakten/FAQ bzw. Artikel-Liste) in den Container
// #preload-screen, den src/index.js bzw. BlogGrid (#59-Vertrag) nach dem
// Handoff entfernen. Das kritisches CSS wird NICHT mehr von Hand gepflegt,
// sondern aus dem fertigen Build extrahiert: extractCriticalCss() liest
// build/static/css und nimmt genau die Regeln, deren Selektoren in der
// Komponenten-Markup vorkommen (inkl. dark:/md:-Varianten), plus die
// Preflight-Universalregel (border:0 solid - ohne sie ist der Spinner-Ring
// unsichtbar) und die Keyframes der Animationen.
//
// Deviation von der TS-Regel (dokumentiert wie in preload-screen.js früher):
// scripts/lib/ besteht aus CommonJS-.js-Modulen; Node führt die Build-Skripte
// direkt aus, ein TS-Runner existiert nicht im Repo.
'use strict';

const fs = require('fs');
const path = require('path');
const { createRequire } = require('module');
const { compile } = require('svelte/compiler');

const REPO_ROOT = path.join(__dirname, '..', '..');
const COMPONENT = path.join(REPO_ROOT, 'src', 'components', 'UI', 'LoadingScreen.svelte');

const compiled = compile(fs.readFileSync(COMPONENT, 'utf8'), {
    generate: 'ssr',
    dev: false,
    format: 'cjs',
    filename: 'LoadingScreen.svelte'
});

const repoRequire = createRequire(path.join(REPO_ROOT, 'package.json'));
const ssrExports = {};
new Function('require', 'exports', compiled.js.code)(repoRequire, ssrExports);
const ssrModule = ssrExports.default || ssrExports;

// SSR-Render der Komponente; Props wie im Client (message, subMessage,
// factsHtml, compact).
function renderLoader(props = {}) {
    const render = ssrModule.render || (ssrModule.default && ssrModule.default.render);
    return render(props).html;
}

// Der statische Container aller Routen: Loader-Zone (SSR) plus Content-Slot.
// role=status/aria-live/aria-busy trägt die Komponenten-Root (eine Quelle);
// Crawler und No-JS-Besucher sehen Loader und Fakten.
function renderPreloadShell(factsHtml = '', props = {}) {
    const loader = renderLoader({ ...props, factsHtml, compact: false });
    return `<div id="preload-screen">
        ${loader}
    </div>`;
}

// ---------------------------------------------------------------------------
// Critical CSS aus dem Build
// ---------------------------------------------------------------------------

const SHELL_IDS = new Set(['preload-screen', 'preload-content', 'preload-loader']);

function usedClassesFrom(html) {
    const used = new Set();
    for (const match of html.matchAll(/class="([^"]*)"/g)) {
        for (const token of match[1].split(/\s+/)) if (token) used.add(token);
    }
    return used;
}

const unescape = (s) => s.replace(/\\(.)/g, '$1');

function compoundQualifies(compound, usedClasses) {
    const tokens = compound.match(/\\?\.[^.\s>+~]+/g);
    if (!tokens) return false;
    return tokens.every((tok) => {
        const cls = unescape(tok.replace(/^\\?\./, ''));
        return usedClasses.has(cls) || cls === 'dark';
    });
}

function ruleQualifies(selector, usedClasses) {
    return selector.split(',').some((part) => {
        const trimmed = part.trim();
        // Variablen-Blöcke (:root / html.dark) immer mitnehmen: Hintergrund-
        // und Karten-Farben hängen daran.
        if (trimmed === ':root' || trimmed === 'html.dark') return true;
        // Id-Regeln des Shells (#preload-screen/#preload-content/...) mitnehmen.
        if (/#[a-zA-Z][\w-]*/.test(trimmed) && [...trimmed.matchAll(/#([a-zA-Z][\w-]*)/g)].some((m) => SHELL_IDS.has(m[1]))) {
            return true;
        }
        const compounds = trimmed.split(/[\s>+~]+/).filter(Boolean);
        if (!compounds.length) return false;
        return compoundQualifies(compounds[compounds.length - 1], usedClasses);
    });
}

// ---------------------------------------------------------------------------
// Scoping (Incident 23.12.2026, PR #67): jede übergebene Regel wird auf den
// Loader eingeschränkt. Ungescopet stünden globale Utilities (.w-full,
// .mx-auto, ...) im Inline-<style> und würden - gleiche Spezifität, spätere
// Source Order - die App-CSS nach den Stylesheet-Links überlagern (full-
// width-Regression). Ausnahmen: die Variablen-Blöcke :root/html.dark und
// @keyframes (globale Namen, aber keine Selektoren); Id-Regeln der Shell
// zielen bereits auf den Loader und bleiben ungescopet. dark:-Varianten
// ankern auf <html class="dark">, nicht auf einem Loader-Kind.
// ---------------------------------------------------------------------------

const SHELL_ID_RE = /#(?:preload-screen|preload-content|preload-loader)\b/;

function scopeSelectorPart(part) {
    const t = part.trim();
    if (!t) return t;
    if (t === ':root' || t === 'html.dark') return t;
    if (SHELL_ID_RE.test(t)) return t;
    let m;
    if ((m = t.match(/^html\.dark\s+(.+)$/))) return `html.dark #preload-screen ${m[1]}`;
    if ((m = t.match(/^\.dark\s+(.+)$/))) return `html.dark #preload-screen ${m[1]}`;
    return `#preload-screen ${t}`;
}

function scopeSelector(selector) {
    return selector.split(',').map(scopeSelectorPart).join(',');
}

// Preflight-Universalregel: "*", ":before", ":after" -> auf Loader-Kinder
// geankert, damit keine globale border/box-sizing-Regel übrig bleibt.
function scopePreflightPart(part) {
    const t = part.trim();
    if (t === '*') return '#preload-screen *';
    if (/^::?before$/.test(t)) return '#preload-screen *::before';
    if (/^::?after$/.test(t)) return '#preload-screen *::after';
    return scopeSelectorPart(t);
}

// Kritisches CSS für den statischen Loader: Preflight + die Regeln der
// Komponenten-Klassen (+ Shell-Ids) + Keyframes. Quelle sind die gebauten
// Styles - keine zweite Design-Wahrheit. Alle Selektoren sind auf
// #preload-screen gescopet (siehe oben).
function extractCriticalCss(buildDir) {
    const cssDir = path.join(buildDir, 'static', 'css');
    if (!fs.existsSync(cssDir)) {
        console.warn(`⚠️ [loader-ssr] ${cssDir} fehlt - kritisches CSS leer (Build zuerst ausführen).`);
        return '';
    }
    let allCss = '';
    for (const file of fs.readdirSync(cssDir)) {
        if (file.endsWith('.css')) allCss += fs.readFileSync(path.join(cssDir, file), 'utf8') + '\n';
    }

    const usedClasses = usedClassesFrom(renderLoader({}));

    // Preflight: die Universal-Regel setzt border-style:solid und box-sizing;
    // ohne sie sind Border-basierte Utilities (Spinner-Ring) unsichtbar.
    const preflight = [];
    const pfRe = /(\*,\s*(?:::?(?:before|after)[^,{]*)(?:,[^{]*)?)\{([^}]*)\}/g;
    let pf;
    while ((pf = pfRe.exec(allCss))) {
        if (/border[^;}]*solid/.test(pf[2])) {
            const scoped = pf[1].split(',').map(scopePreflightPart).join(',');
            preflight.push(scoped + '{' + pf[2].trim() + '}');
        }
    }

    const keepRules = [];
    const mediaBlocks = [];
    allCss = allCss.replace(/@media[^{]+\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, (block) => {
        mediaBlocks.push(block);
        return '';
    });
    const ruleRe = /([^{}]+)\{([^{}]*)\}/g;
    let m;
    while ((m = ruleRe.exec(allCss))) {
        const [full, selector, body] = m;
        if (selector.trim().startsWith('@')) continue;
        if (ruleQualifies(selector, usedClasses)) keepRules.push(scopeSelector(selector.trim()) + '{' + body.trim() + '}');
    }
    for (const block of mediaBlocks) {
        const head = block.slice(0, block.indexOf('{'));
        const inner = block.slice(block.indexOf('{') + 1, block.lastIndexOf('}'));
        const kept = [];
        const innerRe = /([^{}]+)\{([^{}]*)\}/g;
        let im;
        while ((im = innerRe.exec(inner))) {
            if (ruleQualifies(im[1], usedClasses)) kept.push(scopeSelector(im[1].trim()) + '{' + im[2].trim() + '}');
        }
        if (kept.length) keepRules.push(head.trim() + '{' + kept.join('') + '}');
    }

    const keyframes = [];
    const kfRe = /@keyframes\s+(spin|pulse)\s*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g;
    let km;
    while ((km = kfRe.exec(allCss))) keyframes.push(km[0]);

    return [...preflight, ...keepRules, ...keyframes].join('\n');
}

module.exports = { renderLoader, renderPreloadShell, extractCriticalCss };