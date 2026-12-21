// scripts/generate-blog-static.js
// Erzeugt zur Build-Zeit statische HTML-Shells für jeden Blog-Post (Task P1.2).
//
// Ablauf in npm run build: webpack → generate-static-routes.js →
// generate-blog-static.js → optimize-build.js. Die Shells liegen unter
// build/blog/<slug>/ (Englisch-only, unprefixed; Kuratierungs-Entscheidung
// 21.12.2026) und werden von der .htaccess als echte Verzeichnisse mit
// index.html ausgeliefert (DirectoryIndex), sonst greifen die 404-Rewrites.
//
// Datenquelle: der öffentliche Backend-Endpoint GET /api/blog
// (keymoji-backend/api/blog.js), der den n8n-Blog-Posts-Webhook serverseitig
// proxyt und N8N_WEBHOOK_SECRET selbst mitführt. Weder das Skript noch der
// Client brauchen einen n8n-Host oder Credentials. Die URL kommt aus:
//   1. Umgebungsvariable VITE_API_URL des Node-Schritts
//   2. .env.production (nur der Schlüssel VITE_API_URL wird ausgewertet,
//      Werte nie geloggt)
//   3. Öffentlicher Fallback https://its.keymoji.wtf/api (identisch zum
//      Default in src/config/api.js)
// Zusätzlich schreibt das Skript build/blog-data/posts.json: die statische
// Laufzeit-Datenquelle für src/utils/blogApi.ts (gleicher Origin, kein
// n8n-Host im Client-Bundle).
//
// Fehlertoleranz: Der Build darf NIEMALS scheitern, weil die Blog-API down ist.
// Jede Fehlerquelle (keine URL, HTTP-Fehler, kaputtes JSON) führt zu
// console.warn + Exit 0, nie zu einem Fail.
//
// Lokales Testen ohne Netzwerk: BLOG_STATIC_FIXTURE=/pfad/zu/fixture.json
// lädt die Posts aus einer JSON-Datei (Array oder {posts:[...]}) statt
// den Webhook aufzuruf. Fixture-Dateien sind nur für lokale Tests gedacht.
const fs = require('fs');
const path = require('path');
const sanitizeHtml = require('sanitize-html');

const BASE_URL = 'https://keymoji.wtf';
// Öffentliche Backend-URL (identisch zum Default in src/config/api.js, nicht
// geheim). Override über VITE_API_URL.
const DEFAULT_API_URL = 'https://its.keymoji.wtf/api';
// Pfad des öffentlichen Lese-Endpoints (keymoji-backend/api/blog.js).
const BLOG_ENDPOINT_PATH = '/blog';

// Pillar-Daten (Paket C) für den Related-Articles-Fallback in den Shells.
// Gleiche Datei wie die Runtime (src/components/Features/ClusterPage.svelte)
// und scripts/generate-static-routes.js; gemeinsamer Reader in
// scripts/lib/pillar-data.js.
const { loadBlogPillars } = require('./lib/pillar-data');
const blogPillars = loadBlogPillars();
// Autor-Quelle (Paket D): gleiche Datei wie die Runtime (src/utils/seo.ts,
// AuthorPage.svelte, FooterInfo.svelte).
const { loadAuthor } = require('./lib/author-data');
const authorData = loadAuthor();

// Related-Articles-Auswahl zur Build-Zeit (Paket C): gleiches Scoring wie die
// Runtime-Komponente src/components/Features/BlogPost.svelte (Kategorie +2,
// je gemeinsamem Tag +1, dann neueste zuerst), damit Shell und App dieselbe
// Reihenfolge liefern.
function selectRelatedPosts(post, enPosts) {
    if (!post) return [];
    const myTags = new Set(Array.isArray(post.tags) ? post.tags : []);
    return enPosts
        .filter(p => p && p.slug && p.slug !== post.slug)
        .map(p => {
            let score = 0;
            if (post.category && p.category === post.category) score += 2;
            const pTags = Array.isArray(p.tags) ? p.tags : [];
            for (const tag of pTags) {
                if (myTags.has(tag)) score += 1;
            }
            return { post: p, score };
        })
        .filter(entry => entry.score > 0)
        .sort((a, b) => {
            if (b.score !== a.score) return b.score - a.score;
            const dateA = String(a.post.isodate || a.post.date || '');
            const dateB = String(b.post.isodate || b.post.date || '');
            return dateB.localeCompare(dateA);
        })
        .slice(0, 5)
        .map(entry => entry.post);
}

// Unterstützte Sprachen: gleiche Liste wie generate-static-routes.js.
const supportedLanguages = [
    'en',
    'de',
    'de-CH',
    'es',
    'nl',
    'it',
    'fr',
    'pl',
    'ru',
    'tr',
    'af',
    'ja',
    'ko',
    'tlh',
    'sjn'
];

// Indexierbare Sprachen (13): tlh (Klingonisch) und sjn (Sindarin) sind keine
// gültigen ISO-639-1-Codes und erhalten für Blog-Shells keine URL.
const indexedLanguages = supportedLanguages.filter(
    lang => lang !== 'tlh' && lang !== 'sjn'
);

// Fallback-Banner, gleiche Datei wie das Publisher-Logo in src/utils/seo.ts.
const DEFAULT_IMAGE = '/images/keymoji-social-media-banner-10-2024-min.png';

// Versuche pro HTTP-Abruf, mit kurzem Backoff (1s, 2s) dazwischen.
const MAX_ATTEMPTS = 3;

// ---------------------------------------------------------------------------
// URL-Auflösung (spiegelt src/config/api.js: Env-Override, sonst Fallback)
// ---------------------------------------------------------------------------

