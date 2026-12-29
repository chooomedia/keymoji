#!/usr/bin/env node
// scripts/indexnow-submit.js
//
// Meldet die URLs der Live-Sitemap per IndexNow (https://www.indexnow.org/
// documentation). Teilnehmende Suchmaschinen (u. a. Bing) teilen die
// Meldung untereinander. Läuft nur manuell (Workflow "IndexNow"), damit nicht
// jeder Deploy alle URLs meldet (429 = Spam-Verdacht).
//
// Ablauf: Key-Datei aus public/ lesen, URLs aus der gebauten Sitemap
// (build/sitemap.xml, identisch mit dem Deploy) lesen, alle <loc> in einem
// POST melden (max. 10'000 laut Spec). Die Live-Sitemap wird nicht geladen:
// Cloudflare Bot Fight Mode beantwortet Anfragen von GitHub-Runnern mit 403
// (Lauf 52640997573). Ob die Key-Datei live passt, prüft IndexNow selbst
// (Antwort 403 bei falschem Key).
//
// Aufruf: node scripts/indexnow-submit.js [--sitemap build/sitemap.xml] [--dry-run]
'use strict';

const fs = require('fs');
const path = require('path');

const SITE = 'https://keymoji.wtf';
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const KEY_FILE_RE = /^[a-f0-9]{32}\.txt$/;
const MAX_URLS = 10000;

const RESPONSES = {
    200: 'OK, URLs empfangen',
    202: 'Angenommen, Key-Prüfung läuft noch',
    400: 'Ungültiges Format',
    403: 'Key ungültig (Key-Datei fehlt oder Inhalt passt nicht)',
    422: 'URLs gehören nicht zum Host oder Key passt nicht',
    429: 'Zu viele Anfragen (Spam-Verdacht)'
};

function findKey(publicDir) {
    const files = fs.readdirSync(publicDir).filter(name => KEY_FILE_RE.test(name));
    if (files.length !== 1) {
        throw new Error(`Erwartet genau eine IndexNow-Key-Datei in public/, gefunden: ${files.length}`);
    }
    const key = fs.readFileSync(path.join(publicDir, files[0]), 'utf8').trim();
    if (`${key}.txt` !== files[0]) {
        throw new Error(`Inhalt von ${files[0]} entspricht nicht dem Dateinamen`);
    }
    return key;
}

function parseSitemap(xml) {
    const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1].trim());
    return [...new Set(urls)].filter(url => url.startsWith(`${SITE}/`));
}

function argValue(argv, name, fallback) {
    const index = argv.indexOf(name);
    if (index === -1) return fallback;
    const value = argv[index + 1];
    if (!value || value.startsWith('--')) throw new Error(`${name} braucht einen Wert`);
    return value;
}

async function main() {
    const argv = process.argv.slice(2);
    const dryRun = argv.includes('--dry-run');
    const rootDir = path.join(__dirname, '..');
    const sitemapPath = path.resolve(rootDir, argValue(argv, '--sitemap', 'build/sitemap.xml'));
    const key = findKey(path.join(rootDir, 'public'));
    const keyLocation = `${SITE}/${key}.txt`;

    if (!fs.existsSync(sitemapPath)) throw new Error(`${sitemapPath} fehlt, erst npm run build`);
    const urlList = parseSitemap(fs.readFileSync(sitemapPath, 'utf8'));
    if (urlList.length === 0) throw new Error('Sitemap ohne URLs');
    if (urlList.length > MAX_URLS) throw new Error(`${urlList.length} URLs, Maximum ${MAX_URLS} pro Anfrage`);

    console.log(`[indexnow] ${urlList.length} URLs aus ${path.relative(rootDir, sitemapPath)}`);
    if (dryRun) {
        console.log('[indexnow] Probelauf, nichts gesendet');
        return;
    }

    const response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify({ host: new URL(SITE).host, key, keyLocation, urlList })
    });
    const meaning = RESPONSES[response.status] || 'Unbekannte Antwort';
    console.log(`[indexnow] HTTP ${response.status}: ${meaning}`);
    if (response.status !== 200 && response.status !== 202) process.exit(1);
}

if (require.main === module) {
    main().catch(error => {
        console.error(`[indexnow] Fehler: ${error.message}`);
        process.exit(1);
    });
}

module.exports = { findKey, parseSitemap, KEY_FILE_RE };
