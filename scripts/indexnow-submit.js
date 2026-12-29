#!/usr/bin/env node
// scripts/indexnow-submit.js
//
// Meldet die URLs der Live-Sitemap per IndexNow (https://www.indexnow.org/
// documentation). Teilnehmende Suchmaschinen (u. a. Bing) teilen die
// Meldung untereinander. Läuft nur manuell (Workflow "IndexNow"), damit nicht
// jeder Deploy alle URLs meldet (429 = Spam-Verdacht).
//
// Ablauf: Key-Datei aus public/ lesen, prüfen, dass sie live unter
// https://keymoji.wtf/<key>.txt mit identischem Inhalt erreichbar ist,
// Sitemap laden, alle <loc> in einem POST melden (max. 10'000 laut Spec).
//
// Aufruf: node scripts/indexnow-submit.js [--dry-run]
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

async function fetchText(url) {
    const response = await fetch(url, { redirect: 'error' });
    if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
    return response.text();
}

async function main() {
    const dryRun = process.argv.includes('--dry-run');
    const key = findKey(path.join(__dirname, '..', 'public'));
    const keyLocation = `${SITE}/${key}.txt`;

    const liveKey = (await fetchText(keyLocation)).trim();
    if (liveKey !== key) {
        throw new Error(`Live-Key-Datei ${keyLocation} enthält einen anderen Wert. Erst deployen.`);
    }

    const urlList = parseSitemap(await fetchText(`${SITE}/sitemap.xml`));
    if (urlList.length === 0) throw new Error('Sitemap ohne URLs');
    if (urlList.length > MAX_URLS) throw new Error(`${urlList.length} URLs, Maximum ${MAX_URLS} pro Anfrage`);

    console.log(`[indexnow] ${urlList.length} URLs aus der Live-Sitemap`);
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
