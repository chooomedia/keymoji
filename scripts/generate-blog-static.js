// scripts/generate-blog-static.js
// Erzeugt zur Build-Zeit statische HTML-Shells und Daten für den Blog.
//
// Ablauf in npm run build: webpack → generate-static-routes.js →
// generate-blog-static.js → optimize-build.js. Die Shells liegen unter
// build/blog/<slug>/ (Englisch-only, unprefixed; Kuratierungs-Entscheidung
// 21.12.2026) und werden von der .htaccess als echte Verzeichnisse mit
// index.html ausgeliefert (DirectoryIndex), sonst greifen die 404-Rewrites.
//
// Datenquelle: content/posts/*.md über scripts/lib/blog-content.js (einzige
// Quelle, packagespezifisch seit der Umstellung auf Markdown im Repo,
// docs/adr/0001). Nur status:published und validierte Artikel werden gebaut;
// ungültige Content-Dateien und doppelte Slugs brechen den Build absichtlich
// ab (Akzeptanz P1, CI-Job P5). Der frühere Weg über den Backend-Endpoint
// /api/blog ist entfallen: ein öffentlicher Daten-Endpoint im Lesepfad ist
// nicht mehr nötig.
//
// Erzeugte Artefakte:
//   build/blog/<slug>/index.html   statische Shell pro Artikel (Crawler/no-JS)
//   build/blog/<slug>/post.json    Volldaten je Artikel für die SPA-Runtime
//   build/blog-manifest.json       Liste für Runtime-Listing und Sitemap
//   build/blog/index.html           sichtbare Artikelliste (Injection)
const fs = require('fs');
const path = require('path');

const { loadBuildablePosts, estimateReadTime, parseSourceEntry, CONTENT_DIR } = require('./lib/blog-content');
const schema = require('./lib/schema');
const images = require('./lib/images');
const { loadAuthor } = require('./lib/author-data');
// Paket B (22.12.2026): eine Quelle für den einzigen Pre-Screen aller Routen.
// Phase 3 (22.12.2026): Loader-SSR und kritisches CSS aus scripts/lib/loader-ssr.js.
const { renderPreloadShell, extractCriticalCss } = require('./lib/loader-ssr');
const CRITICAL_LOADER_CSS = extractCriticalCss(path.join(__dirname, '..', 'build'));
const { themeBootScriptTag } = require('./lib/theme-boot');
const { blogDocumentTitle } = require('../src/utils/blogTitle');
const authorData = loadAuthor();

// Autoren-Slug aus dem Frontmatter → Anzeigename. Aktuell gibt es genau einen
// Autoren (src/data/author.ts); unbekannte Slugs gehen unverändert durch.
function resolveAuthorName(slug) {
    if (!slug) return authorData.name;
    const knownSlug = String(authorData.url || '').split('/').filter(Boolean).pop();
    return slug === knownSlug ? authorData.name : slug;
}

const BASE_URL = schema.BASE_URL;

// Pfad und Datei eines Artikel-Shells (Englisch-only: kein Sprachpräfix).
function postPath(slug) {
    return `/blog/${slug}/`;
}

function postFile(buildDir, slug) {
    return path.join(buildDir, 'blog', slug, 'index.html');
}

// Related-Articles-Auswahl zur Build-Zeit: gleiches Scoring wie die Runtime
// (Kategorie +2, je gemeinsamem Tag +1, dann neueste zuerst), damit Shell und
// App dieselbe Reihenfolge liefern.
function selectRelatedPosts(post, posts) {
    if (!post) return [];
    const myTags = new Set(Array.isArray(post.tags) ? post.tags : []);
    return posts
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
            const dateA = String(a.post.datePublished || '');
            const dateB = String(b.post.datePublished || '');
            return dateB.localeCompare(dateA);
        })
        .slice(0, 5)
        .map(entry => entry.post);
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

// Pfad der Blog-Übersicht und der Startseite für die Navigation in den Shells.
function navTargets() {
    return {
        blogUrl: '/blog/',
        homeUrl: '/',
        blogLabel: '← Back to Blog',
        homeLabel: 'Home'
    };
}