// Bereinigt eine URL wie getApiUrl() in api.js: Quotes/Whitespace weg,
// http(s)-Prüfung, trailing slash ab. Gibt '' zurück, wenn ungültig.
function cleanApiUrl(value) {
    if (!value || typeof value !== 'string') return '';
    let cleaned = value.trim();
    cleaned = cleaned.replace(/^["']|["']$/g, '');
    cleaned = cleaned.replace(/%22/g, '');
    cleaned = cleaned.replace(/["']/g, '');
    if (!cleaned) return '';
    if (!cleaned.startsWith('http://') && !cleaned.startsWith('https://')) {
        return '';
    }
    return cleaned.replace(/\/$/, '');
}

// Liest VITE_API_URL aus .env.production, ohne weitere Variablen überhaupt
// auszulesen und ohne Werte zu loggen.
function readApiUrlFromEnvFile() {
    const envPath = path.join(__dirname, '..', '.env.production');
    if (!fs.existsSync(envPath)) return '';
    try {
        // dotenv.parse liest nur die Datei, ohne process.env zu verändern.
        const dotenv = require('dotenv');
        const parsed = dotenv.parse(fs.readFileSync(envPath));
        return cleanApiUrl(parsed.VITE_API_URL);
    } catch (error) {
        console.warn(
            '⚠️ [blog-static] Konnte .env.production nicht lesen:',
            error.message
        );
        return '';
    }
}

function resolveApiUrl() {
    // Nur Build-Zeit: process.env des Node-Schritts (CI) oder die
    // lokale .env.production.
    const fromProcessEnv = cleanApiUrl(process.env.VITE_API_URL);
    if (fromProcessEnv) return fromProcessEnv;

    const fromEnvFile = readApiUrlFromEnvFile();
    if (fromEnvFile) return fromEnvFile;

    return DEFAULT_API_URL;
}

// ---------------------------------------------------------------------------
// Datenabruf mit Retries
// ---------------------------------------------------------------------------

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Holt die Posts vom öffentlichen Backend-Endpoint /api/blog. Bis zu
// MAX_ATTEMPTS Versuche mit Backoff (1s, 2s). Wirft nur bei endgültigem
// Fehler; der Aufrufer fängt ab und beendet das Skript mit Exit 0.
async function fetchBlogPosts(apiUrl) {
    const url = `${apiUrl}${BLOG_ENDPOINT_PATH}`;
    let lastError = null;

    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
        if (attempt > 1) {
            await sleep((attempt - 1) * 1000);
        }
        try {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 20000);
            const response = await fetch(url, {
                method: 'GET',
                headers: { Accept: 'application/json' },
                signal: controller.signal
            });
            clearTimeout(timeout);

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const text = await response.text();
            if (!text || !text.trim()) {
                throw new Error('Leere Antwort (HTTP 200, 0 Bytes)');
            }
            return JSON.parse(text);
        } catch (error) {
            lastError = error;
            console.warn(
                `⚠️ [blog-static] Abrufversuch ${attempt}/${MAX_ATTEMPTS} fehlgeschlagen: ${error.message}`
            );
        }
    }
    throw lastError || new Error('Unbekannter Fehler beim Blog-Abruf');
}

// Defensives Parsing: Array direkt oder unter posts/data/items.
function extractPostsArray(payload) {
    if (Array.isArray(payload)) return payload;
    if (payload && typeof payload === 'object') {
        for (const key of ['posts', 'data', 'items']) {
            if (Array.isArray(payload[key])) return payload[key];
        }
    }
    return null;
}

// ---------------------------------------------------------------------------
// Slug-Normalisierung (identische Regeln wie src/utils/slug.ts, hier inline,
// weil das Skript CommonJS ist und kein TS importieren kann)
// ---------------------------------------------------------------------------

function sanitizeSlug(slug) {
    if (!slug || typeof slug !== 'string') return '';
    return slug
        .toLowerCase()
        .trim()
        // Entferne alle nicht-URL-freundlichen Zeichen
        .replace(/[^\w-]/g, '')
        .replace(/-+/g, '-')
        .replace(/^-+|-+$/g, '')
        .substring(0, 100);
}

// ---------------------------------------------------------------------------
// Sprache und Autoren-Felder normalisieren
// ---------------------------------------------------------------------------

// Der n8n-Workflow "Clean Post Data" liefert kein language-Feld (die Google
// Sheets "blog"-Tabelle hat keine Sprachspalte). Fehlende Sprache heißt also:
// Standard en, wie der restliche Webauftritt. Ein nicht-leerer, aber nicht
// unterstützter Wert bleibt eine explicit gemeldete Ausnahme.
const DEFAULT_LANGUAGE = 'en';

function normalizeLanguage(value) {
    const raw = typeof value === 'string' ? value.trim() : '';
    if (!raw) return DEFAULT_LANGUAGE;
    const match = supportedLanguages.find(
        l => l.toLowerCase() === raw.toLowerCase()
    );
    return match || null;
}

const EMAIL_RE = /[\w.+-]+@[\w-]+(\.[\w-]+)+/;

// Aus einem Autoren-Feld nur den Namensteil gewinnen (E-Mail-Adressen und
// spitze Klammern fallen weg). Bleibt nichts Übrig, fehlt das Feld. Der
// Backend-Endpoint stripspt bereits; hier sitzt die zweite Sicherheitsstufe,
// damit auch eine direkte Webhook-Quelle keine E-Mails in Shells oder
// posts.json schreibt.
function nameOnly(value) {
    if (typeof value !== 'string') return undefined;
    const cleaned = value
        .replace(EMAIL_RE, '')
        .replace(/[<>]/g, ' ')
        .replace(/\s{2,}/g, ' ')
        .trim();
    return cleaned || undefined;
}

function stripContactEmails(posts) {
    return posts.map(post => {
        if (!post || typeof post !== 'object') return post;
        const next = { ...post };
        for (const field of ['author', 'creator']) {
            if (!(field in next)) continue;
            const name = nameOnly(next[field]);
            if (name === undefined) {
                delete next[field];
            } else {
                next[field] = name;
            }
        }
        return next;
    });
}

// ---------------------------------------------------------------------------
// HTML-Helfer
// ---------------------------------------------------------------------------

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

const HTML_ENTITIES = {
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#39;': "'",
    '&apos;': "'",
    '&nbsp;': ' '
};

// HTML-Tags entfernen und einfache Entities decodieren (für Descriptions
// und JSON-LD-Beschreibungen).
function stripHtml(html) {
    if (!html || typeof html !== 'string') return '';
    return html
        .replace(/<[^>]*>/g, ' ')
        .replace(/&#\d+;/g, match => {
            const code = parseInt(match.slice(2, -1), 10);
            return Number.isFinite(code) ? String.fromCharCode(code) : ' ';
        })
        .replace(/&[a-z]+;/gi, match => HTML_ENTITIES[match.toLowerCase()] || ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

// Meta-Description: Excerpt (HTML-frei), max. ~155 Zeichen, an Wortgrenze.
// Der Blog ist Englisch-only; der Fallback-Text ist deshalb Englisch.
function buildDescription(post) {
    let text = stripHtml(post.excerpt) || stripHtml(post.content);
    if (!text) {
        text = 'A Keymoji blog post about emoji passwords and security.';
    }
    if (text.length <= 155) return text;
    const cut = text.substring(0, 155);
    const lastSpace = cut.lastIndexOf(' ');
    return (lastSpace > 100 ? cut.substring(0, lastSpace) : cut).trimEnd() + '…';
}

function getLocale(lang) {
    const localeMap = {
        en: 'en_US',
        de: 'de_DE',
        'de-CH': 'de_CH',
        es: 'es_ES',
        nl: 'nl_NL',
        it: 'it_IT',
        fr: 'fr_FR',
        pl: 'pl_PL',
        ru: 'ru_RU',
        tr: 'tr_TR',
        af: 'af_ZA',
        ja: 'ja_JP',
        ko: 'ko_KR'
    };
    return localeMap[lang] || 'en_US';
}

function absoluteUrl(value) {
    if (!value || typeof value !== 'string') return '';
    return value.startsWith('http') ? value : `${BASE_URL}${value}`;
}

// Pfad der Blog-Übersicht und der Startseite für die Footer-Navigation.
function navTargets(lang) {
    const blogUrl = lang === 'en' ? '/blog/' : `/${lang}/blog/`;
    const homeUrl = lang === 'en' ? '/' : `/${lang}/`;
    const isGerman = lang === 'de' || lang === 'de-CH';
    return {
        blogUrl,
        homeUrl,
        blogLabel: isGerman ? '← Zurück zum Blog' : '← Back to Blog',
        homeLabel: isGerman ? 'Startseite' : 'Home'
    };
}

// ---------------------------------------------------------------------------
// Content-Sanitierung (sanitize-html)
// ---------------------------------------------------------------------------

// Erlaubt laut Task nur article-taugliche Tags; a[href] nur mit http/https
// oder relativ, img mit src/alt. Script/Style/Iframe und alle on*-Attribute
// entfallen, weil sanitize-html alles verwirft, was nicht in der Liste steht.
const SANITIZE_OPTIONS = {
    allowedTags: [
        'p',
        'br',
        'hr',
        'h2',
        'h3',
        'h4',
        'ul',
        'ol',
        'li',
        'strong',
        'em',
        'b',
        'i',
        'a',
        'code',
        'pre',
        'blockquote',
        'img',
        'table',
        'thead',
        'tbody',
        'tr',
        'th',
        'td',
        'figure',
        'figcaption'
    ],
    allowedAttributes: {
        a: ['href', 'title'],
        img: ['src', 'alt', 'title', 'width', 'height']
    },
    allowedSchemes: ['http', 'https'],
    allowProtocolRelative: false,
    disallowedTagsMode: 'discard'
};

function sanitizeContent(html) {
    if (!html || typeof html !== 'string') return '';
    try {
        return sanitizeHtml(html, SANITIZE_OPTIONS);
    } catch (error) {
        console.warn('⚠️ [blog-static] Content-Sanitierung fehlgeschlagen:', error.message);
        return '';
    }
}

// ---------------------------------------------------------------------------
// Asset-Discovery (gleiche Logik wie generate-static-routes.js, inklusive
// Fallbacks, falls build/index.html nicht lesbar ist)
// ---------------------------------------------------------------------------

function findBuildAssets(buildDir) {
    const assets = { css: [], js: [] };

    try {
        const indexPath = path.join(buildDir, 'index.html');
        if (fs.existsSync(indexPath)) {
            const html = fs.readFileSync(indexPath, 'utf8');

            const scriptSources = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)]
                .map(match => match[1])
                .filter(src => src.endsWith('.js'));
            assets.js = [...new Set(scriptSources)];

            const styleHrefs = [...html.matchAll(/<link[^>]*>/g)]
                .map(tag => tag[0])
                .filter(tag => /rel="stylesheet"/.test(tag))
                .map(tag => {
                    const href = tag.match(/href="([^"]+)"/);
                    return href ? href[1] : null;
                })
                .filter(href => href && href.endsWith('.css'));
            assets.css = [...new Set(styleHrefs)];
        }
    } catch (error) {
        console.warn('⚠️ [blog-static] build/index.html für Assets nicht lesbar:', error.message);
    }

    return assets;
}

