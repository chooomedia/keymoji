// scripts/lib/ts-literal.js
// Extraktion von Objekt-Literalen aus TypeScript-Quelldateien für die
// Build-Skripte. Aus scripts/lib/pillar-data.js ausgegliedert, als
// pillar-data.js mit der Markdown-Umstellung (Paket P1) entfiel; bleibt,
// weil src/data/author.ts und src/data/staticPagesData ES-Module mit
// Typ-Annotationen sind, die die Build-Skripte per Klammer-Matching lesen.
// Muster wie extractStaticPages in scripts/generate-static-routes.js.

/**
 * Extrahiert das Objekt-Literal hinter `marker` per Klammer-Matching.
 * @param {string} src Dateiinhalt
 * @param {string} marker z. B. 'export const AUTHOR'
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

module.exports = { extractObjectLiteral };