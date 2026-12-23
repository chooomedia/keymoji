// scripts/generate-static-routes.js
// Generiert statische HTML-Dateien für bessere SEO
const fs = require('fs');
const path = require('path');

// SEO-optimierte Routen-Konfiguration
const routes = [
    { path: '/', type: 'home' },
    { path: '/versions', type: 'versions' },
    { path: '/contact', type: 'contact' },
    { path: '/account', type: 'account' },
    { path: '/blog', type: 'blog' },
    { path: '/privacy', type: 'privacy' },
    { path: '/legal', type: 'legal' }
];

// Unterstützte Sprachen. Für alle werden Shells erzeugt (tlh/sjn bleiben als
// App-Sprachen funktional), aber nur indexedLanguages nehmen an hreflang und
// Sitemap teil.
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

// Indexierbare Sprachen: tlh (Klingonisch) und sjn (Sindarin) sind keine
// gültigen ISO-639-1-Codes, Google ignoriert sie in hreflang-Gruppen.
// Deren Shells bekommen noindex, follow.
const indexedLanguages = supportedLanguages.filter(
    lang => lang !== 'tlh' && lang !== 'sjn'
);

// Lokalisierte SEO-Metadaten. Single Source of Truth ist
// src/data/seoMeta.json (15 Sprachen x 8 Seitentypen); dieselbe Datei lesen
// src/utils/seo.ts zur Laufzeit und scripts/generate-sitemap.js.
// Vorher stand hier eine englisch-only-Map: /de/, /fr/ etc. erhielten
// englische Titel und Descriptions in den statischen Shells.
const seoMeta = require('../src/data/seoMeta.json');
const routeImage = '/images/keymoji-social-media-banner-10-2024-min.png';

function getRouteMeta(routeType, lang) {
    const page = seoMeta.pages[routeType] || seoMeta.pages.home;
    const entry = page[lang] || page.en;
    return {
        title: entry.title,
        description: entry.description,
        keywords: entry.keywords,
        image: routeImage
    };
}

// Volle privacy/legal-Texte: gleiche Datei wie die Runtime
// (src/routes/StaticPage.svelte, src/routes/LegalPage.svelte). Die Datei ist
// ein ES-Modul; für das Node-Skript wird der Export-Wrapper entfernt.
const staticPagesSrc = fs.readFileSync(
    path.join(__dirname, '..', 'src', 'data', 'staticPages.json.js'),
    'utf8'
);
// Extrahiert ein Objekt-Literal per Klammer-Matching: scripts/lib/ts-literal.js.
const { extractObjectLiteral } = require('./lib/ts-literal');
const { loadAuthor } = require('./lib/author-data');
const schema = require('./lib/schema');
// Paket B (22.12.2026): eine Quelle für den einzigen Pre-Screen aller Routen.
const { CRITICAL_CSS, renderPreloadScreen } = require('./lib/preload-screen');
const { themeBootScriptTag } = require('./lib/theme-boot');
const staticPages = eval('(' + extractObjectLiteral(staticPagesSrc, 'export const staticPagesData = ', 'staticPagesData') + ')');

// Pillar- und Artikel-Shells kommen seit P1 aus content/posts/*.md und werden
// von scripts/generate-blog-static.js geschrieben; dieses Skript erzeugt nur
// noch die Nicht-Blog-Routen, die Autorenseite, 404/410 und die Startseite.

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

// Sichtbare lokalisierte Inhalte für Crawler und No-JS-Besucher (P1.1).
// Paket B: rein semantisches Content-HTML ohne Wrapper und Inline-Styles -
// Container (#preload-screen/#preload-content) und Styles kommen aus
// scripts/lib/preload-screen.js. Svelte 3 hängt an #app statt es zu ersetzen,
// src/index.js entfernt den Content nach dem Mount (Blog-Index: BlogGrid),
// damit JS-Nutzer keine Doppelinhalte sehen. FAQPage-JSON-LD bleibt im <head>.
function buildStaticSeoSection(routeType, lang) {
    if (routeType === 'home') {
        const content = seoMeta.content && seoMeta.content[lang];
        if (!content) return '';
        const faqItems = (content.faq || [])
            .map(
                item =>
                    `<dt>${escapeHtml(item.question)}</dt>\n                <dd>${escapeHtml(
                        item.answer
                    )}</dd>`
            )
            .join('\n                ');
        return `<p>${escapeHtml(content.homeIntro)}</p>
            <h2>FAQ</h2>
            <dl>
                ${faqItems}
            </dl>`;
    }
    if (routeType === 'privacy' || routeType === 'legal') {
        const page = staticPages[routeType];
        if (!page) return '';
        const pageData = page[lang] || page.en;
        if (!pageData) return '';
        const heading = (
            (seoMeta.pages[routeType] && seoMeta.pages[routeType][lang]) ||
            (seoMeta.pages[routeType] && seoMeta.pages[routeType].en) ||
            {}
        ).title;
        const sections = (pageData.sections || [])
            .map(section => {
                const paragraphs = (section.content || [])
                    .filter(item => item.type === 'text')
                    .map(item => `<p>${escapeHtml(item.value)}</p>`)
                    .join('');
                return `<h2>${escapeHtml(section.title)}</h2>${paragraphs}`;
            })
            .join('');
        return `<h1>🔒 ${escapeHtml(heading)}</h1>
            ${
                pageData.lastUpdated
                    ? `<p class="km-muted">${escapeHtml(pageData.lastUpdated)}</p>`
                    : ''
            }
            ${sections}`;
    }
    return '';
}

