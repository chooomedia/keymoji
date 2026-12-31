// scripts/lib/blog-content.js
// Einziger Loader und Validator für content/posts/*.md (Paket P1, Variante A).
//
// Vorher gab es keinen zentralen Content-Filter: die einzige Filterlogik sass
// im Backend (keymoji-backend/api/blog.js) und wurde hierher portiert
// (Status-Gate, Feld-Normalisierung). Der Build liest ausschließlich über
// dieses Modul; n8n und das Backend haben keinen Blog-Lesepfad mehr.
//
// Öffentliche API:
//   loadPosts()            -> alle Posts (Entwürfe included), normalisiert
//   loadBuildablePosts()   -> nur status:published, validiert, dedupliziert;
//                             wirft bei Duplikaten oder Validierungsfehlern
//   validatePost(post)     -> Fehlerliste für einen Post
//   isPublished(post)      -> Status-Gate (Semantik aus api/blog.js:96-101)
//   slugify(text)          -> URL-Slug (gleiche Regeln wie src/utils/slug.ts)
//   renderMarkdown(md)     -> { html, headings } mit Heading-IDs und Sanitierung
const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');
const { Marked, Parser } = require('marked');
const sanitizeHtml = require('sanitize-html');

const REPO_ROOT = path.join(__dirname, '..', '..');
const CONTENT_DIR = path.join(REPO_ROOT, 'content');
const POSTS_DIR = path.join(CONTENT_DIR, 'posts');
const IMAGES_DIR = path.join(CONTENT_DIR, 'images');

// Slug-Format wie src/utils/slug.ts isValidSlug: Kleinbuchstaben, Ziffern,
// Bindestriche, kein führender/abschliessender Bindestrich, max. 100 Zeichen.
const SLUG_RE = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/;

// Platzhalter, die einen Build abbrechen müssen (Quelle eingesetzt, nicht
// nur markiert). Deckungsgleich mit docs/CONTENT-GUIDELINES.md.
const PLACEHOLDER_RE = /\[SOURCE:|TODO:|TBD\b|Lorem ipsum|PLACEHOLDER/i;

/**
 * URL-Slug aus Text. Gleiche Regeln wie generateSlug in src/utils/slug.ts
 * (Kleinbuchstaben, nur Wortzeichen und Bindestriche, max. 100 Zeichen).
 */
function slugify(text) {
    if (!text || typeof text !== 'string') return '';
    return text
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_]+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-+|-+$/g, '')
        .substring(0, 100)
        .replace(/-+$/, '');
}

// Erlaubt nur article-taugliche Tags (wie SANITIZE_OPTIONS in
// generate-blog-static.js) plus die Bausteine aus Paket P8 (aside für
// Callouts, nav/dl für TOC und FAQ) und id-Attribute für Anker-Links.
// Script/Style/Iframe und alle on*-Attribute entfallen, weil sanitize-html
// alles verwirft, was nicht in der Liste steht.
const SANITIZE_OPTIONS = {
    allowedTags: [
        'p',
        'br',
        'hr',
        'h1',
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
        'picture',
        'source',
        'table',
        'thead',
        'tbody',
        'tr',
        'th',
        'td',
        'figure',
        'figcaption',
        'section',
        'aside',
        'nav',
        'dl',
        'dt',
        'dd',
        'details',
        'summary',
        'div'
    ],
    allowedAttributes: {
        a: ['href', 'title', 'target', 'rel', 'class'],
        img: ['src', 'alt', 'title', 'width', 'height'],
        source: ['srcset', 'sizes', 'type', 'media', 'width', 'height'],
        h1: ['id'],
        h2: ['id'],
        h3: ['id'],
        h4: ['id'],
        p: ['class'],
        div: ['class', 'tabindex', 'role', 'aria-label'],
        details: ['class', 'open'],
        summary: ['class'],
        section: ['id', 'class', 'aria-label'],
        aside: ['id', 'role', 'aria-label', 'class'],
        nav: ['aria-label', 'class']
    },
    allowedSchemes: ['http', 'https'],
    allowProtocolRelative: false,
    disallowedTagsMode: 'discard'
};