// ---------------------------------------------------------------------------
// JSON-LD (Struktur gespiegelt zu generateBlogPostStructuredData in
// src/utils/seo.ts)
// ---------------------------------------------------------------------------

function buildBlogPostingJsonLd(post, lang, canonicalUrl, description) {
    const title = String(post.title || '').trim();
    const plainText = stripHtml(post.content);

    // seo.ts nutzt isodate || date || now; hier zusätzlich publishedAt als
    // letzte Quelle, damit datePublished nie das Build-Datum ist.
    const datePublished =
        post.isodate || post.date || post.publishedAt || new Date().toISOString();
    const dateModified =
        post.updatedAt || post.isodate || post.date || post.publishedAt || datePublished;

    const imageUrl = absoluteUrl(post.image) || `${BASE_URL}${DEFAULT_IMAGE}`;

    // Bild als Array (Google empfiehlt ImageObject-Liste für Article). Maße nur
    // mit echten Werten: das Default-Banner ist 1640x924 px; für Post-Bilder
    // ohne bekannte Maße wird nichts erfunden. Spiegel von
    // src/utils/seo.ts (generateBlogPostStructuredData). Sobald die Bilder aus
    // docs/BLOG-IMAGE-PROMPTS.md (Paket J) existieren, die drei Seitenverhältnisse
    // (16:9, 4:3, 1:1) hier und in seo.ts ergänzen.
    const postImages = [
        {
            '@type': 'ImageObject',
            url: imageUrl,
            ...(post.image ? {} : { width: 1640, height: 924 })
        }
    ];

    return {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: title,
        description:
            plainText.substring(0, 200) ||
            description ||
            'Blog post about password security and emoji technology',
        image: postImages,
        datePublished,
        dateModified,
        // Autor aus der zentralen Quelle (src/data/author.ts); creator/author aus
        // den Daten sind nur Alt-Daten-Fallback, Standard ist der eigene Autor.
        author: {
            '@type': 'Person',
            name: post.author || post.creator || authorData.name,
            url: `${BASE_URL}${authorData.url}`,
            jobTitle: authorData.jobTitle,
            image: `${BASE_URL}${authorData.image}`,
            sameAs: authorData.sameAs
        },
        publisher: {
            '@type': 'Organization',
            name: 'Keymoji',
            url: 'https://keymoji.wtf',
            logo: {
                '@type': 'ImageObject',
                url: `${BASE_URL}${DEFAULT_IMAGE}`,
                width: 1640,
                height: 924
            }
        },
        mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': canonicalUrl
        },
        articleSection: post.category || 'Security',
        keywords: post.category
            ? `${post.category}, password security, emoji passwords, cybersecurity`
            : 'password security, emoji passwords, cybersecurity',
        inLanguage: lang,
        wordCount: plainText ? plainText.split(/\s+/).length : 0,
        timeRequired: post.readingTime ? `PT${post.readingTime}M` : undefined,
        about: {
            '@type': 'Thing',
            name: 'Password Security',
            description: 'Secure password generation and cybersecurity best practices'
        },
        isAccessibleForFree: true,
        license: 'https://creativecommons.org/licenses/by/4.0/'
    };
}