// Lokalisiertes FAQPage-JSON-LD für die Startseite (eine Instanz pro Sprache).
// Hinweis (Paket D, Stand 12/2026): Google hat FAQ-Rich-Results für alle Sites
// am 07.05.2026 abgeschaltet. Das Markup bleibt, weil es echte Q&A-Inhalte
// sind und AI-Suche/Assistenten daraus zitieren können (GEO); ein SERP-Vorteil
// wird damit NICHT versprochen. Nur für echte Q&A-Abschnitte verwenden, keine
// dekorativen FAQ-Blöcke.
function buildFaqJsonLd(lang) {
    const content = seoMeta.content && seoMeta.content[lang];
    if (!content || !content.faq || content.faq.length === 0) return '';
    return `
    <!-- Localized FAQPage structured data (scripts/lib/schema.js) -->
    ${schema.ldJsonScript(schema.faqPage(content.faq, lang))}`;
}

// Generiere HTML für eine Route
function generateRouteHTML(route, lang = 'en', buildAssets = { css: [], js: [] }) {
    const baseUrl = 'https://keymoji.wtf';
    const routePath = route.path === '/' ? '' : route.path;
    // English is the unprefixed default. Every language uses a trailing slash.
    const canonicalPath = lang === 'en' ? routePath : `/${lang}${routePath}`;
    const canonicalUrl = `${baseUrl}${canonicalPath}/`;
    const data = getRouteMeta(route.type, lang);
    const seoSection = buildStaticSeoSection(route.type, lang);
    const faqJsonLd = route.type === 'home' ? buildFaqJsonLd(lang) : '';
    // Account pages are usable without search results; keep them out of the index.
    // tlh/sjn shells stay functional as app routes but are not indexable
    // (invalid ISO 639-1 codes for hreflang).
    const robotsContent =
        route.type === 'account' || !indexedLanguages.includes(lang)
            ? 'noindex, follow'
            : 'index, follow';
    
    // Verwende tatsächliche Asset-Pfade oder Fallbacks
    const cssFiles = buildAssets.css.length > 0 ? buildAssets.css : ['/static/css/styles.css'];
    const jsFiles = buildAssets.js.length > 0 ? buildAssets.js : ['/static/js/app.js'];
    
    // Generiere Link-Tags für CSS
    const cssLinks = cssFiles.map(css => 
        `<link rel="stylesheet" href="${css}">`
    ).join('\n    ');
    
    // Generiere Preload-Tags für kritische Assets
    const preloadTags = [
        ...cssFiles.map(css => `<link rel="preload" href="${css}" as="style">`),
        ...jsFiles.slice(0, 2).map(js => `<link rel="preload" href="${js}" as="script">`)
    ].join('\n    ');

    // Generate fallback content for specific routes
    function generateFallbackContent(routeType, lang) {
        if (routeType === 'versions') {
            const versionTitles = {
                en: 'Version History',
                de: 'Versionshistorie',
                'de-CH': 'Versionshistorie',
                es: 'Historial de Versiones',
                fr: 'Historique des Versions',
                it: 'Cronologia delle Versioni',
                nl: 'Versiegeschiedenis',
                pl: 'Historia Wersji',
                ru: 'История Версий',
                tr: 'Sürüm Geçmişi',
                af: 'Weergawe Geskiedenis',
                ja: 'バージョン履歴',
                ko: '버전 기록',
                tlh: 'Version History',
                sjn: 'Version History'
            };
            
            const title = versionTitles[lang] || versionTitles.en;
            const description = lang === 'de' || lang === 'de-CH' 
                ? 'Entwicklungshistorie und Changelog von Keymoji. Sehen Sie neue Features, Verbesserungen und Bugfixes in jeder Version.'
                : 'Track the development and updates of Keymoji. See new features, improvements, and bug fixes in each version.';
            
            // Paket B: Content-HTML für #preload-content (semantisch, Styles
            // aus scripts/lib/preload-screen.js). Ohne JS sichtbar, kein
            // Noscript-Overlay mehr nötig.
            return `<h1>🔑 ${title}</h1>
            <p>${description}</p>
            <h2>v0.7.7 - November 16, 2025</h2>
            <p><strong>Current Version</strong></p>
            <ul>
                <li>Code cleanup and quality improvements</li>
                <li>UI/UX optimizations</li>
                <li>Routing and static HTML generation improvements</li>
                <li>Translation updates for all 15 languages</li>
            </ul>`;
        }
        
        // Contact page fallback
        if (routeType === 'contact') {
            const isGerman = lang === 'de' || lang === 'de-CH';
            const title = isGerman ? 'Kontakt' : 'Contact Us';
            const description = isGerman
                ? 'Haben Sie Fragen oder Feedback zu Keymoji? Kontaktieren Sie uns für Support, Vorschläge oder Zusammenarbeit.'
                : 'Have questions or feedback about Keymoji? Contact us for support, suggestions, or collaboration.';
            
            return `<h1>📧 ${title}</h1>
            <p>${description}</p>
            <p><strong>📧 Email:</strong> <a href="mailto:hello@keymoji.wtf">hello@keymoji.wtf</a></p>
            <p>${isGerman ? 'Wir antworten normalerweise innerhalb von 24 Stunden.' : 'We typically respond within 24 hours.'}</p>`;
        }
        
        // Privacy page fallback
        if (routeType === 'privacy') {
            const isGerman = lang === 'de' || lang === 'de-CH';
            const privacyTitles = {
                en: 'Privacy Policy',
                de: 'Datenschutzerklärung',
                'de-CH': 'Datenschutzerklärung',
                es: 'Política de Privacidad',
                fr: 'Politique de Confidentialité',
                it: 'Informativa sulla Privacy',
                nl: 'Privacybeleid',
                pl: 'Polityka Prywatności',
                ru: 'Политика Конфиденциальности',
                tr: 'Gizlilik Politikası',
                af: 'Privaatheidbeleid',
                ja: 'プライバシーポリシー',
                ko: '개인정보 보호정책',
                tlh: 'Privacy Policy',
                sjn: 'Privacy Policy'
            };
            const title = privacyTitles[lang] || privacyTitles.en;
            const description = isGerman
                ? 'Informationen zum Datenschutz und zur Verarbeitung personenbezogener Daten'
                : 'Information about data protection and processing of personal data';
            
            // Fallback nur wenn staticPages keine Daten liefert (buildStaticSeoSection
            // deckt privacy/legal sonst vollständig ab).
            return `<h1>🔒 ${title}</h1>
            <p>${description}</p>`;
        }
        
        // Legal page fallback
        if (routeType === 'legal') {
            const isGerman = lang === 'de' || lang === 'de-CH';
            const legalTitles = {
                en: 'Legal Notice',
                de: 'Impressum',
                'de-CH': 'Impressum',
                es: 'Aviso Legal',
                fr: 'Mentions Légales',
                it: 'Note Legali',
                nl: 'Juridische Mededeling',
                pl: 'Informacje Prawne',
                ru: 'Юридическая Информация',
                tr: 'Yasal Uyarı',
                af: 'Wettige Kennisgewing',
                ja: '法的通知',
                ko: '법적 고지',
                tlh: 'Legal Notice',
                sjn: 'Legal Notice'
            };
            const title = legalTitles[lang] || legalTitles.en;
            const description = isGerman
                ? 'Rechtliche Informationen gemäß § 5 TMG / § 25 MedienG'
                : 'Legal information according to § 5 TMG / § 25 MedienG';
            
            return `<h1>⚖️ ${title}</h1>
            <p>${description}</p>`;
        }
        
        // Account page fallback
        if (routeType === 'account') {
            const isGerman = lang === 'de' || lang === 'de-CH';
            const title = isGerman ? 'Konto-Verwaltung' : 'Account Management';
            const description = isGerman
                ? 'Verwalten Sie Ihr Keymoji-Konto, sehen Sie Ihre Passwort-Historie und greifen Sie auf Premium-Features zu.'
                : 'Manage your Keymoji account, view your password history, and access premium features.';
            
            return `<h1>👤 ${title}</h1>
            <p>${description}</p>
            <p>${isGerman
                ? 'Melden Sie sich an oder erstellen Sie ein Konto, um Ihre Einstellungen zu verwalten und auf erweiterte Features zuzugreifen.'
                : 'Sign in or create an account to manage your settings and access advanced features.'}</p>`;
        }
        
        // Blog-Index: kein Fallback hier. Der Content-Slot des Pre-Screens
        // bleibt leer, scripts/generate-blog-static.js befüllt ihn mit der
        // Artikel-Liste (injectBlogIndexLists); eine davor stehende Shell
        // würde die Injection überspringen lassen.

        // Default (home und weitere Routen): buildStaticSeoSection liefert den
        // Content; sonst bleibt nur die Loader-Zone im Pre-Screen sichtbar.
        return '';
    }

    return `<!DOCTYPE html>
<html lang="${lang}">
<head>
    ${themeBootScriptTag()}
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=yes">
    
    <!-- Primary Meta Tags -->
    <title>${data.title}</title>
    <meta name="title" content="${data.title}">
    <meta name="description" content="${data.description}">
    <meta name="keywords" content="${data.keywords}">
    <meta name="author" content="Christopher Matt">
    <meta name="robots" content="${robotsContent}">
    
    <!-- Open Graph / Facebook -->
    <meta property="og:type" content="website">
    <meta property="og:url" content="${canonicalUrl}">
    <meta property="og:title" content="${data.title}">
    <meta property="og:description" content="${data.description}">
    <meta property="og:image" content="${baseUrl}${data.image}">
    <meta property="og:image:width" content="1640">
    <meta property="og:image:height" content="924">
    <meta property="og:image:alt" content="Keymoji - Create secure emoji passwords">
    <meta property="og:site_name" content="Keymoji">
    <meta property="og:locale" content="${getLocale(lang)}">
    
    <!-- Twitter -->
    <meta property="twitter:card" content="summary_large_image">
    <meta property="twitter:url" content="${canonicalUrl}">
    <meta property="twitter:title" content="${data.title}">
    <meta property="twitter:description" content="${data.description}">
    <meta property="twitter:image" content="${baseUrl}${data.image}">
    
    <!-- Canonical -->
    <link rel="canonical" href="${canonicalUrl}">
    
    <!-- Language Alternates (hreflang) - Required for SEO -->
    <!-- data-static="true" prevents updateMetaTags() from removing/duplicating these -->
    ${indexedLanguages
        .map(l => {
            const altPath = l === 'en' ? routePath : `/${l}${routePath}`;
            const altUrl = `${baseUrl}${altPath}/`;
            return `<link rel="alternate" hreflang="${l}" href="${altUrl}" data-static="true">`;
        })
        .join('\n    ')}
    <link rel="alternate" hreflang="x-default" href="${baseUrl}${routePath}/" data-static="true">
    
    <!-- Structured Data (scripts/lib/schema.js) -->
    ${route.type === 'blog'
        ? schema.ldJsonScript(
              schema.collectionPage({
                  title: data.title,
                  description: data.description,
                  canonicalUrl,
                  lang
              })
          )
        : schema.ldJsonScript(
              schema.webApplication({
                  canonicalUrl,
                  description: data.description,
                  image: data.image,
                  inLanguage: lang
              })
          )}
    ${faqJsonLd}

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
    
    <!-- Preconnect to external domains -->
    <link rel="preconnect" href="https://its.keymoji.wtf" crossorigin>
    <link rel="dns-prefetch" href="https://its.keymoji.wtf">
        <!-- Paket B: kritisches CSS für den einzigen Pre-Screen (Inline, kein
             FOUC; style-src 'unsafe-inline' besteht in der CSP bereits). -->
        <style>${CRITICAL_CSS}</style>
</head>
<body>
    <div id="app">
        ${renderPreloadScreen(
            // Blog-Index: der Content-Slot bleibt leer, scripts/generate-blog-static.js
            // befüllt ihn mit der Artikel-Liste (injectBlogIndexLists).
            route.type === 'blog'
                ? ''
                : seoSection || generateFallbackContent(route.type, lang)
        )}
    </div>
    
    <!-- JavaScript bundles -->
    ${jsFiles.map(js => `<script src="${js}"></script>`).join('\n    ')}
</body>
</html>`;
}