function escapeAttr(value) {
    return String(value || '')
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

function isExternalHref(href) {
    if (!href || typeof href !== 'string') return false;
    if (!/^https?:\/\//i.test(href)) return false;
    return !/^https?:\/\/(www\.)?keymoji\.wtf(\/|$)/i.test(href);
}

/**
 * Kürzt rohe URL-Linktexte auf eine lesbare Maximallänge (inkl. "..."),
 * damit lange Referenzen wie OWASP-URLs die schmale Blog-Spalte nicht sprengen.
 */
function shortenUrlLabel(rawUrl, maxLen = 38) {
    const clean = String(rawUrl || '')
        .trim()
        .replace(/^https?:\/\//i, '')
        .replace(/^www\./i, '')
        .replace(/\/$/, '');
    if (clean.length <= maxLen) return clean;
    return `${clean.slice(0, Math.max(12, maxLen - 3))}...`;
}

/**
 * Wandelt ## TL;DR in eine hervorgehobene <aside class="km-tldr"> um und
 * verpackt ## FAQ / ## Frequently asked questions in native <details>-Akkordeons.
 */
function enhanceArticleHtml(html) {
    let out = String(html || '');

    // 1. ## TL;DR Block -> hervorgehobene Kurzfassung (Cookieliér-Muster)
    out = out.replace(
        /<h2 id="([^"]*)">\s*TL;?\s*DR\s*<\/h2>\s*([\s\S]*?)(?=<h2\b|$)/i,
        (_, id, body) => {
            const trimmed = body.trim();
            if (!trimmed) return _;
            return `<aside id="${id || 'tldr'}" class="km-tldr" aria-label="TL;DR"><p class="km-tldr-label">TL;DR</p>${trimmed}</aside>\n`;
        }
    );

    // 2. ## FAQ / ## Frequently asked questions -> native <details>/<summary>
    out = out.replace(
        /(<h2 id="([^"]*)">\s*(?:FAQ|Frequently asked questions)\s*<\/h2>)([\s\S]*?)(?=<h2\b|$)/i,
        (full, headingHtml, id, body) => {
            if (!/<h3\b/i.test(body)) return full;
            const chunks = body.split(/(?=<h3\b[^>]*>)/i);
            const intro = chunks[0] && !/^<h3\b/i.test(chunks[0].trim()) ? chunks.shift().trim() : '';
            const items = chunks
                .map((chunk) => {
                    const match = /^<h3[^>]*>([\s\S]*?)<\/h3>([\s\S]*)$/i.exec(chunk.trim());
                    if (!match) return chunk;
                    const question = match[1].trim();
                    const answer = match[2].trim();
                    if (!answer) return chunk;
                    return `<details class="km-faq-item"><summary><h3>${question}</h3></summary><div class="km-faq-body">${answer}</div></details>`;
                })
                .join('\n');
            return `<section class="km-faq" aria-label="Frequently asked questions">\n${headingHtml}\n${intro}\n${items}\n</section>\n`;
        }
    );

    // 3. Tabellen in horizontal scrollbaren Container wrappen (kein Überlauf über .content-wrapper)
    out = out.replace(
        /<table\b[^>]*>[\s\S]*?<\/table>/gi,
        (tableHtml) =>
            `<div class="km-table-wrap" tabindex="0" role="region" aria-label="Scrollable comparison table">${tableHtml}</div>`
    );

    return out;
}

/**
 * Zerlegt einen normalisierten Source-String ("Titel - https://... (Pub)") in
 * strukturierten Titel, URL und Metatext für saubere Quellenlisten.
 */
