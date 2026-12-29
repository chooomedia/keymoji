#!/usr/bin/env node
// scripts/inject-csp-hashes.js
//
// Ergänzt die Content-Security-Policy (erzwungen oder Report-Only)
// in der .htaccess um sha256-Hashes aller ausführbaren Inline-Scripts, die im
// Buildvorkommen (HTML-Dateien unter buildDir) stehen.
//
// Aufruf in CI direkt nach dem Kopierschritt:
//   node scripts/inject-csp-hashes.js build/.htaccess build
//
// Warum: Die Policy bleibt als einzige Quelle in deploy/htaccess.conf
// (seit 29.12.2026 erzwungen). Inline-Scripts dürfen ohne 'unsafe-inline'
// nur über Hashes laufen; die Hashes entstehen hier aus dem fertigen Build,
// damit sie exakt zum ausgelieferten HTML passen. Datenblöcke
// (type="application/ld+json", type="application/json") sind keine
// ausführbaren Scripts und werden übersprungen. Gibt es keine Inline-Scripts,
// bleibt die Policy unverändert (Mechanismus bleibt für zukünftige
// Inline-Scripts scharf).
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// Gilt für die erzwungene Policy und für Report-Only; Gruppe 1 ist die Policy.
const CSP_LINE_RE = /Header set Content-Security-Policy(?:-Report-Only)? "([^"]*)"/;
const INLINE_SCRIPT_RE = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
// Nur diese Typen (bzw. kein Typ) sind ausführbarer JavaScript-Code.
const EXECUTABLE_TYPE_RE = /^(?:text\/javascript|application\/javascript|module)$/i;

function collectHtmlFiles(dir, files = []) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            collectHtmlFiles(fullPath, files);
        } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.html')) {
            files.push(fullPath);
        }
    }
    return files;
}

function collectInlineScriptHashes(buildDir) {
    const hashes = new Set();
    for (const file of collectHtmlFiles(buildDir)) {
        const html = fs.readFileSync(file, 'utf8');
        for (const match of html.matchAll(INLINE_SCRIPT_RE)) {
            const attrs = match[1] || '';
            const inner = match[2] || '';
            // External Scripts (<script src=...>) sind per 'self' abgedeckt.
            if (/\bsrc\s*=/i.test(attrs)) continue;
            const typeMatch = attrs.match(/\btype\s*=\s*["']?([^"'\s>]+)/i);
            if (typeMatch && !EXECUTABLE_TYPE_RE.test(typeMatch[1])) continue;
            // Leere Inline-Scripts sind kein sinnvoller Hash-Kandidat.
            if (!inner.trim()) continue;
            hashes.add(
                'sha256-' + crypto.createHash('sha256').update(inner).digest('base64')
            );
        }
    }
    return [...hashes];
}

function main() {
    const [htaccessPath, buildDir] = process.argv.slice(2);
    if (!htaccessPath || !buildDir) {
        console.error('Usage: node scripts/inject-csp-hashes.js <htaccess-path> <build-dir>');
        process.exit(1);
    }
    if (!fs.existsSync(htaccessPath)) {
        console.error(`❌ [csp-hashes] ${htaccessPath} nicht gefunden.`);
        process.exit(1);
    }
    if (!fs.existsSync(buildDir)) {
        console.error(`❌ [csp-hashes] Build-Verzeichnis ${buildDir} nicht gefunden.`);
        process.exit(1);
    }

    const content = fs.readFileSync(htaccessPath, 'utf8');
    const lineMatch = content.match(CSP_LINE_RE);
    if (!lineMatch) {
        console.error(
            '❌ [csp-hashes] Keine "Header set Content-Security-Policy"-Zeile gefunden.'
        );
        process.exit(1);
    }

    const policy = lineMatch[1];
    const hashes = collectInlineScriptHashes(buildDir);
    if (hashes.length === 0) {
        console.log('✅ [csp-hashes] Keine ausführbaren Inline-Scripts im Build — Policy unverändert.');
        return;
    }

    const scriptSrcMatch = policy.match(/script-src\s+([^;]+)/);
    if (!scriptSrcMatch) {
        console.error('❌ [csp-hashes] Policy enthält kein script-src-Direktive.');
        process.exit(1);
    }

    const sources = scriptSrcMatch[1].trim().split(/\s+/);
    // CSP-Hashes müssen einfach gequotet sein ('sha256-...'); unquotierte
    // Tokens verwirft der Browser als invalid source (Live-Befund 22.12.2026:
    // "The source list ... contains an invalid source ... It will be ignored").
    const quoted = (hash) => `'${hash}'`;
    const missing = hashes.filter(hash => !sources.includes(quoted(hash)));
    if (missing.length === 0) {
        console.log('✅ [csp-hashes] Alle Inline-Script-Hashes bereits in der Policy.');
        return;
    }

    sources.push(...missing.map(quoted));
    const newScriptSrc = `script-src ${sources.join(' ')}`;
    const newPolicy = policy.replace(/script-src\s+[^;]+/, newScriptSrc);
    // Header-Namen beibehalten, nur die Policy in Anführungszeichen ersetzen.
    const updated = content.replace(CSP_LINE_RE, (line, oldPolicy) =>
        line.replace(`"${oldPolicy}"`, `"${newPolicy}"`)
    );
    fs.writeFileSync(htaccessPath, updated);
    console.log(
        `✅ [csp-hashes] ${missing.length} Inline-Script-Hash(es) in script-src ergänzt (Build-Scan: ${hashes.length}).`
    );
}

// Export für Tests (csp-inline-hash.test.js prüft mit derselben Sammel-Logik,
// dass kein ausführbares Inline-Script im Build ohne Hash in der Policy steht).
module.exports = { collectInlineScriptHashes, collectHtmlFiles, CSP_LINE_RE };

if (require.main === module) {
    main();
}