// Get locale string from language code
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
        ko: 'ko_KR',
        tlh: 'tlh',
        sjn: 'sjn'
    };
    return localeMap[lang] || 'en_US';
}

// Read the asset URLs from the HTML that Webpack generated.
// Scanning the asset directories would also pick up lazy chunks, which the
// static pages must not load eagerly.
function findBuildAssets(buildDir) {
    const assets = {
        css: [],
        js: []
    };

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
        console.warn('⚠️ Could not read build/index.html for assets:', error.message);
    }

    return assets;
}

// ---------------------------------------------------------------------------
// Autorenseite (Paket D): statische Shell für /author/christopher-matt/,
// Englisch-only wie der Blog. Inhalte aus src/data/author.ts (zentrale
// Quelle); die Laufzeit-Gegenstelle ist src/components/Features/AuthorPage.svelte.
// Person-JSON-LD gibt Crawlern die Autorität hinter den Blog-Beiträgen.
// ---------------------------------------------------------------------------
function generateAuthorShell(buildAssets) {
    const author = loadAuthor();
    const baseUrl = 'https://keymoji.wtf';
    const canonicalUrl = `${baseUrl}${author.url}`;
    const imageUrl = `${baseUrl}${author.image}`;
    const title = escapeHtml(`${author.name} - ${author.jobTitle}`);
    const description = escapeHtml(author.bio[0]);

    // Person + BreadcrumbList als @graph (scripts/lib/schema.js, einzige
    // Schema-Quelle seit P1).
    const jsonLd = schema.stringifyJsonLd({
        '@context': 'https://schema.org',
        '@graph': [
            schema.personPage(canonicalUrl),
            schema.breadcrumbList([
                { name: 'Home', url: `${baseUrl}/` },
                { name: author.name, url: canonicalUrl }
            ])
        ]
    });

    const cssFiles = buildAssets.css.length > 0 ? buildAssets.css : ['/static/css/styles.css'];
    const jsFiles = buildAssets.js.length > 0 ? buildAssets.js : ['/static/js/app.js'];
    const cssLinks = cssFiles
        .map(css => `<link rel="stylesheet" href="${escapeHtml(css)}">`)
        .join('\n    ');
    const preloadTags = [
        ...cssFiles.map(css => `<link rel="preload" href="${escapeHtml(css)}" as="style">`),
        ...jsFiles.slice(0, 2).map(js => `<link rel="preload" href="${escapeHtml(js)}" as="script">`)
    ].join('\n    ');

    const bioHtml = author.bio
        .map(p => `<p>${escapeHtml(p)}</p>`)
        .join('\n            ');

    return `<!DOCTYPE html>
<html lang="en">
<head>
    ${themeBootScriptTag()}
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=yes">

    <!-- Primary Meta Tags -->
    <title>${title}</title>
    <meta name="description" content="${description}">
    <meta name="author" content="${escapeHtml(author.name)}">
    <meta name="robots" content="index, follow">

    <!-- Open Graph / Facebook -->
    <meta property="og:type" content="profile">
    <meta property="og:url" content="${escapeHtml(canonicalUrl)}">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <meta property="og:image" content="${escapeHtml(imageUrl)}">
    <meta property="og:site_name" content="Keymoji">
    <meta property="og:locale" content="en_US">

    <!-- Twitter -->
    <meta property="twitter:card" content="summary">
    <meta property="twitter:url" content="${escapeHtml(canonicalUrl)}">
    <meta property="twitter:title" content="${title}">
    <meta property="twitter:description" content="${description}">
    <meta property="twitter:image" content="${escapeHtml(imageUrl)}">

    <!-- Canonical (Englisch-only: keine hreflang-Varianten) -->
    <link rel="canonical" href="${escapeHtml(canonicalUrl)}">

    <!-- Person + BreadcrumbList structured data (Paket D) -->
    <script type="application/ld+json">
    ${jsonLd}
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

    <!-- Preconnect to external domains -->
    <link rel="preconnect" href="https://its.keymoji.wtf" crossorigin>
    <link rel="dns-prefetch" href="https://its.keymoji.wtf">

    <!-- Paket B: kritisches CSS für den einzigen Pre-Screen (Inline, kein FOUC). -->
    <style>${CRITICAL_CSS}</style>
</head>
<body>
    <div id="app">
        <!-- Visible author content for crawlers and no-JS; src/index.js entfernt
             #preload-content nach dem Mount, JS-Nutzer sehen die App-Seite. -->
        ${renderPreloadScreen(`
            <nav aria-label="Breadcrumb" class="km-breadcrumb">
                <a href="/">Home</a>
                <span aria-hidden="true"> › </span>
                <span aria-current="page">${escapeHtml(author.name)}</span>
            </nav>
            <h1>${escapeHtml(author.name)}</h1>
            <p class="km-muted">${escapeHtml(author.jobTitle)}</p>
            <img
                class="km-avatar"
                src="${escapeHtml(author.image)}"
                alt="${escapeHtml(author.imageAlt)}"
                width="500"
                height="500"
            />
            ${bioHtml}
            <p>
                <a href="/legal/">Legal Notice (Impressum)</a>
                ·
                <a href="/blog/">Read the blog</a>
                ·
                <a href="${escapeHtml(author.linkedin)}" rel="noopener noreferrer">LinkedIn profile</a>
            </p>
            <p class="km-cta">
                Try what I built:
                <a href="/">Generate a memorable emoji password</a>
            </p>`)}
    </div>

    <!-- JavaScript bundles (interaktive Seite für JS-Nutzer) -->
    ${jsFiles.map(js => `<script src="${escapeHtml(js)}"></script>`).join('\n    ')}
</body>
</html>`;
}