// ---------------------------------------------------------------------------
// Asset-Discovery (gleiche Logik wie generate-static-routes.js, inklusive
// Fallbacks, falls build/index.html nicht lesbar ist)
// ---------------------------------------------------------------------------

function findBuildAssets(buildDir) {
    const assets = { css: [], js: [] };

    try {
        const indexPath = path.join(buildDir, 'index.html');
        const html = fs.readFileSync(indexPath, 'utf8');

        const scriptSources = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)]
            .map(match => match[1])
            .filter(src => src.endsWith('.js'));
        assets.js = [...new Set(scriptSources)];

        const styleSources = [
            ...html.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/g),
            ...html.matchAll(/<link[^>]+href="([^"]+)"[^>]+rel="stylesheet"/g)
        ]
            .map(match => match[1])
            .filter(href => href.endsWith('.css'));
        assets.css = [...new Set(styleSources)];
    } catch (error) {
        console.warn('⚠️ [blog-static] build/index.html für Assets nicht lesbar:', error.message);
    }

    return assets;
}

// ---------------------------------------------------------------------------
// Statische Artikel-Liste für den Blog-Index (/blog/).
//
// Die Index-Seite selbst erzeugt generate-static-routes.js; ihre Artikel-Liste
// rendert erst die Svelte-App. Damit /blog/ auch ohne JavaScript echte
// Artikel-Links (und Bilder) enthält, wird hier nach der Shell-Generierung der
// leere #preload-content-Slot der Pre-Screen-Shell mit der Liste befüllt
// (Paket B: ein Pre-Screen für alle Routen). BlogGrid entfernt ihn beim Mount
// (src/components/Features/BlogGrid.svelte), JS-Nutzer sehen daher weiterhin
// nur die interaktive Blog-Übersicht, Crawler und JavaScript-freie Aufrufe die
// statische Liste. Idempotent: eine bereits befüllte Slot wird nicht doppelt
// befüllt.
//
// Englisch-only (Kuratierungs-Entscheidung 21.12.2026): Es gibt nur /blog/
// ohne Sprachpräfix. Sind keine Artikel freigegeben, wird statt einer Liste ein
// ehrlicher Hinweistext injiziert.
function injectBlogIndexLists(buildDir, posts, prerenderManifest) {
    const indexPath = path.join(buildDir, 'blog', 'index.html');
    if (!fs.existsSync(indexPath)) {
        console.warn(
            `⚠️ [blog-static] Blog-Index fehlt (${path.relative(path.join(__dirname, '..'), indexPath)}) — Liste übersprungen.`
        );
        return 0;
    }
    const html = fs.readFileSync(indexPath, 'utf8');
    // Paket B: die Shell bringt einen leeren #preload-content-Slot mit (Pre-
    // Screen aus generate-static-routes.js). Genau dieser wird befüllt; ist er
    // schon gefüllt (zweiter Lauf), wird übersprungen.
    const emptySlot = /<div id="preload-content">\s*<\/div>/;
    if (!emptySlot.test(html)) {
        console.warn(
            '⚠️ [blog-static] Blog-Index ohne leeren #preload-content-Slot — Liste übersprungen.'
        );
        return 0;
    }

    let section;
    if (posts.length === 0) {
        // Keine Artikel freigegeben: ehrlicher Hinweis statt leerer Liste.
        section = `<h2>Blog</h2>
            <p>No articles published yet.</p>
            <p><a href="/">Generate a memorable emoji password</a> in the meantime — free, no account needed.</p>`;
    } else {
        // Neueste zuerst; Sortierung über ISO-Datum (lexikografisch
        // sortierbar), Einträge ohne Datum ans Ende.
        const entries = [...posts].sort((a, b) =>
            (b.datePublished || '').localeCompare(a.datePublished || '')
        );
        const items = entries
            .map(entry => {
                const isoDate = (entry.datePublished || '').substring(0, 10);
                const time = /^\d{4}-\d{2}-\d{2}$/.test(isoDate)
                    ? ` <time datetime="${escapeHtml(isoDate)}">${escapeHtml(isoDate)}</time>`
                    : '';
                const imageSrc = entry.image && entry.image.src;
                // Frontmatter-Pfade sind content-relativ ("images/<slug>/…");
                // im Deploy liegen sie unter /images/… (build-Spiegel).
                const publicSrc = imageSrc
                    ? imageSrc.startsWith('/')
                        ? imageSrc
                        : `/${imageSrc}`
                    : '';
                const thumb = publicSrc
                    ? `<img src="${escapeHtml(publicSrc)}" alt="${escapeHtml(entry.image.alt || '')}" width="96" height="54" loading="lazy">`
                    : '';
                return `                <li>${thumb}<a href="${escapeHtml(postPath(entry.slug))}">${escapeHtml(entry.title)}</a>${time}<br><span class="km-muted">${escapeHtml(entry.excerpt || entry.description || '')}</span></li>`;
            })
            .join('\n');
        // Semantisches Markup; Look kommt aus CRITICAL_CSS (#preload-content).
        // H1 wie in der App: BlogGrid rendert translations.blog.title || 'Blog'
        // über PageLayout (SE Ranking 23.12.: H1 fehlte auf /blog/).
        section = `<h1>Blog</h1>
            <h2>All articles</h2>
            <ul class="km-plain">
${items}
            </ul>`;
    }

    // Prerender-Daten (Hotfix 21.12.2026): Manifest-Einträge als reines
    // JSON-Datenblock (type="application/json" wird vom Browser nicht
    // ausgeführt und ist damit von script-src/CSP nicht betroffen). Das
    // BlogGrid liest sie beim Mount und rendert die Liste sofort (Hydration
    // statt Skeleton-Flash). "<" zu < escapen verhindert jedes
    // </script>-Breakout aus Titel/Exzerpten.
    const prerenderJson = JSON.stringify(prerenderManifest || []).replace(/</g, '\\u003c');
    const prerenderScript =
        `        <script type="application/json" id="blog-prerender">${prerenderJson}</script>`;

    // Paket B: Liste in den leeren #preload-content-Slot; der Prerender-Block
    // (#59-Vertrag, unverändert) steht direkt darunter. Der alte Spinner-
    // Unterdrückungs-Hack entfällt: die Shell hat keinen Shell-Spinner mehr,
    // der Pre-Screen IST der gestaltete Ladezustand.
    const updated = html.replace(
        emptySlot,
        `<div id="preload-content">\n                ${section}\n            </div>\n            ${prerenderScript}`
    );

    fs.writeFileSync(indexPath, updated);
    console.log(
        `✅ [blog-static] Artikel-Liste injiziert: ${path.relative(path.join(__dirname, '..'), indexPath)} (${posts.length} Artikel).`
    );
    return 1;
}