function parseSourceEntry(entry) {
    const raw = String(entry || '').trim();
    const urlMatch = raw.match(/https?:\/\/[^\s)]+/i);
    if (!urlMatch) {
        return { label: raw, url: '', displayUrl: '', suffix: '' };
    }
    const url = urlMatch[0].replace(/[.,;]+$/, '');
    const idx = raw.indexOf(url);
    const before = raw.slice(0, idx).replace(/[\s\-:]+$/, '').trim();
    const after = raw.slice(idx + url.length).replace(/^[\s,;]+/, '').trim();
    return {
        label: before || shortenUrlLabel(url, 44),
        url,
        displayUrl: shortenUrlLabel(url, 38),
        suffix: after
    };
}

function sanitizeContent(html) {
    if (!html || typeof html !== 'string') return '';
    return sanitizeHtml(html, SANITIZE_OPTIONS);
}

/**
 * Rendert Markdown zu sanitize-html-bereinigtem HTML und liefert die
 * Überschriften mit generierten IDs (für Inhaltsverzeichnisse und
 * Anker-Links). IDs sind pro Dokument eindeutig (-2, -3, … bei Dubletten).
 */
function renderMarkdown(markdown) {
    const headings = [];
    const usedIds = new Set();
    const md = new Marked({ gfm: true });
    md.use({
        renderer: {
            heading(token) {
                const inline = this.parser.parseInline(token.tokens);
                const plain = inline.replace(/<[^>]+>/g, '').trim();
                let id = slugify(plain) || 'section';
                let candidate = id;
                let n = 2;
                while (usedIds.has(candidate)) {
                    candidate = `${id}-${n}`;
                    n += 1;
                }
                usedIds.add(candidate);
                headings.push({ depth: token.depth, text: plain, id: candidate });
                return `<h${token.depth} id="${candidate}">${inline}</h${token.depth}>\n`;
            },
            link(token) {
                const href = token.href || '';
                let inline = this.parser.parseInline(token.tokens);
                const plain = inline.replace(/<[^>]+>/g, '').trim();
                const external = isExternalHref(href);
                let title = token.title || '';

                if (external && /^https?:\/\//i.test(plain)) {
                    inline = escapeAttr(shortenUrlLabel(plain, 38));
                    if (!title) title = href;
                }

                const attrs = [`href="${escapeAttr(href)}"`];
                if (title) attrs.push(`title="${escapeAttr(title)}"`);
                if (external) {
                    attrs.push('target="_blank"', 'rel="noopener noreferrer"', 'class="km-external-link"');
                }
                return `<a ${attrs.join(' ')}>${inline}</a>`;
            },
            blockquote(token) {
                const inner = this.parser.parse(token.tokens);
                const calloutMatch = /^<p>\s*(?:<strong>(Note|Warning|Tip|Important|Merke|Achtung):?<\/strong>|\[!(NOTE|WARNING|TIP|IMPORTANT)\])\s*/i.exec(
                    inner.trim()
                );
                if (calloutMatch) {
                    const rawKind = (calloutMatch[1] || calloutMatch[2] || 'note').toLowerCase();
                    const kind =
                        rawKind === 'warning' || rawKind === 'achtung'
                            ? 'warning'
                            : rawKind === 'tip'
                              ? 'tip'
                              : 'note';
                    const label = kind === 'warning' ? 'Warning' : kind === 'tip' ? 'Tip' : 'Note';
                    const cleaned = inner.trim().replace(calloutMatch[0], '<p>');
                    return `<aside class="km-callout km-callout-${kind}" aria-label="${label}"><p class="km-callout-label">${label}</p>${cleaned}</aside>\n`;
                }
                return `<blockquote>\n${inner}</blockquote>\n`;
            }
        }
    });
    const raw = md.parse(markdown || '');
    return { html: sanitizeContent(enhanceArticleHtml(raw)), headings };
}

// YAML-Datum (gray-matter liefert Date-Objekte) auf 'YYYY-MM-DD' normalisieren.
function toDate(value) {
    if (value instanceof Date && !Number.isNaN(value.getTime())) {
        return value.toISOString().slice(0, 10);
    }
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) {
        return value.slice(0, 10);
    }
    return '';
}