// JSON.stringify mit <Escaping, damit ein "</script>" im Content die
// JSON-LD-Block nicht vorzeitig schließen kann.
function stringifyJsonLd(value) {
    return JSON.stringify(value, null, 4).replace(/</g, '\\u003c');
}

// ---------------------------------------------------------------------------
// Shell-Generierung
// ---------------------------------------------------------------------------

function variantPath(slug, lang) {
    return lang === 'en' ? `/blog/${slug}/` : `/${lang}/blog/${slug}/`;
}

function variantFile(buildDir, slug, lang) {
    const relative = lang === 'en' ? `blog/${slug}` : `${lang}/blog/${slug}`;
    return path.join(buildDir, relative, 'index.html');
}

// Lokalisierung der Listen-Überschrift für die Blog-Indizes.
const INDEX_HEADINGS = {
    en: 'All articles',
    de: 'Alle Artikel',
    'de-CH': 'Alle Artikel',
    es: 'Todos los artículos',
    nl: 'Alle artikelen',
    it: 'Tutti gli articoli',
    fr: 'Tous les articles',
    pl: 'Wszystkie artykuły',
    ru: 'Все статьи',
    tr: 'Tüm makaleler',
    af: 'Alle artikels',
    ja: 'すべての記事',
    ko: '모든 글'
};

