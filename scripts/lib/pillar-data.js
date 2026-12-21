// scripts/lib/pillar-data.js
// Gemeinsamer Reader für die Pillar-Daten (src/data/blogPillars.ts) der
// Build-Skripte (Paket C der Blog-Neuaufstellung). Die Quelldatei ist ein
// ES-Modul mit TypeScript-Typen; hier wird nur das Objekt-Literal per
// Klammer-Matching extrahiert, die TS-Syntax außerhalb bleibt draußen.
// Muster wie extractStaticPages in scripts/generate-static-routes.js.
const fs = require('fs');
const path = require('path');

/**
 * Extrahiert das Objekt-Literal hinter `marker` per Klammer-Matching.
 * @param {string} src Dateiinhalt
 * @param {string} marker z. B. 'export const blogPillarData = '
 * @param {string} label nur für die Fehlermeldung
 * @returns {string} das Objekt-Literal als String
 */
function extractObjectLiteral(src, marker, label) {
    const start = src.indexOf(marker);
    if (start === -1) throw new Error(`${label} nicht gefunden`);
    const braceStart = src.indexOf('{', start + marker.length - 1);
    let depth = 0;
    let inStr = null;
    for (let i = braceStart; i < src.length; i++) {
        const c = src[i];
        if (inStr) {
            if (c === '\\') { i++; continue; }
            if (c === inStr) inStr = null;
            continue;
        }
        if (c === "'" || c === '"' || c === '`') { inStr = c; continue; }
        if (c === '{') depth++;
        else if (c === '}') {
            depth--;
            if (depth === 0) return src.slice(braceStart, i + 1);
        }
    }
    throw new Error(`${label}: schließende Klammer nicht gefunden`);
}

/**
 * Lädt die Pillar-Seiten-Daten (Record<slug, BlogPillar>).
 * @returns {Record<string, import('../../../src/data/blogPillars').BlogPillar>}
 */
function loadBlogPillars() {
    const src = fs.readFileSync(
        path.join(__dirname, '..', '..', 'src', 'data', 'blogPillars.ts'),
        'utf8'
    );
    // Marker ohne ' = ': die Deklaration hat eine Typ-Annotation
    // (export const blogPillarData: Record<string, BlogPillar> = { ... });
    // das erste '{' danach ist der Objekt-Literal-Start.
    return eval('(' + extractObjectLiteral(src, 'export const blogPillarData', 'blogPillarData') + ')');
}

module.exports = { extractObjectLiteral, loadBlogPillars };