// Felder wie tags/keywords: Array beibehalten, Einzel-String wrappen.
function toArray(value) {
    if (Array.isArray(value)) {
        return value.map((v) => String(v).trim()).filter(Boolean);
    }
    if (typeof value === 'string' && value.trim()) {
        return [value.trim()];
    }
    return [];
}

/**
 * Quellen nach Content-Vertrag normalisieren. Erlaubt sind Strings
 * ("Name - URL") und Objekte {title, url, publisher, accessed}; Objekte
 * werden zu "Titel - URL (Publisher, accessed DATE)" zusammengefasst. Leere
 * Einträge fallen raus, wie bei toArray.
 */
function normalizeSources(value) {
    const entries = Array.isArray(value) ? value : value ? [value] : [];
    return entries
        .map((entry) => {
            if (entry && typeof entry === 'object') {
                const title = String(entry.title || '').trim();
                const url = String(entry.url || '').trim();
                const publisher = String(entry.publisher || '').trim();
                const accessed = String(entry.accessed || '').trim();
                if (!title && !url) return '';
                let out = title && url ? `${title} - ${url}` : title || url;
                if (publisher) out += ` (${publisher})`;
                if (accessed) out += `, accessed ${accessed}`;
                // 3. Tabellen in horizontal scrollbaren Container wrappen (kein Überlauf über .content-wrapper)
    out = out.replace(
        /<table\b[^>]*>[\s\S]*?<\/table>/gi,
        (tableHtml) =>
            `<div class="km-table-wrap" tabindex="0" role="region" aria-label="Scrollable comparison table">${tableHtml}</div>`
    );

    return out;
            }
            return String(entry || '').trim();
        })
        .filter(Boolean);
}

/**
 * Bild nach Content-Vertrag normalisieren: Objekt {src, alt, width, height}
 * oder flacher String plus image_alt/imageAlt. Leerer String oder ein
 * Anderes wird zu {} - ein Artikel ohne Bild darf den Build nicht brechen.
 */
function normalizeImage(value, altFallback) {
    let src = '';
    let alt = '';
    let width = 0;
    let height = 0;
    if (typeof value === 'string') {
        src = value.trim();
        alt = String(altFallback == null ? '' : altFallback).trim();
    } else if (value && typeof value === 'object') {
        src = String(value.src || '').trim();
        alt = String(value.alt || (altFallback == null ? '' : altFallback)).trim();
        width = Number(value.width) || 0;
        height = Number(value.height) || 0;
    }
    return { src, alt, width, height };
}

// Text der '## TL;DR'-Sektion (erste Sektion, wenn ihr Name TL;DR ist).
// Wird für Schema abstract und GEO-Zitierfähigkeit genutzt.
function extractTldr(markdown) {
    const match = /^##\s*TL;?\s*DR\s*\n([\s\S]*?)(?=\n##\s|\n#\s|$)/im.exec(markdown || '');
    if (!match) return '';
    return match[1]
        .replace(/\s+/g, ' ')
        .trim();
}

// Kurzexcerpt aus dem ersten Absatz (für Karten und Schema abstract).
// Markdown-Inline-Syntax wird entfernt, Länge bei ~220 Zeichen gekappt.
function deriveExcerpt(markdown) {
    try {
        const md = new Marked({ gfm: true });
        const parser = new Parser();
        const tokens = md.lexer(markdown || '');
        for (const token of tokens) {
            if (token.type !== 'paragraph' || !token.tokens) continue;
            const inline = parser.parseInline(token.tokens);
            const text = inline
                .replace(/<[^>]+>/g, '')
                .replace(/\s+/g, ' ')
                .trim();
            if (!text) continue;
            return text.length > 220
                ? `${text.slice(0, 217).replace(/\s+\S*$/, '')}…`
                : text;
        }
    } catch (error) {
        // Excerpt ist nur Komfort; ein Fehler darf den Build nicht stoppen.
    }
    return '';
}