// Statische Artikel-Liste für den Blog-Index (/blog/).
//
// Die Index-Seite selbst erzeugt generate-static-routes.js; ihre Artikel-Liste
// rendert erst die Svelte-App. Damit /blog/ auch ohne JavaScript echte
// Artikel-Links enthält, wird hier nach der Shell-Generierung eine sichtbare
// <ul> in die Index-Seite injiziert. Die App entfernt #static-seo-content beim
// Mount (src/index.js), JS-Nutzer sehen daher weiterhin nur die interaktive
// Blog-Übersicht, Crawler und JavaScript-freie Aufrufe die statische Liste.
// Die Funktion ist idempotent: ein vorhandenes #static-seo-content wird nicht
// doppelt befüllt.
//
// Englisch-only (Kuratierungs-Entscheidung 21.12.2026): Es gibt nur /blog/
// ohne Sprachpräfix. Sind keine Artikel freigegeben (leere Allowlist), wird
// statt einer Liste ein ehrlicher Hinweistext injiziert.
function injectBlogIndexLists(buildDir, bySlug) {
    const byLang = new Map();
    for (const [slug, variants] of bySlug) {
        for (const [lang, post] of variants) {
            if (!byLang.has(lang)) byLang.set(lang, []);
            byLang.get(lang).push({
                slug,
                title: String(post.title || slug).trim(),
                date: String(post.date || post.isodate || post.updatedAt || '')
            });
        }
    }

    // Leere Allowlist: kein Artikel freigegeben => Hinweistext statt Liste.
    if (!byLang.has('en')) {
        const indexPath = path.join(buildDir, 'blog', 'index.html');
        if (!fs.existsSync(indexPath)) {
            console.warn(
                `⚠️ [blog-static] Blog-Index fehlt (${path.relative(path.join(__dirname, '..'), indexPath)}) — Hinweis übersprungen.`
            );
            return 0;
        }
        const html = fs.readFileSync(indexPath, 'utf8');
        if (html.includes('id="static-seo-content"')) {
            console.warn(
                '⚠️ [blog-static] Blog-Index enthält bereits statischen Content — Hinweis übersprungen.'
            );
            return 0;
        }
        const bodyMatch = html.match(/<body[^>]*>/);
        if (!bodyMatch) {
            console.warn(
                '⚠️ [blog-static] Blog-Index hat kein <body>-Tag — Hinweis übersprungen.'
            );
            return 0;
        }
        const section = `        <!-- Kuratierungs-Hinweis (Build-Zeitpunkt): für Crawler und ohne JavaScript sichtbar; die App ersetzt ihn beim Mount durch die interaktive Ansicht. -->
        <section id="static-seo-content" style="max-width: 800px; margin: 0 auto; padding: 2rem; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
            <h2 style="color: #253852; font-size: 1.5rem; margin-bottom: 1rem;">Blog</h2>
            <p style="color: #444; line-height: 1.6;">No articles published yet.</p>
            <p style="color: #444; line-height: 1.6;"><a href="/" style="color: #253852; font-weight: 600;">Generate a memorable emoji password</a> in the meantime — free, no account needed.</p>
        </section>
`;
        const updated = html.replace(bodyMatch[0], `${bodyMatch[0]}\n${section}`);
        fs.writeFileSync(indexPath, updated);
        console.log(
            `✅ [blog-static] Hinweistext injiziert: ${path.relative(path.join(__dirname, '..'), indexPath)} (keine Artikel freigegeben).`
        );
        return 1;
    }

    let injected = 0;
    for (const [lang, entries] of byLang) {
        const indexPath = path.join(buildDir, 'blog', 'index.html');
        if (!fs.existsSync(indexPath)) {
            console.warn(
                `⚠️ [blog-static] Blog-Index für "${lang}" fehlt (${path.relative(path.join(__dirname, '..'), indexPath)}) — Artikel-Liste übersprungen.`
            );
            continue;
        }
        const html = fs.readFileSync(indexPath, 'utf8');
        if (html.includes('id="static-seo-content"')) {
            console.warn(
                `⚠️ [blog-static] Blog-Index für "${lang}" enthält bereits statischen Content — Artikel-Liste übersprungen.`
            );
            continue;
        }
        const bodyMatch = html.match(/<body[^>]*>/);
        if (!bodyMatch) {
            console.warn(
                `⚠️ [blog-static] Blog-Index für "${lang}" hat kein <body>-Tag — Artikel-Liste übersprungen.`
            );
            continue;
        }

        // Neueste zuerst; Sortierung über ISO-Datum (lexikografisch sortierbar),
        // Einträge ohne Datum ans Ende.
        entries.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
        const items = entries
            .map(entry => {
                const isoDate = entry.date.substring(0, 10);
                const time = /^\d{4}-\d{2}-\d{2}$/.test(isoDate)
                    ? ` <time datetime="${escapeHtml(isoDate)}" style="color: #666; font-size: 0.875rem;">${escapeHtml(isoDate)}</time>`
                    : '';
                return `                <li style="margin-bottom: 0.5rem; list-style: none;"><a href="${escapeHtml(entry.slug)}/" style="color: #253852;">${escapeHtml(entry.title)}</a>${time}</li>`;
            })
            .join('\n');
        const heading = escapeHtml(INDEX_HEADINGS[lang] || INDEX_HEADINGS.en);
        const section = `        <!-- Statische Artikel-Liste (Build-Zeitpunkt): für Crawler und ohne JavaScript sichtbar; die App entfernt sie beim Mount. -->
        <section id="static-seo-content" style="max-width: 800px; margin: 0 auto; padding: 2rem; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
            <h2 style="color: #253852; font-size: 1.5rem; margin-bottom: 1rem;">${heading}</h2>
            <ul style="padding: 0; margin: 0;">
${items}
            </ul>
        </section>
`;
        const updated = html.replace(bodyMatch[0], `${bodyMatch[0]}\n${section}`);
        fs.writeFileSync(indexPath, updated);
        injected++;
        console.log(
            `✅ [blog-static] Artikel-Liste injiziert: ${path.relative(path.join(__dirname, '..'), indexPath)} (${entries.length} Artikel).`
        );
    }
    return injected;
}

