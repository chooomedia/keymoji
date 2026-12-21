// scripts/lib/author-data.js
// Gemeinsamer Reader für die Autor-Daten (src/data/author.ts) der Build-Skripte
// (Paket D der Blog-Neuaufstellung). Gleiche Datei wie die Runtime
// (src/utils/seo.ts, AuthorPage.svelte, FooterInfo.svelte); extrahiert nur das
// Objekt-Literal per Klammer-Matching (Helper aus scripts/lib/pillar-data.js).
const fs = require('fs');
const path = require('path');
const { extractObjectLiteral } = require('./pillar-data');

/**
 * Lädt die Autor-Daten (AUTHOR-Objekt aus src/data/author.ts).
 * @returns {{ name: string, jobTitle: string, url: string, image: string, imageAlt: string, linkedin: string, sameAs: string[], bio: string[] }}
 */
function loadAuthor() {
    const src = fs.readFileSync(
        path.join(__dirname, '..', '..', 'src', 'data', 'author.ts'),
        'utf8'
    );
    // Marker ohne ' = ': das erste '{' nach dem Marker ist der Literal-Start.
    return eval('(' + extractObjectLiteral(src, 'export const AUTHOR', 'AUTHOR') + ')');
}

module.exports = { loadAuthor };