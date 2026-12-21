// Regressionstest für den Blog-Post-Routing-Fix (Branch fix/blog-post-route).
//
// Bug: /blog/<slug> und /blog/<slug>/ wurden clientseitig auf / umgeleitet,
// weil der Phantom-URL-Schutz in LanguageRouter.svelte JEDE Multi-Segment-URL
// umleitet, deren erstes Segment kein unterstützter Sprachcode ist - "blog"
// ist keiner. Damit waren Artikel per Klick unerreichbar.
//
// Der Test prüft zwei Dinge:
// 1. Quellen-Invarianten: LanguageRouter.svelte kennt die statischen
//    Routen-Präfixe (Allowlist) und definiert beide Trailing-Slash-Formen
//    der Post-Routes (/blog/:slug UND /blog/:slug/).
// 2. Verhaltenssimulation: Die alte Logik leitet /blog/<slug> um (den Bug
//    nachstellend), die neue Logik nicht - und der Phantom-Schutz für
//    wirklich ungültige URLs (/qya/fr/de) bleibt erhalten.
'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const ROUTER_PATH = path.join(__dirname, '..', '..', 'src', 'routes', 'LanguageRouter.svelte');
const routerSource = fs.readFileSync(ROUTER_PATH, 'utf8');

// Repräsentative Sprachcodes (Vollständigkeit egal - "blog" darf nicht dabei sein)
const SUPPORTED = ['en', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'tr', 'ar', 'ja'];

// Statische Präfixe mit echten Routes (muss zur Allowlist im Router passen)
const STATIC_PREFIXES = ['blog', 'author', 'account', 'contact', 'impressum', 'legal', 'privacy', 'versions'];

// ALTE Logik (vor dem Fix): Multi-Segment ohne Sprachcode-Start -> Redirect
function oldPhantomRedirects(pathname) {
    const segments = pathname.split('/').filter((s) => s !== '');
    const potentialLang = segments[0];
    if (potentialLang && !SUPPORTED.includes(potentialLang)) {
        return segments.length > 1; // true = Redirect auf /
    }
    return false;
}

// NEUE Logik (nach dem Fix): Allowlist statischer Präfixe umgeht den Redirect
function newPhantomRedirects(pathname) {
    const segments = pathname.split('/').filter((s) => s !== '');
    const potentialLang = segments[0];
    const isStaticPrefix = STATIC_PREFIXES.includes(potentialLang);
    if (potentialLang && !SUPPORTED.includes(potentialLang) && !isStaticPrefix) {
        return segments.length > 1;
    }
    return false;
}

test('Meta: die alte Logik stellt den Bug nach (Blog-Posts wurden umgeleitet)', () => {
    // Beweis, dass der Test den Original-Bug erkannt hätte:
    assert.strictEqual(oldPhantomRedirects('/blog/password-security'), true);
    assert.strictEqual(oldPhantomRedirects('/blog/password-security/'), true);
    assert.strictEqual(oldPhantomRedirects('/author/christopher-matt'), true);
});

test('Neue Logik: Blog-Posts beider URL-Formen werden nicht mehr umgeleitet', () => {
    assert.strictEqual(newPhantomRedirects('/blog/password-security'), false);
    assert.strictEqual(newPhantomRedirects('/blog/password-security/'), false);
    assert.strictEqual(newPhantomRedirects('/blog/data-breaches'), false);
    assert.strictEqual(newPhantomRedirects('/blog/emoji-passwords'), false);
    assert.strictEqual(newPhantomRedirects('/blog/passkeys-2fa'), false);
    assert.strictEqual(newPhantomRedirects('/author/christopher-matt'), false);
});

test('Neue Logik: Phantom-Schutz für wirklich ungültige URLs bleibt aktiv', () => {
    // Mehrere unbekannte Segmente -> weiterhin Redirect (Schutz bleibt)
    assert.strictEqual(newPhantomRedirects('/qya/fr/de'), true);
    assert.strictEqual(newPhantomRedirects('/garbage/trash'), true);
    // Einzelnes unbekanntes Segment -> kein Redirect (nur noindex, im Router)
    assert.strictEqual(newPhantomRedirects('/garbage'), false);
    // Gültige Sprach-Codes -> nie Phantom
    assert.strictEqual(newPhantomRedirects('/de/blog'), false);
    assert.strictEqual(newPhantomRedirects('/en'), false);
});

test('Quellen-Invariante: Allowlist statischer Präfixe im Router', () => {
    const allowlistMatch = routerSource.match(/staticRoutePrefixes\s*=\s*\[([^\]]*)\]/);
    assert.ok(allowlistMatch, 'staticRoutePrefixes-Allowlist fehlt in LanguageRouter.svelte');
    const listed = allowlistMatch[1].match(/'[^']+'/g).map((s) => s.replace(/'/g, ''));
    for (const prefix of STATIC_PREFIXES) {
        assert.ok(listed.includes(prefix), `Präfix "${prefix}" fehlt in der Allowlist`);
    }
    // Redirect-Bedingung muss die Allowlist auswerten
    assert.ok(
        /!supportedLanguages\.includes\(potentialLang\)\s*&&\s*!isStaticPrefix/.test(routerSource),
        'Phantom-Redirect-Bedingung prüft !isStaticPrefix nicht'
    );
});

test('Quellen-Invariante: Post-Routes in beiden Trailing-Slash-Formen', () => {
    for (const routePath of ['/blog/:slug', '/blog/:slug/', '/:lang/blog/:slug', '/:lang/blog/:slug/']) {
        const needle = `path="${routePath}"`;
        assert.ok(routerSource.includes(needle), `Route ${needle} fehlt in LanguageRouter.svelte`);
    }
});