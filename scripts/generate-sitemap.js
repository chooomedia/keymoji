// scripts/generate-sitemap.js
// Generiert eine vollständige XML-Sitemap für bessere SEO
const fs = require('fs');
const path = require('path');

// SEO-optimierte Routen-Konfiguration
const routes = [
    { path: '/', priority: '1.0', changefreq: 'daily' },
    { path: '/versions', priority: '0.8', changefreq: 'weekly' },
    { path: '/contact', priority: '0.7', changefreq: 'monthly' },
    { path: '/blog', priority: '0.9', changefreq: 'weekly' },
    { path: '/privacy', priority: '0.5', changefreq: 'monthly' },
    { path: '/legal', priority: '0.5', changefreq: 'monthly' }
];

// Indexierbare Sprachen. tlh (Klingonisch) und sjn (Sindarin) fehlen bewusst:
// keine gültigen ISO-639-1-Codes, Google ignoriert sie in hreflang-Gruppen.
// Ihre Shells tragen noindex (generate-static-routes.js).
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
    'ko'
];

// Pillar-Daten (Paket C): gleicher Reader wie generate-static-routes.js und
// generate-blog-static.js (scripts/lib/pillar-data.js).
const { loadBlogPillars } = require('./lib/pillar-data');
const { loadAuthor } = require('./lib/author-data');

// Quelldateien pro Route für ehrliche lastmod-Werte (max.mtime).
// Build-Zeitstempel als Fallback, wenn keine Quelle gefunden wird.
const routeSources = {
    '/': ['src/index.svelte'],
    '/versions': ['src/data/versions.js', 'src/routes/VersionHistory.svelte'],
    '/contact': ['src/routes/ContactForm.svelte'],
    '/blog': [
        'src/components/Features/BlogGrid.svelte',
        'src/components/Features/BlogPost.svelte',
        'src/utils/blogApi.ts'
    ],
    '/privacy': ['src/data/staticPages.json.js'],
    '/legal': ['src/data/staticPages.json.js']
};

function sourceMtime(relativePath) {
    try {
        return fs.statSync(path.join(__dirname, '..', relativePath)).mtime;
    } catch (error) {
        return null;
    }
}

// lastmod = jüngste Änderung an den Quelldateien der Route (inkl. Sprachdatei)
function lastmodFor(routePath, lang) {
    const sources = (routeSources[routePath] || []).concat([
        `src/data/languages/${lang}.js`
    ]);
    let newest = null;
    for (const source of sources) {
        const mtime = sourceMtime(source);
        if (mtime && (!newest || mtime > newest)) {
            newest = mtime;
        }
    }
    return (newest || new Date()).toISOString();
}

// Manifest der Blog-Artikel aus build/blog-manifest.json (geschrieben von
// scripts/generate-blog-static.js, Task P1.2). Fehlt die Datei (Blog-API war
// beim Build nicht erreichbar), werden keine Artikel-URLs ergänzt.
function readBlogManifest(buildDir) {
    const manifestPath = path.join(buildDir, 'blog-manifest.json');
    if (!fs.existsSync(manifestPath)) return [];
    try {
        const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
        if (!Array.isArray(manifest)) return [];
        // Nur Einträge mit gültiger Sprache und Slug übernehmen.
        return manifest.filter(
            entry =>
                entry &&
                typeof entry.slug === 'string' &&
                entry.slug &&
                supportedLanguages.includes(entry.language)
        );
    } catch (error) {
        console.warn('⚠️ [sitemap] blog-manifest.json unlesbar, überspringe Blog-Artikel:', error.message);
        return [];
    }
}

// updatedAt (ISO-Datetime oder Datum) als YYYY-MM-DD für <lastmod>.
function toLastmodDate(value) {
    if (!value) return '';
    const date = new Date(value);
    if (isNaN(date.getTime())) return '';
    return date.toISOString().slice(0, 10);
}