// Statische 404-Seite (zweisprachig en/de). Wird von der .htaccess über
// ErrorDocument 404 /404.html ausgeliefert. Kein Canonical, noindex:
// 404-Antworten sind per Definition nicht indexierbar.
function generate404Page(buildDir) {
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
    ${themeBootScriptTag()}
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Page Not Found - Keymoji</title>
    <meta name="robots" content="noindex, follow">
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f5f5f5; color: #253852; display: flex; justify-content: center; align-items: center; min-height: 100vh; margin: 0; }
        .box { max-width: 640px; padding: 2rem; text-align: center; }
        h1 { font-size: 2rem; margin-bottom: 1rem; }
        p { color: #555; line-height: 1.6; }
        a { color: #253852; font-weight: 600; }
        .lang-switch { margin-top: 2rem; font-size: 0.9rem; color: #777; }
    </style>
</head>
<body>
    <div class="box">
        <h1>🔑 404 - Page Not Found</h1>
        <p>This page does not exist or has been moved. Head back to the emoji password generator.</p>
        <p><a href="/">Keymoji - Emoji Password Generator</a></p>
        <div class="lang-switch">
            <p><strong>Deutsch:</strong> Diese Seite existiert nicht oder wurde verschoben.</p>
            <p><a href="/de/">Zurück zu Keymoji - Emoji-Passwort-Generator</a></p>
        </div>
    </div>
</body>
</html>`;

    fs.writeFileSync(path.join(buildDir, '404.html'), html);
    console.log('✅ Generated: 404.html');
}

// Statische 410-Seite (Gone). Wird von der .htaccess über ErrorDocument 410
// /410.html ausgeliefert (Einbinden der Rewrite-Regeln: deploy/htaccess-410.conf,
// Paket P6). noindex: 410-Antworten sind endgültig entfernt und nicht
// indexierbar.
function generateGonePage(buildDir) {
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
    ${themeBootScriptTag()}
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Page Removed - Keymoji</title>
    <meta name="robots" content="noindex, follow">
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f5f5f5; color: #253852; display: flex; justify-content: center; align-items: center; min-height: 100vh; margin: 0; }
        .box { max-width: 640px; padding: 2rem; text-align: center; }
        h1 { font-size: 2rem; margin-bottom: 1rem; }
        p { color: #555; line-height: 1.6; }
        a { color: #253852; font-weight: 600; }
    </style>
</head>
<body>
    <div class="box">
        <h1>🔑 410 - Page Removed</h1>
        <p>This page has been permanently removed. Head back to the emoji password generator or browse the remaining articles.</p>
        <p><a href="/">Keymoji - Emoji Password Generator</a> · <a href="/blog/">Blog</a></p>
    </div>
</body>
</html>`;

    fs.writeFileSync(path.join(buildDir, '410.html'), html);
    console.log('✅ Generated: 410.html');
}

// Minimal-CSV-Parser (quoted fields, escaped double quotes). Nur für
// docs/blog-curation.csv nötig (Titel/Felder können Kommas enthalten).
function parseCsvRows(text) {
    const rows = [];
    let row = [];
    let field = '';
    let inQuotes = false;
    for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (inQuotes) {
            if (c === '"') {
                if (text[i + 1] === '"') {
                    field += '"';
                    i++;
                } else {
                    inQuotes = false;
                }
            } else {
                field += c;
            }
        } else if (c === '"') {
            inQuotes = true;
        } else if (c === ',') {
            row.push(field);
            field = '';
        } else if (c === '\n' || c === '\r') {
            if (c === '\r' && text[i + 1] === '\n') i++;
            row.push(field);
            field = '';
            if (row.some((v) => v !== '')) rows.push(row);
            row = [];
        } else {
            field += c;
        }
    }
    if (field !== '' || row.length) {
        row.push(field);
        if (row.some((v) => v !== '')) rows.push(row);
    }
    return rows;
}

// Entfernte Import-Slugs aus docs/blog-curation.csv (type=import,
// status=entfernen). Diese URLs bekommen 410 Gone statt 404: sie wurden
// nachweislich entfernt (Kuratierung 21.12.2026), existieren aber nicht wieder.
function readGoneSlugs() {
    const csvPath = path.join(__dirname, '..', 'docs', 'blog-curation.csv');
    if (!fs.existsSync(csvPath)) {
        console.warn('⚠️ [routes] docs/blog-curation.csv fehlt — keine 410-Slugs.');
        return [];
    }
    const rows = parseCsvRows(fs.readFileSync(csvPath, 'utf8'));
    const header = rows.shift() || [];
    const idx = (name) => header.indexOf(name);
    const slugIdx = idx('slug');
    const typeIdx = idx('type');
    const statusIdx = idx('status');
    if ([slugIdx, typeIdx, statusIdx].some((i) => i === -1)) {
        console.warn('⚠️ [routes] blog-curation.csv Spalten unklar — keine 410-Slugs.');
        return [];
    }
    const slugs = [];
    for (const row of rows) {
        if (row[typeIdx] === 'import' && row[statusIdx] === 'entfernen') {
            const slug = (row[slugIdx] || '').trim();
            if (slug && !slugs.includes(slug)) slugs.push(slug);
        }
    }
    return slugs;
}

// Rewrite-Regeln für die 410-Slugs. Erzeugte Datei (nicht von Hand pflegen);
// Einbinden in deploy/htaccess.conf erfolgt in Paket P6.
function generate410Rules(buildDir, slugs) {
    const lines = [
        '# Generated by scripts/generate-static-routes.js from docs/blog-curation.csv',
        '# (type=import, status=entfernen). Nicht von Hand editieren.',
        '# Einbinden in deploy/htaccess.conf vor den 404-Rewrites (Paket P6).',
        '<IfModule mod_rewrite.c>',
        'RewriteEngine On'
    ];
    for (const slug of slugs) {
        lines.push(`RewriteRule ^blog/${slug}/$ - [R=410,L]`);
    }
    lines.push('</IfModule>', 'ErrorDocument 410 /410.html', '');
    fs.writeFileSync(
        path.join(__dirname, '..', 'deploy', 'htaccess-410.conf'),
        lines.join('\n')
    );
    console.log(`✅ Generated: deploy/htaccess-410.conf (${slugs.length} Slugs).`);
}

// Startseite: build/index.html (Webpack-Template public/index.html) bekommt
// das @graph aus scripts/lib/schema.js an der Stelle des Markers
// <!-- SCHEMA:HOME --> (ersetzt den früheren statischen JSON-LD-Block).
function injectHomeSchema(buildDir) {
    const indexPath = path.join(buildDir, 'index.html');
    if (!fs.existsSync(indexPath)) {
        console.warn('⚠️ [routes] build/index.html fehlt — Home-Schema übersprungen.');
        return;
    }
    const html = fs.readFileSync(indexPath, 'utf8');
    // Marker: leeres JSON-LD-Script-Tag aus public/index.html (überlebt das
    // html-minify, HTML-Kommentare nicht).
    const markerRe = /<script[^>]*id="keymoji-home-schema"[^>]*>[\s\S]*?<\/script>/;
    if (!markerRe.test(html)) {
        console.warn(
            '⚠️ [routes] Marker keymoji-home-schema fehlt in build/index.html — Home-Schema übersprungen.'
        );
        return;
    }
    const faq = (seoMeta.content && seoMeta.content.en && seoMeta.content.en.faq) || [];
    const script = schema.ldJsonScript(schema.homepageGraph(faq, 'en'));
    fs.writeFileSync(indexPath, html.replace(markerRe, script));
    console.log('✅ Generated: home schema in index.html');
}

// Hauptfunktion
// Die Startseite (/) erzeugt webpack aus public/index.html; der Template-Body
// ist seit Paket B ein leeres #app. Hier kommt der Pre-Screen zur Build-Zeit
// hinein: kritisches CSS vor </head> und der Fakten-/FAQ-Container aus
// buildStaticSeoSection('home', 'en') - dieselbe Textquelle wie die
// lokalisierten Shells, kein zweiter Fakten-Text im Template.
function injectPreloadScreenIntoHome(buildDir) {
    const indexPath = path.join(buildDir, 'index.html');
    if (!fs.existsSync(indexPath)) {
        console.warn('⚠️ [home-preload] build/index.html nicht gefunden — übersprungen.');
        return;
    }
    let html = fs.readFileSync(indexPath, 'utf8');
    if (html.includes('id="preload-screen"')) {
        console.log('ℹ️ [home-preload] Pre-Screen bereits vorhanden — übersprungen.');
        return;
    }
    if (!html.includes('</head>')) {
        console.warn('⚠️ [home-preload] build/index.html ohne </head> — übersprungen.');
        return;
    }
    const facts = buildStaticSeoSection('home', 'en');
    // Step 1b: Theme-Boot-Script ganz oben in den <head> (webpack-Template
    // public/index.html selbst bleibt frei; injiziert wird das Build-Ergebnis).
    html = html.replace('<head>', '<head>\n    ' + themeBootScriptTag());
    html = html.replace('</head>', `    <style>${CRITICAL_CSS}</style>\n</head>`);
    // Altbaustufe (Template mit Fakten-Block) oder neue Stufe (leeres #app).
    const legacySection = /<section id="static-seo-content"[\s\S]*?<\/section>/;
    if (legacySection.test(html)) {
        html = html.replace(legacySection, renderPreloadScreen(facts));
    } else {
        const emptyApp = /<div id="app">\s*<\/div>/;
        if (!emptyApp.test(html)) {
            console.warn('⚠️ [home-preload] Weder Fakten-Block noch leeres #app gefunden — übersprungen.');
            return;
        }
        html = html.replace(emptyApp, `<div id="app">\n        ${renderPreloadScreen(facts)}\n    </div>`);
    }
    fs.writeFileSync(indexPath, html);
    console.log('✅ Generated: /index.html (Pre-Screen + kritisches CSS injiziert)');
}

function generateStaticRoutes() {
    const buildDir = path.join(__dirname, '../build');

    if (!fs.existsSync(buildDir)) {
        console.error('❌ Build directory not found. Run npm run build first.');
        return;
    }

    console.log('🚀 Generating static routes for SEO...');
    
    // Finde die tatsächlichen Asset-Dateien
    const buildAssets = findBuildAssets(buildDir);
    console.log('📦 Found build assets:', {
        css: buildAssets.css.length,
        js: buildAssets.js.length
    });

    // Generiere HTML für jede Route und Sprache
    routes.forEach(route => {
        // Generiere auch Route ohne Sprachpräfix (für /account, /contact, etc.)
        if (route.path !== '/') {
            const routePath = route.path;
            const dir = path.join(buildDir, routePath);

            // Erstelle Verzeichnis falls nicht vorhanden
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
            }

            // Generiere HTML für Route ohne Sprachpräfix (default: en)
            const html = generateRouteHTML(route, 'en', buildAssets);
            const filePath = path.join(dir, 'index.html');

            fs.writeFileSync(filePath, html);
            console.log(`✅ Generated: ${route.path}/index.html`);
        }

        // Blog ist Englisch-only (Kuratierungs-Entscheidung 21.12.2026):
        // Es gibt keine /<lang>/blog/-Seiten mehr. Der Blog-Index existiert
        // nur als /blog/ (ohne Sprachpräfix); Sprachbesucher werden über den
        // SPA-Route-Support und den Link auf den englischen Blog geführt.
        if (route.path === '/blog') {
            console.log('ℹ️ [/blog] Englisch-only: keine Sprach-Varianten erzeugt.');
            return;
        }

        // Generiere HTML für jede Sprache
        supportedLanguages.forEach(lang => {
            const routePath = route.path === '/' ? '' : route.path;
            const dir = path.join(buildDir, lang, routePath);

            // Erstelle Verzeichnis falls nicht vorhanden
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
            }

            // Generiere HTML
            const html = generateRouteHTML(route, lang, buildAssets);
            const filePath = path.join(dir, 'index.html');

            fs.writeFileSync(filePath, html);
            console.log(`✅ Generated: ${lang}${route.path}/index.html`);
        });
    });


    // Paket D: Autorenseite /author/christopher-matt/ (Englisch-only wie der
    // Blog). Gleiche Shell-Struktur wie die Pillar-Seiten.
    const authorDir = path.join(buildDir, 'author', 'christopher-matt');
    fs.mkdirSync(authorDir, { recursive: true });
    fs.writeFileSync(path.join(authorDir, 'index.html'), generateAuthorShell(buildAssets));
    console.log('✅ Generated: /author/christopher-matt/index.html (author, en-only)');

    // Statische 404-Seite für ErrorDocument 404 (siehe deploy/htaccess.conf)
    generate404Page(buildDir);

    // P1: 410 (Gone) für nachweislich entfernte Import-Slugs und Home-Schema
    // aus scripts/lib/schema.js (Marker in public/index.html).
    const goneSlugs = readGoneSlugs();
    generateGonePage(buildDir);
    if (goneSlugs.length > 0) {
        generate410Rules(buildDir, goneSlugs);
    }
    injectPreloadScreenIntoHome(buildDir);
    injectHomeSchema(buildDir);

    // robots.txt wird ausschließlich von scripts/generate-sitemap.js
    // geschrieben (postbuild). Ein zweiter Schreiber hier erzeugte eine
    // Version mit "Disallow: /*.xml$", die sitemap.xml blockiert hätte.

    console.log('🎉 Static routes generation completed!');
}

// Script ausführen
generateStaticRoutes();
