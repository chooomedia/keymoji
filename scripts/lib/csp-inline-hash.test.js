// CI-Gate für Inline-Script-Hashes (Step 1b, 22.12.2026; Phase 3: Syntax-
// Härtung): jedes ausführbare Inline-Script im Build (ohne src, ohne Nicht-JS-
// Type) muss einen sha256-Hash in der script-src-Direktive der Policy haben -
// und der Hash muss CSP-konform einfach gequotet sein ('sha256-...'), sonst
// verwirft der Browser den Token als invalid source (Live-Befund 22.12.2026).
//
// Policy-Standorte:
//   build/.htaccess      - nach "cp deploy/htaccess.conf build/.htaccess" +
//                          "node scripts/inject-csp-hashes.js build/.htaccess
//                          build" (Build-/Deploy-Job). Existiert die Datei,
//                          ist das das echte Gate: CI wird rot, wenn ein Hash
//                          fehlt oder unquotiert steht.
//   deploy/htaccess.conf - Repo-Quelle ohne Hashes (Injection passiert erst
//                          im Job); hier wird nur die Sammel-Logik gegen das
//                          Theme-Boot-Script geprüft.
// Läuft der Test ohne Build, skipped er (Muster: preload-build-output.test.js).
'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { collectInlineScriptHashes, CSP_LINE_RE } = require('../inject-csp-hashes');
const { THEME_BOOT_JS } = require('./theme-boot');

const BUILD_DIR = path.join(__dirname, '../../build');
const hasBuild = fs.existsSync(path.join(BUILD_DIR, 'index.html'));
const htaccessInBuild = path.join(BUILD_DIR, '.htaccess');
const repoPolicy = fs.readFileSync(
    path.join(__dirname, '../../deploy/htaccess.conf'),
    'utf8'
);

function hashesOf(jsSource) {
    return 'sha256-' + crypto.createHash('sha256').update(jsSource).digest('base64');
}

function policyOf(policyText) {
    const match = policyText.match(CSP_LINE_RE);
    assert.ok(match, 'Policy ohne "Header set Content-Security-Policy-Report-Only"-Zeile');
    return match[1];
}

function scriptSrcOf(policyText) {
    const scriptSrc = policyOf(policyText).match(/script-src\s+([^;]+)/);
    assert.ok(scriptSrc, 'Policy ohne script-src-Direktive');
    return scriptSrc[1].trim().split(/\s+/);
}

// Direktive-Liste einer Policy parsen (Split an ';', jeweils Name + Sources).
function directivesOf(policyText) {
    return policyOf(policyText)
        .split(';')
        .map((d) => d.trim())
        .filter(Boolean)
        .map((directive) => {
            const tokens = directive.split(/\s+/);
            return { name: tokens[0], sources: tokens.slice(1) };
        });
}

function assertPolicySyntax(policyText, label) {
    const directives = directivesOf(policyText);
    assert.ok(directives.length > 0, `${label}: Policy ohne Direktiven`);
    for (const directive of directives) {
        assert.ok(directive.name.length > 0, `${label}: Direktive ohne Namen`);
        for (const source of directive.sources) {
            assert.ok(source.length > 0, `${label}: leeres Source-Token in ${directive.name}`);
            if (/sha256-/.test(source)) {
                assert.ok(
                    /^'sha256-[^']+'$/.test(source),
                    `${label}: Hash-Source unquotiert (CSP verlangt 'sha256-...'): ${source}`
                );
            }
            assert.ok(
                !/^sha256-/.test(source),
                `${label}: unquotierter Hash-Token: ${source}`
            );
        }
    }
    // script-src existiert genau einmal
    const scriptSrcCount = directives.filter((d) => d.name === 'script-src').length;
    assert.strictEqual(scriptSrcCount, 1, `${label}: script-src fehlt oder ist doppelt`);
}

test('CSP: Theme-Boot-Script wird vom Sampler als ausführbar erfasst', { skip: !hasBuild && 'build/ fehlt (npm run build zuerst)' }, () => {
    const hashes = collectInlineScriptHashes(BUILD_DIR);
    assert.ok(
        hashes.includes(hashesOf(THEME_BOOT_JS)),
        'Theme-Boot-Script-Hash fehlt im Build-Scan (Sampler greift es nicht?)'
    );
});

test('CSP: Syntax - Hash-Sources gequotet, Direktive-Liste parsebar', { skip: !hasBuild && 'build/.htaccess fehlt (Build-Job zuerst)' }, () => {
    if (!fs.existsSync(htaccessInBuild)) {
        console.log('⚠️ build/.htaccess fehlt - Syntax-Gate läuft erst im CI-Job.');
        return;
    }
    assertPolicySyntax(fs.readFileSync(htaccessInBuild, 'utf8'), 'build/.htaccess');
    // Repo-Quelle bleibt syntaktisch sauber (ohne Build-Hashes)
    assertPolicySyntax(repoPolicy, 'deploy/htaccess.conf');
});

test('CSP: jedes Inline-Script im Build hat seinen quotierten Hash in build/.htaccess', { skip: !hasBuild && 'build/ fehlt (npm run build zuerst)' }, () => {
    if (!fs.existsSync(htaccessInBuild)) {
        // Lokaler Lauf ohne Build-/Deploy-Job: das echte Gate läuft in
        // build.yml (dort existiert build/.htaccess nach der Injection).
        console.log('⚠️ build/.htaccess fehlt - Hash-Gate läuft erst im CI-Job.');
        return;
    }
    const sources = scriptSrcOf(fs.readFileSync(htaccessInBuild, 'utf8'));
    const missing = collectInlineScriptHashes(BUILD_DIR).filter((h) => !sources.includes(`'${h}'`));
    assert.deepStrictEqual(
        missing,
        [],
        `Inline-Script-Hash(es) ohne quotierten Eintrag in build/.htaccess script-src: ${missing.join(', ')}`
    );
});

test('CSP: Repo-Policy bleibt ohne Hashes (Injection gehört in den Job)', () => {
    const sources = scriptSrcOf(repoPolicy);
    const bootHash = hashesOf(THEME_BOOT_JS);
    assert.ok(
        !sources.includes(bootHash) && !sources.includes(`'${bootHash}'`),
        'deploy/htaccess.conf sollte keine Build-Hashes tragen (Quelle bleibt stabil)'
    );
});

test('CSP: font-src erlaubt self und cdn.jsdelivr.net (S3)', () => {
    const fontSrc = directivesOf(repoPolicy).find((d) => d.name === 'font-src');
    assert.ok(fontSrc, 'deploy/htaccess.conf fehlt font-src-Direktive');
    assert.ok(fontSrc.sources.includes("'self'"), "font-src fehlt 'self'");
    assert.ok(
        fontSrc.sources.includes('https://cdn.jsdelivr.net'),
        'font-src fehlt https://cdn.jsdelivr.net'
    );
});