function generateShellHtml({ post, slug, lang, variants, canonicalUrl, description, buildAssets, relatedPosts, pillarLinks }) {
    const title = escapeHtml(String(post.title || '').trim());
    const safeDescription = escapeHtml(description);
    const imageUrl = escapeHtml(absoluteUrl(post.image) || `${BASE_URL}${DEFAULT_IMAGE}`);
    const jsonLd = stringifyJsonLd(
        buildBlogPostingJsonLd(post, lang, canonicalUrl, description)
    );

    // BreadcrumbList (Paket C): echte Hierarchie Home > Blog > Artikel,
    // passend zum sichtbaren Nav unten und zur Runtime-Injection in
    // src/components/Features/BlogPost.svelte.
    const breadcrumbJsonLd = stringifyJsonLd({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Blog', item: `${BASE_URL}/blog/` },
            {
                '@type': 'ListItem',
                position: 3,
                name: String(post.title || '').trim(),
                item: canonicalUrl
            }
        ]
    });

    // Related Articles (Paket C): bei 2+ Treffern thematisch verwandte
    // Artikel, sonst Fallback auf die vier Pillar-Seiten (keine Waisen).
    const relatedItems =
        relatedPosts && relatedPosts.length >= 2
            ? relatedPosts
                  .map(
                      p =>
                          `                <li style="margin-bottom: 0.5rem; list-style: none;"><a href="${escapeHtml(
                              variantPath(p.slug, 'en')
                          )}" style="color: #253852;">${escapeHtml(String(p.title || '').trim())}</a></li>`
                  )
                  .join('\n')
            : (pillarLinks || [])
                  .map(
                      p =>
                          `                <li style="margin-bottom: 0.5rem; list-style: none;"><a href="${escapeHtml(
                              p.url
                          )}" style="color: #253852;">${escapeHtml(p.title)}</a></li>`
                  )
                  .join('\n');
    const relatedHeading = relatedPosts && relatedPosts.length >= 2 ? 'Related articles' : 'More topics';

    // Sichtbares Datum + Autor-Link (Paket D): <time datetime> für Crawler und
    // E-E-A-T; Link auf die Autorenseite (interne Verlinkung, keine Waise).
    const publishedIso = String(post.isodate || post.date || post.publishedAt || '').substring(0, 10);
    const authorLine = `                <p style="color: #666; font-size: 0.9rem; margin-bottom: 1.5rem;">${
        /^\d{4}-\d{2}-\d{2}$/.test(publishedIso)
            ? `<time datetime="${escapeHtml(publishedIso)}">${escapeHtml(publishedIso)}</time> · `
            : ''
    }Written by <a href="${escapeHtml(authorData.url)}" style="color: #253852; font-weight: 600;">${escapeHtml(authorData.name)}</a></p>`;

    // hreflang-Block nur bei 2+ indexierbaren Varianten desselben Slugs.
    // x-default = englische Variante, sonst erste Variante in
    // supportedLanguages-Reihenfolge. data-static="true" verhindert, dass
    // updateMetaTags() die Tags zur Laufzeit entfernt/dupliziert
    // (gleiches Muster wie generate-static-routes.js).
    let hreflangBlock = '';
    if (variants.length >= 2) {
        const enVariant = variants.find(v => v.lang === 'en');
        const defaultVariant =
            enVariant ||
            [...variants].sort(
                (a, b) =>
                    supportedLanguages.indexOf(a.lang) - supportedLanguages.indexOf(b.lang)
            )[0];
        const alternates = variants
            .map(
                v =>
                    `<link rel="alternate" hreflang="${escapeHtml(
                        v.lang
                    )}" href="${escapeHtml(
                        `${BASE_URL}${variantPath(slug, v.lang)}`
                    )}" data-static="true">`
            )
            .join('\n    ');
        hreflangBlock = `
    <!-- Language Alternates (hreflang) -->
    ${alternates}
    <link rel="alternate" hreflang="x-default" href="${escapeHtml(
        `${BASE_URL}${variantPath(slug, defaultVariant.lang)}`
    )}" data-static="true">`;
    }

    const cssFiles = buildAssets.css.length > 0 ? buildAssets.css : ['/static/css/styles.css'];
    const jsFiles = buildAssets.js.length > 0 ? buildAssets.js : ['/static/js/app.js'];
    const cssLinks = cssFiles
        .map(css => `<link rel="stylesheet" href="${escapeHtml(css)}">`)
        .join('\n    ');
    const preloadTags = [
        ...cssFiles.map(css => `<link rel="preload" href="${escapeHtml(css)}" as="style">`),
        ...jsFiles.slice(0, 2).map(js => `<link rel="preload" href="${escapeHtml(js)}" as="script">`)
    ].join('\n    ');
    const nav = navTargets(lang);
    const body = sanitizeContent(post.content);

    return `<!DOCTYPE html>
<html lang="${escapeHtml(lang)}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=yes">

    <!-- Primary Meta Tags -->
    <title>${title}</title>
    <meta name="description" content="${safeDescription}">
    <meta name="author" content="${escapeHtml(post.author || post.creator || 'Christopher Matt')}">
    <meta name="robots" content="index, follow">

    <!-- Open Graph / Facebook -->
    <meta property="og:type" content="article">
    <meta property="og:url" content="${escapeHtml(canonicalUrl)}">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${safeDescription}">
    <meta property="og:image" content="${imageUrl}">
    <meta property="og:site_name" content="Keymoji">
    <meta property="og:locale" content="${getLocale(lang)}">

    <!-- Twitter -->
    <meta property="twitter:card" content="summary_large_image">
    <meta property="twitter:url" content="${escapeHtml(canonicalUrl)}">
    <meta property="twitter:title" content="${title}">
    <meta property="twitter:description" content="${safeDescription}">
    <meta property="twitter:image" content="${imageUrl}">

    <!-- Canonical -->
    <link rel="canonical" href="${escapeHtml(canonicalUrl)}">${hreflangBlock}

    <!-- BlogPosting structured data (Spiegel von src/utils/seo.ts) -->
    <script type="application/ld+json">
    ${jsonLd}
    </script>

    <!-- BreadcrumbList structured data (Paket C) -->
    <script type="application/ld+json">
    ${breadcrumbJsonLd}
    </script>

    <!-- Preload critical resources -->
    ${preloadTags}

    <!-- Stylesheets -->
    ${cssLinks}

    <!-- Favicons -->
    <link rel="icon" type="image/x-icon" href="/favicon.ico">
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
    <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">

    <!-- Manifest for PWA -->
    <link rel="manifest" href="/manifest.json">
</head>
<body>
    <div id="app">
        <!-- Visible article content for crawlers and no-JS. src/index.js entfernt
             #static-seo-content nach dem Svelte-Mount, damit JS-Nutzer keine
             Doppelinhalte sehen. -->
        <article id="static-seo-content" style="max-width: 800px; margin: 0 auto; padding: 2rem; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
            <nav aria-label="Breadcrumb" style="font-size: 0.95rem; margin-bottom: 1.5rem;">
                <a href="${escapeHtml(nav.homeUrl)}" style="color: #253852; font-weight: 600;">Home</a>
                <span aria-hidden="true"> › </span>
                <a href="${escapeHtml(nav.blogUrl)}" style="color: #253852; font-weight: 600;">Blog</a>
                <span aria-hidden="true"> › </span>
                <span aria-current="page" style="color: #666;">${title}</span>
            </nav>
            <h1 style="color: #253852; font-size: 2rem; margin-bottom: 0.5rem;">${title}</h1>
${authorLine}
            ${body}
            <p style="margin-top: 2.5rem; padding: 1.25rem; background: #f5f5f5; border-radius: 8px;">
                <a href="${escapeHtml(nav.homeUrl)}" style="color: #253852; font-weight: 600;">Generate a memorable emoji password</a>
            </p>
            <nav aria-label="Related articles" style="margin-top: 2rem;">
                <h2 style="color: #253852; font-size: 1.2rem; margin-bottom: 0.75rem;">${relatedHeading}</h2>
                <ul style="padding: 0; margin: 0;">
${relatedItems}
                </ul>
            </nav>
        </article>
    </div>

    <!-- JavaScript bundles (interaktive Blog-Seite für JS-Nutzer) -->
    ${jsFiles.map(js => `<script src="${escapeHtml(js)}"></script>`).join('\n    ')}
</body>
</html>`;
}