/**
 * Liest alle content/posts/*.md ein. _template.md wird übersprungen.
 * Entwürfe sind enthalten; der Aufrufer filtert über isPublished().
 */
function loadPosts({ postsDir = POSTS_DIR } = {}) {
    if (!fs.existsSync(postsDir)) return [];
    const files = fs
        .readdirSync(postsDir)
        .filter((f) => f.endsWith('.md') && f !== '_template.md')
        .sort();

    return files.map((file) => {
        const fileSlug = path.basename(file, '.md');
        const raw = fs.readFileSync(path.join(postsDir, file), 'utf8');
        const { data, content } = matter(raw);
        const { html, headings } = renderMarkdown(content);
        const image = normalizeImage(
            data.image,
            data.image_alt != null ? data.image_alt : data.imageAlt
        );

        return {
            file,
            fileSlug,
            rawContent: content,
            slug: String(data.slug || '').trim() || fileSlug,
            title: String(data.title || '').trim(),
            description: String(data.description || '').trim(),
            status: String(data.status || '').trim().toLowerCase(),
            author: String(data.author || '').trim(),
            datePublished: toDate(data.datePublished),
            dateModified: toDate(data.dateModified),
            category: String(data.category || '').trim(),
            cluster: String(data.cluster || '').trim(),
            type: String(data.type || '').trim(),
            tags: toArray(data.tags),
            keywords: toArray(data.keywords),
            sources: normalizeSources(data.sources),
            image: {
                src: String(image.src || '').trim(),
                alt: String(image.alt || '').trim(),
                width: Number(image.width) || 0,
                height: Number(image.height) || 0
            },
            content: html,
            headings,
            excerpt: deriveExcerpt(content),
            tldr: extractTldr(content)
        };
    });
}

/**
 * Status-Gate. Semantik aus keymoji-backend/api/blog.js:96-101, verschärft:
 * im Markdown-Layout muss status wörtlich 'published' sein. Alles andere
 * (draft, unpublished, leer) wird nie gebaut.
 */
function isPublished(post) {
    return post.status === 'published';
}

/**
 * Validiert einen Post. Liefert eine Liste von Fehlermeldungen (leer = ok).
 * requireTldr erzwingt eine '## TL;DR'-Sektion als erste Überschrift
 * (ab dem zweiten veröffentlichten Artikel, Aufrufer entscheidet).
 */