// ---------------------------------------------------------------------------
// Shell-Generierung
// ---------------------------------------------------------------------------

function generateShellHtml({ post, canonicalUrl, buildAssets, relatedPosts, pillarLinks }) {
    const title = escapeHtml(post.title);
    const documentTitle = escapeHtml(blogDocumentTitle(post.title));
    const safeDescription = escapeHtml(post.description);
    const imageUrl = escapeHtml(
        post.image && post.image.src
            ? schema.absoluteUrl(post.image.src)
            : schema.absoluteUrl(schema.DEFAULT_IMAGE)
    );
    // og/twitter:image zeigt die 1200px-JPEG-Variante (Crawler-Freundlichkeit),
    // nicht das WebP der Seite; og:image:width/height gehören zur OG-Variante.
    const ogImage = escapeHtml(
        post.image && post.image.og
            ? schema.absoluteUrl(post.image.og)
            : schema.absoluteUrl(schema.DEFAULT_IMAGE)
    );
    // Ohne eigens erzeugte OG-Variante (Fallback-Banner) lassen sich die
    // Maße nicht seriös behaupten: die width/height-Tags fehlen dann.
    const ogImageWidth = post.image && post.image.ogWidth ? post.image.ogWidth : 0;
    const ogImageHeight = post.image && post.image.ogHeight ? post.image.ogHeight : 0;
    // BlogPosting + BreadcrumbList aus scripts/lib/schema.js (einzige Schema-
    // Quelle seit P1; vorher fünf parallele Implementierungen, Befund E5).
    const jsonLd = schema.stringifyJsonLd(
        schema.blogPosting(post, { lang: 'en', canonicalUrl })
    );
    const breadcrumbJsonLd = schema.stringifyJsonLd(
        schema.breadcrumbList([
            { name: 'Home', url: `${BASE_URL}/` },
            { name: 'Blog', url: `${BASE_URL}/blog/` },
            { name: post.title, url: canonicalUrl }
        ])
    );

    // Related Articles: bei 2+ Treffern thematisch verwandte Artikel, sonst
    // Fallback auf die übrigen Pillar-Seiten (keine Waisen).
    const relatedItems =
        relatedPosts && relatedPosts.length >= 2
            ? relatedPosts
                  .map(
                      p =>
                          `                <li><a href="${escapeHtml(
                              postPath(p.slug)
                          )}">${escapeHtml(p.title)}</a></li>`
                  )
                  .join('\n')
            : (pillarLinks || [])
                  .map(
                      p =>
                          `                <li><a href="${escapeHtml(
                              postPath(p.slug)
                          )}">${escapeHtml(p.title)}</a></li>`
                  )
                  .join('\n');
    const relatedHeading = relatedPosts && relatedPosts.length >= 2 ? 'Related articles' : 'More topics';

    // Sichtbares Datum + Autor-Link: <time datetime> für Crawler und E-E-A-T;
    // Link auf die Autorenseite (interne Verlinkung, keine Waise).
    const publishedIso = (post.datePublished || '').substring(0, 10);
    const modifiedIso = (post.dateModified || '').substring(0, 10);
    const updatedPart =
        /^\d{4}-\d{2}-\d{2}$/.test(modifiedIso) && modifiedIso !== publishedIso
            ? ` · Updated <time datetime="${escapeHtml(modifiedIso)}">${escapeHtml(modifiedIso)}</time>`
            : '';
    const authorLine = `            <p class="km-muted">${
        /^\d{4}-\d{2}-\d{2}$/.test(publishedIso)
            ? `<time datetime="${escapeHtml(publishedIso)}">${escapeHtml(publishedIso)}</time>${updatedPart} · `
            : ''
    }Written by <a href="${escapeHtml(authorData.url)}">${escapeHtml(
        resolveAuthorName(post.author)
    )}</a> · <a href="${escapeHtml(authorData.linkedin)}" target="_blank" rel="author noopener noreferrer">LinkedIn</a></p>`;

    const sourcesItems = (Array.isArray(post.sources) ? post.sources : [])
        .map((entry) => {
            const parsed = parseSourceEntry(entry);
            if (!parsed.url) {
                return `                <li>${escapeHtml(parsed.label)}</li>`;
            }
            const suffix = parsed.suffix ? ` <span class="km-muted">${escapeHtml(parsed.suffix)}</span>` : '';
            return `                <li><a href="${escapeHtml(parsed.url)}" target="_blank" rel="noopener noreferrer" class="km-external-link">${escapeHtml(parsed.label)}</a>${suffix}</li>`;
        })
        .join('\n');
    const sourcesBlock = sourcesItems
        ? `\n            <section aria-label="Sources" class="km-sources">\n                <h2>Sources</h2>\n                <ol>\n${sourcesItems}\n                </ol>\n            </section>`
        : '';

    const cssFiles = buildAssets.css.length > 0 ? buildAssets.css : ['/static/css/styles.css'];
    const jsFiles = buildAssets.js.length > 0 ? buildAssets.js : ['/static/js/app.js'];
    const cssLinks = cssFiles
        .map(css => `<link rel="stylesheet" href="${escapeHtml(css)}">`)
        .join('\n    ');
    const preloadTags = [
        ...cssFiles.map(css => `<link rel="preload" href="${escapeHtml(css)}" as="style">`),
        ...jsFiles.slice(0, 2).map(js => `<link rel="preload" href="${escapeHtml(js)}" as="script">`)
    ].join('\n    ');
    const nav = navTargets();
    // Content ist bereits sanitisiert (scripts/lib/blog-content.js).
    const body = post.content;

    return `<!DOCTYPE html>
<html lang="en">
<head>
    ${themeBootScriptTag()}
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=yes">

    <!-- Primary Meta Tags -->
    <title>${documentTitle}</title>
    <meta name="description" content="${safeDescription}">
    <meta name="author" content="${escapeHtml(resolveAuthorName(post.author))}">
    <meta name="robots" content="index, follow">

    <!-- Open Graph / Facebook -->
    <meta property="og:type" content="article">
    <meta property="og:url" content="${escapeHtml(canonicalUrl)}">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${safeDescription}">
    <meta property="og:image" content="${ogImage}">
    ${ogImageWidth ? `<meta property="og:image:width" content="${ogImageWidth}">\n    <meta property="og:image:height" content="${ogImageHeight}">\n    ` : ''}<meta property="og:site_name" content="Keymoji">
    <meta property="og:locale" content="en_US">

    <!-- Twitter -->
    <meta property="twitter:card" content="summary_large_image">
    <meta property="twitter:url" content="${escapeHtml(canonicalUrl)}">
    <meta property="twitter:title" content="${title}">
    <meta property="twitter:description" content="${safeDescription}">
    <meta property="twitter:image" content="${ogImage}">

    <!-- Canonical (Englisch-only: keine hreflang-Varianten) -->
    <link rel="canonical" href="${escapeHtml(canonicalUrl)}">

    <!-- BlogPosting structured data (scripts/lib/schema.js) -->
    <script type="application/ld+json">
    ${jsonLd}
    </script>

    <!-- BreadcrumbList structured data -->
    <script type="application/ld+json">
    ${breadcrumbJsonLd}
    </script>

    <!-- Preload critical resources -->
    ${preloadTags}

    <!-- Incident 23.12.2026: kritisches CSS VOR den Stylesheet-Links und
         auf #preload-screen gescopet; am Handoff entfernt (BlogGrid, #59). -->
    <style id="preload-critical">${CRITICAL_LOADER_CSS}</style>
    
    <!-- Stylesheets -->
    ${cssLinks}

    <!-- Favicons -->
    <link rel="icon" type="image/x-icon" href="/favicon.ico">
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
    <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">

    <!-- Manifest for PWA -->
    <link rel="manifest" href="/manifest.json">

    <!-- Preconnect to external domains -->
    <link rel="preconnect" href="https://its.keymoji.wtf" crossorigin>
    <link rel="dns-prefetch" href="https://its.keymoji.wtf">

</head>
<body>
    <div id="app">
        <!-- Visible article content for crawlers and no-JS (Paket B: einziger
             Pre-Screen). src/index.js entfernt #preload-content nach dem Mount,
             damit JS-Nutzer keine Doppelinhalte sehen. -->
        ${renderPreloadShell(`
            <nav aria-label="Breadcrumb" class="km-breadcrumb">
                <a href="${escapeHtml(nav.homeUrl)}">Home</a>
                <span aria-hidden="true"> › </span>
                <a href="${escapeHtml(nav.blogUrl)}">Blog</a>
                <span aria-hidden="true"> › </span>
                <span aria-current="page">${title}</span>
            </nav>
            <h1>${title}</h1>
${authorLine}
${body}${sourcesBlock}
            <p class="km-cta">
                <a href="${escapeHtml(nav.homeUrl)}">Generate a memorable emoji password</a>
            </p>
            <nav aria-label="Related articles" class="km-related">
                <h2>${relatedHeading}</h2>
                <ul class="km-plain">
${relatedItems}
                </ul>
            </nav>`)}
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

    // Einzige Quelle: content/posts/*.md. loadBuildablePosts wirft bei
    // doppelten Slugs oder Validierungsfehlern - der Build bricht absichtlich
    // ab, damit kaputter Content nicht ungeprüft deployed wird.
    const posts = loadBuildablePosts();
    console.log(`📄 [blog-static] ${posts.length} freigegebene Artikel aus content/posts/.`);

    // Bilder: WebP/AVIF + srcset nach build/images/ (scripts/lib/images.js).
    // Frontmatter- und Body-Pfade zeigen danach auf deploybare URLs.
    const imageMap = await images.processImages(CONTENT_DIR, buildDir);
    for (const post of posts) {
        post.content = images.rewriteBodyImageSrc(post.content, imageMap);
        const rel = post.image.src.replace(/^\/?images\//, '');
        const meta = imageMap.get(rel);
        if (meta) {
            post.image.src = meta.webp;
            if (!post.image.width) post.image.width = meta.width;
            if (!post.image.height) post.image.height = meta.height;
            // OG/Twitter-Variante (1200px JPEG) für die Meta-Tags; die Seite
            // selbst bleibt auf WebP/AVIF-srcset (scripts/lib/images.js).
            if (meta.og) {
                post.image.og = meta.og;
                post.image.ogWidth = meta.ogWidth;
                post.image.ogHeight = meta.ogHeight;
            }
        }
    }

    const buildAssets = findBuildAssets(buildDir);
    const manifest = [];
    let generated = 0;

    // Pillar-Links als Related-Fallback (unter 2 Treffern), ohne den eigenen
    // Artikel.
    const pillarLinks = posts.filter(p => p.type === 'pillar');

    for (const post of posts) {
        const canonicalUrl = `${BASE_URL}${postPath(post.slug)}`;
        const html = generateShellHtml({
            post,
            canonicalUrl,
            buildAssets,
            relatedPosts: selectRelatedPosts(post, posts),
            pillarLinks: pillarLinks.filter(p => p.slug !== post.slug)
        });

        const filePath = postFile(buildDir, post.slug);
        fs.mkdirSync(path.dirname(filePath), { recursive: true });
        fs.writeFileSync(filePath, html);
        generated++;
        console.log(`✅ [blog-static] Generated: ${path.relative(path.join(__dirname, '..'), filePath)}`);

        // Volldaten für die SPA-Runtime (src/utils/blogApi.ts fetchBlogPost).
        const postData = {
            slug: post.slug,
            title: post.title,
            description: post.description,
            excerpt: post.excerpt,
            tldr: post.tldr,
            datePublished: post.datePublished,
            dateModified: post.dateModified,
            category: post.category,
            cluster: post.cluster,
            type: post.type,
            tags: post.tags,
            keywords: post.keywords,
            sources: post.sources,
            image: post.image,
            author: resolveAuthorName(post.author),
            readingTime: estimateReadTime(post.content),
            headings: post.headings,
            content: post.content
        };
        fs.writeFileSync(
            path.join(buildDir, 'blog', post.slug, 'post.json'),
            JSON.stringify(postData)
        );

        // Manifest-Eintrag: Liste für Runtime und Sitemap (generate-sitemap.js
        // liest slug, language und updatedAt für <lastmod>).
        manifest.push({
            slug: post.slug,
            language: 'en',
            updatedAt: post.dateModified || post.datePublished,
            title: post.title,
            description: post.description,
            excerpt: post.excerpt,
            datePublished: post.datePublished,
            dateModified: post.dateModified,
            category: post.category,
            cluster: post.cluster,
            type: post.type,
            tags: post.tags,
            image: post.image,
            author: resolveAuthorName(post.author),
            readingTime: estimateReadTime(post.content)
        });
    }

    // Statische Artikel-Liste in den Blog-Index (/blog/) injizieren, damit die
    // Seite auch ohne JavaScript Inhalt enthält; dieselben Manifest-Einträge
    // gehen als Prerender-Daten an das BlogGrid (Hydration ohne Skeleton).
    injectBlogIndexLists(buildDir, posts, manifest);

    // Manifest für generate-sitemap.js (postbuild) und die Runtime.
    fs.writeFileSync(
        path.join(buildDir, 'blog-manifest.json'),
        JSON.stringify(manifest, null, 2)
    );

    console.log(
        `🎉 [blog-static] ${generated} Blog-Shells generiert (${posts.length} Artikel, ${manifest.length} Manifest-Einträge).`
    );
}

// Export für Tests (node:test); der Buildpfad läuft unverändert über
// require.main === module.
module.exports = { injectBlogIndexLists };

if (require.main === module) {
    generateBlogStatic().catch(error => {
        // Content-Fehler und Bild-Fehler sollen den Build stoppen, nicht überspielen.
        console.error(`❌ [blog-static] ${error.message}`);
        process.exit(1);
    });
}