// ---------------------------------------------------------------------------
// Hauptfunktion
// ---------------------------------------------------------------------------

async function generateBlogStatic() {
    const buildDir = path.join(__dirname, '../build');

    if (!fs.existsSync(buildDir)) {
        console.error('❌ [blog-static] Build-Verzeichnis nicht gefunden. Bitte zuerst npm run build ausführen.');
        return;
    }

    // Fixture-Modus für lokale Tests: kein Netzwerkabruf.
    const fixturePath = process.env.BLOG_STATIC_FIXTURE;
    let posts;
    if (fixturePath) {
        try {
            const raw = fs.readFileSync(fixturePath, 'utf8');
            const parsed = extractPostsArray(JSON.parse(raw));
            if (!parsed) {
                console.warn(`⚠️ [blog-static] Fixture ${fixturePath} enthält kein Posts-Array (erwartet: Array oder {posts|data|items}). Überspringe Blog-Static.`);
                return;
            }
            posts = stripContactEmails(parsed);
            console.log(`📄 [blog-static] Fixture-Modus: ${posts.length} Posts aus ${fixturePath}`);
        } catch (error) {
            console.warn(`⚠️ [blog-static] Fixture ${fixturePath} nicht lesbar: ${error.message}. Überspringe Blog-Static.`);
            return;
        }
    } else {
        const apiUrl = resolveApiUrl();
        if (!apiUrl) {
            console.warn('⚠️ [blog-static] Keine Backend-URL verfügbar (VITE_API_URL ungültig). Überspringe Blog-Static-Generierung.');
            return;
        }
        try {
            posts = extractPostsArray(await fetchBlogPosts(apiUrl));
        } catch (error) {
            console.warn(`⚠️ [blog-static] Blog-API nicht erreichbar (${error.message}). Überspringe Blog-Static-Generierung — der Build läuft trotzdem durch.`);
            return;
        }
        if (!posts) {
            console.warn('⚠️ [blog-static] Unerwartetes Antwortformat (kein Array und auch kein posts/data/items-Feld). Überspringe Blog-Static-Generierung.');
            return;
        }
        posts = stripContactEmails(posts);
    }

    // Statische Laufzeit-Daten für den Client: src/utils/blogApi.ts liest
    // /blog-data/posts.json (gleicher Origin, kein n8n-Host im Bundle).
    //
    // Allowlist: nur öffentliche Darstellungsfelder plus die Like-Keys
    // (id/row_number - der Like-Endpoint brauch sie und gibt postId ohnehin
    // an den Client zurück). Alles andere der Webhook-Antwort (Entwurfs-Flag,
    // E-Mail-Felder, interne Verwaltungsfelder) fällt beim Mappen weg.
    const RUNTIME_POST_FIELDS = [
        'id',
        'row_number',
        'slug',
        'title',
        'content',
        'excerpt',
        'author',
        'creator',
        'isodate',
        'date',
        'publishedAt',
        'updatedAt',
        'tags',
        'language',
        'image',
        'likes',
        'readingTime',
        'category'
    ];

    // Entwürfe und unveröffentlichte Einträge gehören nicht in die statische
    // Datei; das Flag kann im Webhook-Response unterschiedlich heißen.
    function isUnpublished(post) {
        if (post.draft === true || post.published === false) return true;
        const status =
            typeof post.status === 'string' ? post.status.trim().toLowerCase() : '';
        return status === 'draft' || status === 'unpublished';
    }

    const runtimePosts = posts
        .filter(post => post && typeof post === 'object')
        .filter(post => !isUnpublished(post))
        .filter(post => {
            if (!sanitizeSlug(post.slug)) return false;
            // Englisch-only: posts.json soll genau die Artikel enthalten,
            // für die auch Shells existieren (fehlende Sprache => en).
            return normalizeLanguage(post.language) === 'en';
        })
        .map(post => {
            const row = {};
            for (const field of RUNTIME_POST_FIELDS) {
                if (post[field] !== undefined) row[field] = post[field];
            }
            row.content = sanitizeContent(post.content);
            return row;
        });
    const blogDataDir = path.join(buildDir, 'blog-data');
    fs.mkdirSync(blogDataDir, { recursive: true });
    fs.writeFileSync(
        path.join(blogDataDir, 'posts.json'),
        JSON.stringify(runtimePosts)
    );
    console.log(`📄 [blog-static] build/blog-data/posts.json geschrieben (${runtimePosts.length} Posts).`);

    // Posts nach Slug gruppieren (Englisch-only: nur 'en'-Varianten).
    // allSlugs sammelt jeden gültigen Slug, damit am Ende pro Slug ohne
    // englische Variante gewarnt werden kann.
    const bySlug = new Map();
    const allSlugs = new Set();
    for (const post of posts) {
        if (!post || typeof post !== 'object') continue;
        // Entwürfe bekommen keine statische Shell: kein Entwurf darf als
        // öffentliches HTML im Deploy landen.
        if (isUnpublished(post)) {
            console.warn(`⚠️ [blog-static] Unveröffentlichter Post übersprungen (keine Shell, kein posts.json): ${String(post.title || '(kein Titel)').substring(0, 60)}`);
            continue;
        }
        const slug = sanitizeSlug(post.slug);
        if (!slug) {
            console.warn(`⚠️ [blog-static] Post ohne gültigen Slug übersprungen: ${String(post.title || '(kein Titel)').substring(0, 60)}`);
            continue;
        }
        // Blog ist Englisch-only (Kuratierungs-Entscheidung 21.12.2026):
        // fehlende Sprache => Default en (der n8n-Workflow liefert kein
        // language-Feld); jede andere Sprachangabe wird übersprungen und
        // gemeldet, weil es keine /<lang>/blog/-Shells mehr gibt.
        const rawLang = typeof post.language === 'string' ? post.language.trim() : '';
        const lang = normalizeLanguage(post.language);
        if (!lang) {
            console.warn(`⚠️ [blog-static] Slug "${slug}": Sprache "${rawLang}" nicht unterstützt, Variante übersprungen.`);
            continue;
        }
        if (lang !== 'en') {
            console.warn(`⚠️ [blog-static] Slug "${slug}": Sprache "${lang}" übersprungen — Blog ist Englisch-only (nur /blog/).`);
            continue;
        }
        allSlugs.add(slug);
        if (!bySlug.has(slug)) bySlug.set(slug, new Map());
        const variants = bySlug.get(slug);
        if (variants.has(lang)) {
            console.warn(`⚠️ [blog-static] Dublette für Slug "${slug}" Sprache "${lang}" übersprungen (erste Variante behalten).`);
            continue;
        }
        variants.set(lang, post);
    }

    // Slugs ohne englische Variante (z.B. nur mit language != en) komplett
    // verwerfen und melden.
    const skippedSlugs = [...allSlugs].filter(slug => !bySlug.has(slug));
    for (const slug of skippedSlugs) {
        console.warn(`⚠️ [blog-static] Slug "${slug}" hat keine englische Variante — übersprungen.`);
    }

    const buildAssets = findBuildAssets(buildDir);
    const manifest = [];
    let generated = 0;

    // Englische Posts für die Related-Auswahl (Build-Zeit, Paket C).
    const enPosts = [];
    for (const variantsMap of bySlug.values()) {
        const enVariant = variantsMap.get('en');
        if (enVariant) enPosts.push(enVariant);
    }
    // Pillar-Links als Related-Fallback (unter 2 Treffern).
    const pillarLinks = Object.values(blogPillars).map(p => ({
        title: p.title,
        url: `/blog/${p.slug}/`
    }));

    for (const [slug, variantsMap] of bySlug) {
        const variants = [...variantsMap.entries()].map(([lang, post]) => ({ lang, post }));

        for (const { lang, post } of variants) {
            const canonicalUrl = `${BASE_URL}${variantPath(slug, lang)}`;
            const description = buildDescription(post);
            const html = generateShellHtml({
                post,
                slug,
                lang,
                variants,
                canonicalUrl,
                description,
                buildAssets,
                relatedPosts: selectRelatedPosts(post, enPosts),
                pillarLinks
            });

            const filePath = variantFile(buildDir, slug, lang);
            fs.mkdirSync(path.dirname(filePath), { recursive: true });
            fs.writeFileSync(filePath, html);
            generated++;
            console.log(`✅ [blog-static] Generated: ${path.relative(path.join(__dirname, '..'), filePath)}`);

            manifest.push({
                slug,
                language: lang,
                updatedAt:
                    post.updatedAt || post.date || post.isodate || post.publishedAt || '',
                title: String(post.title || '').trim()
            });
        }
    }

    // Statische Artikel-Liste (oder Hinweistext bei leerer Allowlist) in den
    // Blog-Index (/blog/) injizieren, damit die Seite auch ohne JavaScript
    // Inhalt enthält.
    injectBlogIndexLists(buildDir, bySlug);

    // Sidecar-Manifest für generate-sitemap.js (postbuild).
    fs.writeFileSync(
        path.join(buildDir, 'blog-manifest.json'),
        JSON.stringify(manifest, null, 2)
    );

    console.log(
        `🎉 [blog-static] ${generated} Blog-Shells generiert (${bySlug.size} Slugs, ${skippedSlugs.length} übersprungen, ${manifest.length} Manifest-Einträge).`
    );
}

generateBlogStatic().catch(error => {
    // Letztes Sicherheitsnetz: ein Build darf durch keinen Blog-Fehler scheitern.
    console.warn('⚠️ [blog-static] Unerwarteter Fehler, überspringe Blog-Static:', error.message);
});