// Generiere XML-Sitemap
function generateSitemap(buildDir) {
    const baseUrl = 'https://keymoji.wtf';
    const currentDate = new Date().toISOString();

    let sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
`;

    // English is the unprefixed default. Every language uses a trailing slash.
    const routePath = route => (route.path === '/' ? '' : route.path);
    const localize = (path, lang) => (lang === 'en' ? path : `/${lang}${path}`);

    // Blog ist Englisch-only (Kuratierungs-Entscheidung 21.12.2026):
    // /blog/ existiert nur ohne Sprachpräfix, es gibt keine /<lang>/blog/-
    // Seiten. Deshalb nur die englische URL und keine hreflang-Alternates
    // für den Blog (die anderen Routen bleiben wie bisher).
    const blogIsEnglishOnly = route => route.path === '/blog';

    // Generiere URLs für jede Route und Sprache
    routes.forEach(route => {
        const langs = blogIsEnglishOnly(route) ? ['en'] : supportedLanguages;
        langs.forEach(lang => {
            const url = `${baseUrl}${localize(routePath(route), lang)}/`;

            // Ehrlicher lastmod-Wert aus den Quelldateien der Route
            const lastmod = lastmodFor(route.path, lang);

            sitemap += `  <url>
    <loc>${url}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>`;

            if (!blogIsEnglishOnly(route)) {
                // Füge hreflang-Links hinzu
                supportedLanguages.forEach(altLang => {
                    const altUrl = `${baseUrl}${localize(
                        routePath(route),
                        altLang
                    )}/`;

                    sitemap += `
    <xhtml:link rel="alternate" hreflang="${altLang}" href="${altUrl}" />`;
                });

                // Füge x-default hinzu
                const defaultUrl = `${baseUrl}${routePath(route)}/`;
                sitemap += `
    <xhtml:link rel="alternate" hreflang="x-default" href="${defaultUrl}" />`;
            }

            sitemap += `
  </url>
`;
        });
    });

    // Pillar-Seiten (Paket C): /blog/<cluster>/, Englisch-only, keine
    // hreflang-Alternates (Blog ist Englisch-only). lastmod aus der
    // Quelldatei der Pillar-Inhalte.
    // HOTFIX (21.12.2026): Pillar-Inhalte enthalten noch [SOURCE: ...]-
    // Platzhalter und sind noindex (generate-static-routes.js + ClusterPage).
    // Deshalb temporär aus der Sitemap genommen. Auf true setzen, sobald die
    // Quellen ersetzt und die Inhalte freigegeben sind.
    const INCLUDE_PILLARS_IN_SITEMAP = false;
    const blogPillars = loadBlogPillars();
    if (INCLUDE_PILLARS_IN_SITEMAP) {
        const pillarLastmod = (sourceMtime('src/data/blogPillars.ts') || new Date()).toISOString();
        Object.values(blogPillars).forEach(pillar => {
            const url = `${baseUrl}/blog/${pillar.slug}/`;
            sitemap += `  <url>
    <loc>${url}</loc>
    <lastmod>${pillarLastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
`;
        });
        console.log(`📝 [sitemap] ${Object.keys(blogPillars).length} Pillar-URLs ergänzt`);
    } else {
        console.log(`📝 [sitemap] ${Object.keys(blogPillars).length} Pillar-URLs übersprungen (noindex-Hotfix)`);
    }

    // Autorenseite (Paket D): /author/christopher-matt/, Englisch-only wie der
    // Blog. URL und lastmod aus der zentralen Autor-Quelle.
    const author = loadAuthor();
    const authorLastmod = (sourceMtime('src/data/author.ts') || new Date()).toISOString();
    sitemap += `  <url>
    <loc>${baseUrl}${author.url}</loc>
    <lastmod>${authorLastmod}</lastmod>
    <changefreq>yearly</changefreq>
    <priority>0.6</priority>
  </url>
`;
    console.log(`📝 [sitemap] Autoren-URL ergänzt: ${author.url}`);

    // Blog-Artikel aus dem Manifest (P1.2). Ein <url> pro Variante; bei
    // mehrsprachigen Slugs dieselben hreflang-Alternates + x-default wie in
    // den Shells (x-default = englische Variante, sonst erste Variante in
    // supportedLanguages-Reihenfolge).
    const blogEntries = readBlogManifest(buildDir);
    if (blogEntries.length > 0) {
        const bySlug = new Map();
        blogEntries.forEach(entry => {
            if (!bySlug.has(entry.slug)) bySlug.set(entry.slug, []);
            bySlug.get(entry.slug).push(entry);
        });

        bySlug.forEach((entries, slug) => {
            entries.forEach(entry => {
                const lang = entry.language;
                const url = `${baseUrl}${localize(`/blog/${slug}`, lang)}/`;
                const lastmod = toLastmodDate(entry.updatedAt);

                sitemap += `  <url>
    <loc>${url}</loc>`;
                if (lastmod) {
                    sitemap += `
    <lastmod>${lastmod}</lastmod>`;
                }
                sitemap += `
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>`;

                if (entries.length > 1) {
                    entries.forEach(altEntry => {
                        const altUrl = `${baseUrl}${localize(
                            `/blog/${slug}`,
                            altEntry.language
                        )}/`;
                        sitemap += `
    <xhtml:link rel="alternate" hreflang="${altEntry.language}" href="${altUrl}" />`;
                    });
                    const enEntry = entries.find(e => e.language === 'en');
                    const defaultEntry =
                        enEntry ||
                        [...entries].sort(
                            (a, b) =>
                                supportedLanguages.indexOf(a.language) -
                                supportedLanguages.indexOf(b.language)
                        )[0];
                    const defaultUrl = `${baseUrl}${localize(
                        `/blog/${slug}`,
                        defaultEntry.language
                    )}/`;
                    sitemap += `
    <xhtml:link rel="alternate" hreflang="x-default" href="${defaultUrl}" />`;
                }

                sitemap += `
  </url>
`;
            });
        });

        console.log(
            `📝 [sitemap] ${blogEntries.length} Blog-Artikel-URLs aus blog-manifest.json ergänzt`
        );
    }

    sitemap += `</urlset>`;

    return sitemap;
}

// Generiere robots.txt
function generateRobotsTxt() {
    return `User-agent: *
Allow: /

# Sitemap
Sitemap: https://keymoji.wtf/sitemap.xml

# Crawl-delay for respectful crawling
Crawl-delay: 1

# Block unnecessary files
Disallow: /api/
Disallow: /admin/
Disallow: /static/js/
Disallow: /static/css/

# Allow important files for SEO
Allow: /sitemap.xml
Allow: /sitemap-index.xml
Allow: /manifest.json
Allow: /service-worker.js
Allow: /favicon.ico
Allow: /images/
Allow: /fonts/

# Social Media Bot Optimization
User-agent: facebookexternalhit
Allow: /

User-agent: Twitterbot
Allow: /

User-agent: LinkedInBot
Allow: /

User-agent: WhatsApp
Allow: /

User-agent: TelegramBot
Allow: /

User-agent: Slackbot
Allow: /

User-agent: Discordbot
Allow: /

User-agent: Signal
Allow: /

User-agent: embedly
Allow: /

User-agent: quora
Allow: /

User-agent: outbrain
Allow: /

User-agent: pinterest
Allow: /

User-agent: vkShare
Allow: /

User-agent: W3C_Validator
Allow: /`;
}

// Hauptfunktion
function generateSitemapAndRobots() {
    const buildDir = path.join(__dirname, '../build');

    if (!fs.existsSync(buildDir)) {
        console.error('❌ Build directory not found. Run npm run build first.');
        return;
    }

    console.log('🚀 Generating sitemap.xml and robots.txt...');

    // Generiere sitemap.xml
    const sitemap = generateSitemap(buildDir);
    const sitemapPath = path.join(buildDir, 'sitemap.xml');
    fs.writeFileSync(sitemapPath, sitemap);
    console.log('✅ Generated: sitemap.xml');

    // Generiere robots.txt
    const robots = generateRobotsTxt();
    const robotsPath = path.join(buildDir, 'robots.txt');
    fs.writeFileSync(robotsPath, robots);
    console.log('✅ Generated: robots.txt');

    // Generiere sitemap-index.xml für bessere Organisation
    const sitemapIndex = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>https://keymoji.wtf/sitemap.xml</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
  </sitemap>
</sitemapindex>`;

    const sitemapIndexPath = path.join(buildDir, 'sitemap-index.xml');
    fs.writeFileSync(sitemapIndexPath, sitemapIndex);
    console.log('✅ Generated: sitemap-index.xml');

    console.log('🎉 Sitemap and robots.txt generation completed!');
    // Echtheit statt Formel: /blog ist Englisch-only (1 statt 13 Sprachen),
    // Artikel-URLs kommen zusätzlich aus dem Manifest.
    const urlCount = (sitemap.match(/<url>/g) || []).length;
    console.log(`📊 Generated ${urlCount} URLs in sitemap.xml`);
}

// Script ausführen
generateSitemapAndRobots();