function validatePost(post, { requireTldr = false, contentDir = CONTENT_DIR } = {}) {
    const errors = [];
    const fail = (msg) => errors.push(`${post.file}: ${msg}`);

    // Slug: Format, Länge und Übereinstimmung mit dem Dateinamen.
    if (!post.slug) {
        fail('missing slug');
    } else if (!SLUG_RE.test(post.slug)) {
        fail(`slug "${post.slug}" is not a valid slug (lowercase letters, digits, hyphens, max 100)`);
    }
    if (post.slug && post.fileSlug && post.slug !== post.fileSlug) {
        fail(`slug "${post.slug}" does not match file name "${post.fileSlug}.md"`);
    }

    if (!post.title || post.title.length < 3) fail('missing or too short title');
    if (!post.description) fail('missing description');
    else if (post.description.length > 155) {
        fail(`description is ${post.description.length} characters (max 155)`);
    }
    if (!post.author) fail('missing author');
    if (!post.datePublished) fail('missing or invalid datePublished');
    if (!post.dateModified) fail('missing or invalid dateModified');
    if (
        post.datePublished &&
        post.dateModified &&
        post.dateModified < post.datePublished
    ) {
        fail('dateModified is before datePublished');
    }
    if (!post.category) fail('missing category');
    if (!post.cluster) fail('missing cluster');
    if (post.type !== 'pillar' && post.type !== 'article') {
        fail(`type must be "pillar" or "article", got "${post.type || '(empty)'}"`);
    }
    if (post.sources.length === 0) fail('sources must not be empty');
    else if (post.sources.some((s) => !s || !s.trim())) {
        fail('sources entries must be non-empty strings');
    }

    // Bild: nur lokal unter content/images/, externe URLs verboten (CSP,
    // Datenschutz, tote Hotlinks - siehe docs/BLOG-IMAGE-PROMPTS.md).
    const imgSrc = post.image.src;
    if (imgSrc) {
        if (/^https?:\/\//i.test(imgSrc)) {
            fail('image.src must be a local path under content/images/, external URLs are forbidden');
        } else {
            const abs = path.resolve(contentDir, imgSrc);
            const imagesRoot = path.resolve(contentDir, 'images');
            if (!abs.startsWith(imagesRoot + path.sep)) {
                fail('image.src must point inside content/images/');
            } else if (!fs.existsSync(abs)) {
                fail(`image file missing: ${imgSrc}`);
            }
            if (!post.image.alt) fail('image.alt is required when image.src is set');
        }
    }

    // Platzhalter brechen den Build, bis die Quelle eingesetzt ist.
    if (PLACEHOLDER_RE.test(post.rawContent)) {
        fail('body contains a placeholder ([SOURCE:, TODO:, TBD, Lorem ipsum, PLACEHOLDER)');
    }

    if (requireTldr) {
        const first = post.headings[0];
        const normalized = first ? first.text.replace(/[^a-z]/gi, '').toLowerCase() : '';
        if (normalized !== 'tldr' && normalized !== 'tdr') {
            fail('first section must be "## TL;DR" (required from the second published article onward)');
        }
    }

    return errors;
}

/**
 * Build-Abbruch bei doppelten Slugs: zwei Dateien mit gleichem Slug würden
 * sonst still eine Seite überschreiben.
 */
function dedupeSlugs(posts) {
    const seen = new Map();
    const duplicates = [];
    for (const post of posts) {
        if (!post.slug) continue;
        if (seen.has(post.slug)) {
            duplicates.push(`"${post.slug}" (${seen.get(post.slug)} and ${post.file})`);
        } else {
            seen.set(post.slug, post.file);
        }
    }
    if (duplicates.length > 0) {
        throw new Error(
            `Duplicate blog slugs found, build aborted:\n  - ${duplicates.join('\n  - ')}`
        );
    }
}

/**
 * Alles, was der Build bauen darf: nur veröffentlichte Posts, nach Slug
 * dedupliziert, einzeln validiert. Wirft bei Validierungsfehlern oder
 * Duplikaten - der Build bricht absichtlich ab.
 */
function loadBuildablePosts({ postsDir = POSTS_DIR } = {}) {
    const posts = loadPosts({ postsDir });
    dedupeSlugs(posts);
    const published = posts.filter(isPublished);
    const errors = [];
    published.forEach((post, index) => {
        errors.push(...validatePost(post, { requireTldr: index >= 1 }));
    });
    if (errors.length > 0) {
        throw new Error(
            `Blog content validation failed, build aborted:\n  - ${errors.join('\n  - ')}`
        );
    }
    return published;
}

// Geschätzte Lesezeit in Minuten für sanitisierten HTML-Content. Konvention
// wie im bisherigen Runtime-Helper (200 Wörter/Minute, mindestens 1).
function estimateReadTime(html, wordsPerMinute = 200) {
    const text = String(html || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    if (!text) return 1;
    const words = text.split(' ').filter(Boolean).length;
    return Math.max(1, Math.ceil(words / wordsPerMinute));
}

module.exports = {
    CONTENT_DIR,
    POSTS_DIR,
    IMAGES_DIR,
    SLUG_RE,
    slugify,
    estimateReadTime,
    renderMarkdown,
    sanitizeContent,
    shortenUrlLabel,
    parseSourceEntry,
    extractTldr,
    normalizeSources,
    normalizeImage,
    loadPosts,
    loadBuildablePosts,
    validatePost,
    isPublished,
    dedupeSlugs
};