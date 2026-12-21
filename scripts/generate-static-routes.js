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
// Extrahiert ein Objekt-Literal per Klammer-Matching (gemeinsames Helper für
// staticPagesData und blogPillarData): scripts/lib/pillar-data.js.
const { extractObjectLiteral, loadBlogPillars } = require('./lib/pillar-data');
const { loadAuthor } = require('./lib/author-data');
const staticPages = eval('(' + extractObjectLiteral(staticPagesSrc, 'export const staticPagesData = ', 'staticPagesData') + ')');

// Pillar-Seiten (Themen-Cluster) unter /blog/<cluster>/ (Paket C der
// Blog-Neuaufstellung). Gleiche Datei wie die Runtime
// (src/components/Features/ClusterPage.svelte); das Objekt-Literal muss frei
// von TypeScript-Syntax bleiben (siehe Kopf von src/data/blogPillars.ts).
const blogPillars = loadBlogPillars();

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

const staticSectionStyle =
    'max-width: 800px; margin: 0 auto; padding: 2rem; font-family: -apple-system, BlinkMacSystemFont, \'Segoe UI\', Roboto, sans-serif;';

// Sichtbare lokalisierte Inhalte für Crawler und No-JS-Besucher (P1.1).
// Svelte 3 hängt an #app statt es zu ersetzen, src/index.js entfernt das
// Section-Element nach dem Mount wieder, damit JS-Nutzer keine Doppelinhalte
// sehen. FAQPage-JSON-LD bleibt dauerhaft im <head>.
function buildStaticSeoSection(routeType, lang) {
    if (routeType === 'home') {
        const content = seoMeta.content && seoMeta.content[lang];
        if (!content) return '';
        const faqItems = (content.faq || [])
            .map(
                item =>
                    `<dt style="color: #253852; font-weight: 600; margin-top: 1.25rem;">${escapeHtml(
                        item.question
                    )}</dt>\n                <dd style="color: #555; line-height: 1.7; margin: 0.35rem 0 0 0;">${escapeHtml(
                        item.answer
                    )}</dd>`
            )
            .join('\n                ');
        return `
        <!-- Visible localized content for crawlers and no-JS (removed after Svelte mount) -->
        <section id="static-seo-content" style="${staticSectionStyle}">
            <p style="color: #444; line-height: 1.7;">${escapeHtml(content.homeIntro)}</p>
            <h2 style="color: #253852; font-size: 1.5rem; margin: 2.5rem 0 0.5rem;">FAQ</h2>
            <dl style="margin: 0;">
                ${faqItems}
            </dl>
        </section>`;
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
                    .map(
                        item =>
                            `<p style="color: #555; line-height: 1.8; margin: 0.75rem 0;">${escapeHtml(
                                item.value
                            )}</p>`
                    )
                    .join('');
                return `<h2 style="color: #253852; font-size: 1.25rem; margin: 1.75rem 0 0.5rem;">${escapeHtml(
                    section.title
                )}</h2>${paragraphs}`;
            })
            .join('');
        return `
        <!-- Visible localized content for crawlers and no-JS (removed after Svelte mount) -->
        <section id="static-seo-content" style="${staticSectionStyle}">
            <h1 style="color: #253852; font-size: 2rem; margin-bottom: 0.5rem;">🔒 ${escapeHtml(
                heading
            )}</h1>
            ${
                pageData.lastUpdated
                    ? `<p style="color: #999; font-size: 0.875rem; margin-bottom: 1.5rem;">${escapeHtml(
                          pageData.lastUpdated
                      )}</p>`
                    : ''
            }
            ${sections}
        </section>`;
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
    const json = JSON.stringify(
        {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            inLanguage: lang,
            mainEntity: content.faq.map(item => ({
                '@type': 'Question',
                name: item.question,
                acceptedAnswer: { '@type': 'Answer', text: item.answer }
            }))
        },
        null,
        4
    );
    return `
    <!-- Localized FAQPage structured data -->
    <script type="application/ld+json">
    ${json}
    </script>`;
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
            
            return `
        <!-- Fallback Content (visible until JavaScript loads) -->
        <noscript>
            <div style="max-width: 800px; margin: 0 auto; padding: 2rem; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
                <h1 style="color: #253852; font-size: 2rem; margin-bottom: 1rem;">🔑 ${title}</h1>
                <p style="color: #666; margin-bottom: 2rem; line-height: 1.6;">${description}</p>
                <div style="background: #f5f5f5; padding: 1.5rem; border-radius: 8px; margin-bottom: 1rem;">
                    <h2 style="color: #253852; font-size: 1.25rem; margin-bottom: 0.5rem;">v0.7.7 - November 16, 2025</h2>
                    <p style="color: #666; font-size: 0.9rem; margin-bottom: 0.5rem;"><strong>Current Version</strong></p>
                    <ul style="color: #666; line-height: 1.8; padding-left: 1.5rem;">
                        <li>Code cleanup and quality improvements</li>
                        <li>UI/UX optimizations</li>
                        <li>Routing and static HTML generation improvements</li>
                        <li>Translation updates for all 15 languages</li>
                    </ul>
                </div>
                <p style="color: #999; font-size: 0.875rem; margin-top: 2rem;">
                    ${lang === 'de' || lang === 'de-CH' 
                        ? 'Bitte aktivieren Sie JavaScript, um die vollständige Versionshistorie zu sehen.'
                        : 'Please enable JavaScript to view the complete version history.'}
                </p>
            </div>
        </noscript>
        <!-- Loading state for better UX (hidden when noscript is active or when Svelte loads) -->
        <div id="static-loading-screen" style="display: flex; justify-content: center; align-items: center; min-height: 100vh; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
            <div style="text-align: center;">
                <h1 style="color: #253852; margin-bottom: 1rem; font-size: 1.5rem;">🔑 Keymoji</h1>
                <p style="color: #666; margin-bottom: 2rem;">${lang === 'de' || lang === 'de-CH' ? 'Lade Versionshistorie...' : 'Loading Version History...'}</p>
                <div style="width: 40px; height: 40px; border: 4px solid #f3f3f3; border-top: 4px solid #253852; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto;"></div>
            </div>
        </div>`;
        }
        
        // Contact page fallback
        if (routeType === 'contact') {
            const isGerman = lang === 'de' || lang === 'de-CH';
            const title = isGerman ? 'Kontakt' : 'Contact Us';
            const description = isGerman
                ? 'Haben Sie Fragen oder Feedback zu Keymoji? Kontaktieren Sie uns für Support, Vorschläge oder Zusammenarbeit.'
                : 'Have questions or feedback about Keymoji? Contact us for support, suggestions, or collaboration.';
            
            return `
        <!-- Fallback Content (visible until JavaScript loads) -->
        <noscript>
            <div style="max-width: 800px; margin: 0 auto; padding: 2rem; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
                <h1 style="color: #253852; font-size: 2rem; margin-bottom: 1rem;">📧 ${title}</h1>
                <p style="color: #666; margin-bottom: 2rem; line-height: 1.6;">${description}</p>
                <div style="background: #f5f5f5; padding: 1.5rem; border-radius: 8px; margin-bottom: 1rem;">
                    <p style="color: #666; line-height: 1.8; margin-bottom: 1rem;">
                        <strong>📧 Email:</strong> <a href="mailto:hello@keymoji.wtf" style="color: #253852;">hello@keymoji.wtf</a>
                    </p>
                    <p style="color: #666; line-height: 1.8;">
                        ${isGerman ? 'Wir antworten normalerweise innerhalb von 24 Stunden.' : 'We typically respond within 24 hours.'}
                    </p>
                </div>
                <p style="color: #999; font-size: 0.875rem; margin-top: 2rem;">
                    ${isGerman ? 'Bitte aktivieren Sie JavaScript, um das Kontaktformular zu verwenden.' : 'Please enable JavaScript to use the contact form.'}
                </p>
            </div>
        </noscript>
        <!-- Loading state for better UX (hidden when noscript is active or when Svelte loads) -->
        <div id="static-loading-screen" style="display: flex; justify-content: center; align-items: center; min-height: 100vh; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
            <div style="text-align: center;">
                <h1 style="color: #253852; margin-bottom: 1rem; font-size: 1.5rem;">🔑 Keymoji</h1>
                <p style="color: #666; margin-bottom: 2rem;">${isGerman ? 'Lade Kontaktformular...' : 'Loading Contact Form...'}</p>
                <div style="width: 40px; height: 40px; border: 4px solid #f3f3f3; border-top: 4px solid #253852; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto;"></div>
            </div>
        </div>`;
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
            
            return `
        <!-- Fallback Content (visible until JavaScript loads) -->
        <noscript>
            <div style="max-width: 800px; margin: 0 auto; padding: 2rem; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
                <h1 style="color: #253852; font-size: 2rem; margin-bottom: 1rem;">🔒 ${title}</h1>
                <p style="color: #666; margin-bottom: 2rem; line-height: 1.6;">${description}</p>
                <div style="background: #f5f5f5; padding: 1.5rem; border-radius: 8px; margin-bottom: 1rem;">
                    <h2 style="color: #253852; font-size: 1.25rem; margin-bottom: 0.5rem;">${isGerman ? '1. Einleitung' : '1. Introduction'}</h2>
                    <p style="color: #666; line-height: 1.8;">
                        ${isGerman 
                            ? 'Der Schutz Ihrer Privatsphäre ist uns sehr wichtig. Diese Datenschutzerklärung informiert Sie über die Art, den Umfang und Zweck der Verarbeitung personenbezogener Daten auf unserer Website keymoji.wtf.'
                            : 'Protecting your privacy is very important to us. This privacy policy informs you about the nature, scope and purpose of processing personal data on our website keymoji.wtf.'}
                    </p>
                    <p style="color: #666; line-height: 1.8; margin-top: 1rem;">
                        ${isGerman
                            ? 'Wir verarbeiten Ihre Daten ausschließlich auf Grundlage der gesetzlichen Bestimmungen (DSGVO, revDSGV, TKG 2003).'
                            : 'We process your data exclusively on the basis of legal regulations (GDPR, revDSGV, TKG 2003).'}
                    </p>
                </div>
                <p style="color: #999; font-size: 0.875rem; margin-top: 2rem;">
                    ${isGerman ? 'Bitte aktivieren Sie JavaScript, um die vollständige Datenschutzerklärung zu sehen.' : 'Please enable JavaScript to view the complete privacy policy.'}
                </p>
            </div>
        </noscript>
        <!-- Loading state for better UX (hidden when noscript is active or when Svelte loads) -->
        <div id="static-loading-screen" style="display: flex; justify-content: center; align-items: center; min-height: 100vh; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
            <div style="text-align: center;">
                <h1 style="color: #253852; margin-bottom: 1rem; font-size: 1.5rem;">🔑 Keymoji</h1>
                <p style="color: #666; margin-bottom: 2rem;">${isGerman ? 'Lade Datenschutzerklärung...' : 'Loading Privacy Policy...'}</p>
                <div style="width: 40px; height: 40px; border: 4px solid #f3f3f3; border-top: 4px solid #253852; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto;"></div>
            </div>
        </div>`;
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
            
            return `
        <!-- Fallback Content (visible until JavaScript loads) -->
        <noscript>
            <div style="max-width: 800px; margin: 0 auto; padding: 2rem; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
                <h1 style="color: #253852; font-size: 2rem; margin-bottom: 1rem;">⚖️ ${title}</h1>
                <p style="color: #666; margin-bottom: 2rem; line-height: 1.6;">${description}</p>
                <div style="background: #f5f5f5; padding: 1.5rem; border-radius: 8px; margin-bottom: 1rem;">
                    <h2 style="color: #253852; font-size: 1.25rem; margin-bottom: 0.5rem;">${isGerman ? 'Diensteanbieter' : 'Service Provider'}</h2>
                    <ul style="color: #666; line-height: 1.8; padding-left: 1.5rem;">
                        <li><strong>${isGerman ? 'Name' : 'Name'}:</strong> Christopher Matt</li>
                        <li><strong>${isGerman ? 'Firma' : 'Company'}:</strong> Chooomedia</li>
                        <li><strong>📧 Email:</strong> <a href="mailto:hello@keymoji.wtf" style="color: #253852;">hello@keymoji.wtf</a></li>
                        <li><strong>🌐 Website:</strong> <a href="https://keymoji.wtf" style="color: #253852;">keymoji.wtf</a></li>
                    </ul>
                </div>
                <p style="color: #999; font-size: 0.875rem; margin-top: 2rem;">
                    ${isGerman ? 'Bitte aktivieren Sie JavaScript, um die vollständigen rechtlichen Informationen zu sehen.' : 'Please enable JavaScript to view the complete legal information.'}
                </p>
            </div>
        </noscript>
        <!-- Loading state for better UX (hidden when noscript is active or when Svelte loads) -->
        <div id="static-loading-screen" style="display: flex; justify-content: center; align-items: center; min-height: 100vh; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
            <div style="text-align: center;">
                <h1 style="color: #253852; margin-bottom: 1rem; font-size: 1.5rem;">🔑 Keymoji</h1>
                <p style="color: #666; margin-bottom: 2rem;">${isGerman ? 'Lade Impressum...' : 'Loading Legal Notice...'}</p>
                <div style="width: 40px; height: 40px; border: 4px solid #f3f3f3; border-top: 4px solid #253852; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto;"></div>
            </div>
        </div>`;
        }
        
        // Account page fallback
        if (routeType === 'account') {
            const isGerman = lang === 'de' || lang === 'de-CH';
            const title = isGerman ? 'Konto-Verwaltung' : 'Account Management';
            const description = isGerman
                ? 'Verwalten Sie Ihr Keymoji-Konto, sehen Sie Ihre Passwort-Historie und greifen Sie auf Premium-Features zu.'
                : 'Manage your Keymoji account, view your password history, and access premium features.';
            
            return `
        <!-- Fallback Content (visible until JavaScript loads) -->
        <noscript>
            <div style="max-width: 800px; margin: 0 auto; padding: 2rem; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
                <h1 style="color: #253852; font-size: 2rem; margin-bottom: 1rem;">👤 ${title}</h1>
                <p style="color: #666; margin-bottom: 2rem; line-height: 1.6;">${description}</p>
                <div style="background: #f5f5f5; padding: 1.5rem; border-radius: 8px; margin-bottom: 1rem;">
                    <p style="color: #666; line-height: 1.8;">
                        ${isGerman
                            ? 'Melden Sie sich an oder erstellen Sie ein Konto, um Ihre Einstellungen zu verwalten und auf erweiterte Features zuzugreifen.'
                            : 'Sign in or create an account to manage your settings and access advanced features.'}
                    </p>
                </div>
                <p style="color: #999; font-size: 0.875rem; margin-top: 2rem;">
                    ${isGerman ? 'Bitte aktivieren Sie JavaScript, um die Account-Verwaltung zu verwenden.' : 'Please enable JavaScript to use account management.'}
                </p>
            </div>
        </noscript>
        <!-- Loading state for better UX (hidden when noscript is active or when Svelte loads) -->
        <div id="static-loading-screen" style="display: flex; justify-content: center; align-items: center; min-height: 100vh; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
            <div style="text-align: center;">
                <h1 style="color: #253852; margin-bottom: 1rem; font-size: 1.5rem;">🔑 Keymoji</h1>
                <p style="color: #666; margin-bottom: 2rem;">${isGerman ? 'Lade Account-Verwaltung...' : 'Loading Account Management...'}</p>
                <div style="width: 40px; height: 40px; border: 4px solid #f3f3f3; border-top: 4px solid #253852; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto;"></div>
            </div>
        </div>`;
        }
        
        // Blog page fallback
        if (routeType === 'blog') {
            const isGerman = lang === 'de' || lang === 'de-CH';
            const title = 'Blog';
            const description = isGerman
                ? 'Erfahren Sie mehr über Emoji-Passwörter, Sicherheitstipps und Updates von Keymoji.'
                : 'Learn about emoji passwords, security tips, and updates from Keymoji.';
            
            return `
        <!-- Fallback Content (visible until JavaScript loads) -->
        <noscript>
            <div style="max-width: 800px; margin: 0 auto; padding: 2rem; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
                <h1 style="color: #253852; font-size: 2rem; margin-bottom: 1rem;">📝 ${title}</h1>
                <p style="color: #666; margin-bottom: 2rem; line-height: 1.6;">${description}</p>
                <div style="background: #f5f5f5; padding: 1.5rem; border-radius: 8px; margin-bottom: 1rem;">
                    <p style="color: #666; line-height: 1.8;">
                        ${isGerman
                            ? 'Bleiben Sie auf dem Laufenden über die neuesten Entwicklungen in der Passwort-Sicherheit und Emoji-Passwörtern.'
                            : 'Stay informed about the latest in password security and emoji passwords.'}
                    </p>
                </div>
                <p style="color: #999; font-size: 0.875rem; margin-top: 2rem;">
                    ${isGerman ? 'Bitte aktivieren Sie JavaScript, um den Blog zu sehen.' : 'Please enable JavaScript to view the blog.'}
                </p>
            </div>
        </noscript>
        <!-- Loading state for better UX (hidden when noscript is active or when Svelte loads) -->
        <div id="static-loading-screen" style="display: flex; justify-content: center; align-items: center; min-height: 100vh; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
            <div style="text-align: center;">
                <h1 style="color: #253852; margin-bottom: 1rem; font-size: 1.5rem;">🔑 Keymoji</h1>
                <p style="color: #666; margin-bottom: 2rem;">${isGerman ? 'Lade Blog...' : 'Loading Blog...'}</p>
                <div style="width: 40px; height: 40px; border: 4px solid #f3f3f3; border-top: 4px solid #253852; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto;"></div>
            </div>
        </div>`;
        }
        
        // Default loading state for home and other routes
        const isGerman = lang === 'de' || lang === 'de-CH';
        return `
        <!-- Loading state for better UX (hidden when Svelte loads) -->
        <div id="static-loading-screen" style="display: flex; justify-content: center; align-items: center; min-height: 100vh; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
            <div style="text-align: center;">
                <h1 style="color: #253852; margin-bottom: 1rem; font-size: 1.5rem;">🔑 Keymoji</h1>
                <p style="color: #666; margin-bottom: 2rem;">${isGerman ? 'Lade Emoji-Passwort-Generator...' : 'Loading Emoji Password Generator...'}</p>
                <div style="width: 40px; height: 40px; border: 4px solid #f3f3f3; border-top: 4px solid #253852; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto;"></div>
            </div>
        </div>`;
    }

    return `<!DOCTYPE html>
<html lang="${lang}">
<head>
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
    
    <!-- Structured Data -->
    <script type="application/ld+json">
    {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        "name": "Keymoji",
        "url": "${canonicalUrl}",
        "description": "${data.description}",
        "applicationCategory": "SecurityApplication",
        "operatingSystem": "Web Browser",
        "offers": [
            {
                "@type": "Offer",
                "name": "Free",
                "price": "0",
                "priceCurrency": "CHF",
                "description": "Free tier with daily generation limit"
            },
            {
                "@type": "Offer",
                "name": "Pro",
                "description": "Unlimited generations + AI Story Mode + advanced security"
            }
        ],
        "screenshot": "${baseUrl}${data.image}",
        "featureList": [
            "AI-resistant password generation",
            "15+ language support",
            "Dark mode",
            "PWA support"
        ]
    }
    </script>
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
        <style>
            @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }
        </style>
</head>
<body>
    <div id="app">
        ${generateFallbackContent(route.type, lang)}${seoSection}
    </div>
    
    <!-- Hide static loading screen immediately when JavaScript loads (before Svelte initializes) -->
    <script>
        // CRITICAL: Hide static loading screen BEFORE Svelte initializes
        // This ensures only ONE loading screen is visible (the Svelte LoadingScreen component)
        (function() {
            const staticLoading = document.getElementById('static-loading-screen');
            if (staticLoading) {
                staticLoading.style.display = 'none';
            }
        })();
        
        // Preload critical data
        window.__PRELOADED_STATE__ = {
            route: "${route.path}",
            language: "${lang}",
            seoData: ${JSON.stringify(data)}
        };
    </script>
    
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
// Pillar-Seiten (Paket C): statische Shells für /blog/<cluster>/, Englisch-only
// (Blog-Entscheidung 21.12.2026). Inhalte kommen aus src/data/blogPillars.ts;
// die Laufzeit-Gegenstelle ist src/components/Features/ClusterPage.svelte.
// #static-seo-content wird von src/index.js nach dem Svelte-Mount entfernt,
// damit JS-Nutzer keine Doppelinhalte sehen.
// ---------------------------------------------------------------------------
function generatePillarShell(pillar, buildAssets) {
    const baseUrl = 'https://keymoji.wtf';
    const canonicalUrl = `${baseUrl}/blog/${pillar.slug}/`;
    const title = escapeHtml(pillar.title);
    const description = escapeHtml(pillar.description);
    const image = escapeHtml(`${baseUrl}${routeImage}`);

    // BreadcrumbList als JSON-LD. Kein escapeHtml: JSON darf in einem
    // <script>-Block rohe Anführungszeichen enthalten; die Inhalte stammen
    // aus einer gepflegten Datei, kein User-Input.
    const breadcrumbJsonLd = JSON.stringify(
        {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
                { '@type': 'ListItem', position: 2, name: 'Blog', item: `${baseUrl}/blog/` },
                { '@type': 'ListItem', position: 3, name: pillar.title, item: canonicalUrl }
            ]
        },
        null,
        2
    );

    const cssFiles = buildAssets.css.length > 0 ? buildAssets.css : ['/static/css/styles.css'];
    const jsFiles = buildAssets.js.length > 0 ? buildAssets.js : ['/static/js/app.js'];
    const cssLinks = cssFiles
        .map(css => `<link rel="stylesheet" href="${escapeHtml(css)}">`)
        .join('\n    ');
    const preloadTags = [
        ...cssFiles.map(css => `<link rel="preload" href="${escapeHtml(css)}" as="style">`),
        ...jsFiles.slice(0, 2).map(js => `<link rel="preload" href="${escapeHtml(js)}" as="script">`)
    ].join('\n    ');

    const otherPillars = Object.values(blogPillars).filter(p => p.slug !== pillar.slug);
    const sectionsHtml = pillar.sections
        .map(section => {
            const paragraphs = section.paragraphs
                .map(
                    p =>
                        `<p style="color: #444; line-height: 1.7; margin: 0 0 0.75rem 0;">${escapeHtml(p)}</p>`
                )
                .join('\n                    ');
            const sources =
                section.sources && section.sources.length > 0
                    ? `\n                    <p style="color: #888; font-size: 0.875rem; margin-top: 0.5rem;">Sources: ${escapeHtml(
                          section.sources.join(', ')
                      )}</p>`
                    : '';
            return `                <section style="margin-top: 2rem;">
                    <h2 style="color: #253852; font-size: 1.4rem; margin-bottom: 0.75rem;">${escapeHtml(
                        section.heading
                    )}</h2>
                    ${paragraphs}${sources}
                </section>`;
        })
        .join('\n');

    const otherTopicsHtml = otherPillars
        .map(
            p =>
                `                    <li style="margin-bottom: 0.5rem; list-style: none;"><a href="/blog/${escapeHtml(
                    p.slug
                )}/" style="color: #253852; font-weight: 600;">${escapeHtml(p.title)}</a></li>`
        )
        .join('\n');

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=yes">

    <!-- Primary Meta Tags -->
    <title>${title}</title>
    <meta name="description" content="${description}">
    <meta name="author" content="Christopher Matt">
    <!-- HOTFIX (21.12.2026): Pillar-Inhalte enthalten noch
         [SOURCE: ...]-Platzhalter (src/data/blogPillars.ts). Bis die Quellen
         ersetzt und die Inhalte freigegeben sind, bleiben die Pillar-Seiten
         noindex, damit keine Platzhalter-Inhalt in den Index kommen. -->
    <meta name="robots" content="noindex, follow">

    <!-- Open Graph / Facebook -->
    <meta property="og:type" content="article">
    <meta property="og:url" content="${escapeHtml(canonicalUrl)}">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <meta property="og:image" content="${image}">
    <meta property="og:image:alt" content="Keymoji - Create secure emoji passwords">
    <meta property="og:site_name" content="Keymoji">
    <meta property="og:locale" content="en_US">

    <!-- Twitter -->
    <meta property="twitter:card" content="summary_large_image">
    <meta property="twitter:url" content="${escapeHtml(canonicalUrl)}">
    <meta property="twitter:title" content="${title}">
    <meta property="twitter:description" content="${description}">
    <meta property="twitter:image" content="${image}">

    <!-- Canonical (Englisch-only: keine hreflang-Varianten) -->
    <link rel="canonical" href="${escapeHtml(canonicalUrl)}">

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

    <!-- Preconnect to external domains -->
    <link rel="preconnect" href="https://its.keymoji.wtf" crossorigin>
    <link rel="dns-prefetch" href="https://its.keymoji.wtf">
</head>
<body>
    <div id="app">
        <!-- Visible pillar content for crawlers and no-JS (removed after mount) -->
        <article id="static-seo-content" style="max-width: 800px; margin: 0 auto; padding: 2rem; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
            <nav aria-label="Breadcrumb" style="font-size: 0.95rem; margin-bottom: 1.5rem;">
                <a href="/" style="color: #253852; font-weight: 600;">Home</a>
                <span aria-hidden="true"> › </span>
                <a href="/blog/" style="color: #253852; font-weight: 600;">Blog</a>
                <span aria-hidden="true"> › </span>
                <span aria-current="page" style="color: #666;">${title}</span>
            </nav>
            <h1 style="color: #253852; font-size: 2rem; margin-bottom: 1rem;">${title}</h1>
            ${pillar.intro
                .map(
                    p =>
                        `<p style="color: #444; line-height: 1.7; margin: 0 0 0.75rem 0;">${escapeHtml(p)}</p>`
                )
                .join('\n            ')}
${sectionsHtml}
            <p style="margin-top: 2.5rem; padding: 1.25rem; background: #f5f5f5; border-radius: 8px;">
                Ready to put this into practice?
                <a href="/" style="color: #253852; font-weight: 600;">Generate a memorable emoji password</a>
            </p>
            <nav aria-label="More topics" style="margin-top: 2rem;">
                <h2 style="color: #253852; font-size: 1.2rem; margin-bottom: 0.75rem;">More topics</h2>
                <ul style="padding: 0; margin: 0;">
${otherTopicsHtml}
                    <li style="margin-bottom: 0.5rem; list-style: none;"><a href="/blog/" style="color: #666;">All articles</a></li>
                </ul>
            </nav>
        </article>
    </div>

    <!-- JavaScript bundles (interaktive Seite für JS-Nutzer) -->
    ${jsFiles.map(js => `<script src="${escapeHtml(js)}"></script>`).join('\n    ')}
</body>
</html>`;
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

    // Person + BreadcrumbList als @graph (eine JSON-LD-Quelle, wie zur
    // Laufzeit in AuthorPage.svelte).
    const jsonLd = JSON.stringify(
        {
            '@context': 'https://schema.org',
            '@graph': [
                {
                    '@type': 'Person',
                    name: author.name,
                    jobTitle: author.jobTitle,
                    url: canonicalUrl,
                    image: imageUrl,
                    sameAs: author.sameAs,
                    worksFor: {
                        '@type': 'Organization',
                        name: 'Keymoji',
                        url: baseUrl
                    }
                },
                {
                    '@type': 'BreadcrumbList',
                    itemListElement: [
                        { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
                        { '@type': 'ListItem', position: 2, name: author.name, item: canonicalUrl }
                    ]
                }
            ]
        },
        null,
        2
    );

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
        .map(
            p =>
                `<p style="color: #444; line-height: 1.7; margin: 0 0 0.75rem 0;">${escapeHtml(p)}</p>`
        )
        .join('\n            ');

    return `<!DOCTYPE html>
<html lang="en">
<head>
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
</head>
<body>
    <div id="app">
        <!-- Visible author content for crawlers and no-JS (removed after mount) -->
        <article id="static-seo-content" style="max-width: 800px; margin: 0 auto; padding: 2rem; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
            <nav aria-label="Breadcrumb" style="font-size: 0.95rem; margin-bottom: 1.5rem;">
                <a href="/" style="color: #253852; font-weight: 600;">Home</a>
                <span aria-hidden="true"> › </span>
                <span aria-current="page" style="color: #666;">${escapeHtml(author.name)}</span>
            </nav>
            <h1 style="color: #253852; font-size: 2rem; margin-bottom: 0.5rem;">${escapeHtml(author.name)}</h1>
            <p style="color: #666; margin-bottom: 1.5rem;">${escapeHtml(author.jobTitle)}</p>
            <img
                src="${escapeHtml(author.image)}"
                alt="${escapeHtml(author.imageAlt)}"
                width="500"
                height="500"
                style="width: 96px; height: 96px; border-radius: 50%; object-fit: cover; margin-bottom: 1.5rem;"
            />
            ${bioHtml}
            <p style="margin-top: 1.5rem;">
                <a href="/legal/" style="color: #253852; font-weight: 600;">Legal Notice (Impressum)</a>
                ·
                <a href="/blog/" style="color: #253852; font-weight: 600;">Read the blog</a>
                ·
                <a href="${escapeHtml(author.linkedin)}" rel="noopener noreferrer" style="color: #253852; font-weight: 600;">LinkedIn profile</a>
            </p>
            <p style="margin-top: 2.5rem; padding: 1.25rem; background: #f5f5f5; border-radius: 8px;">
                Try what I built:
                <a href="/" style="color: #253852; font-weight: 600;">Generate a memorable emoji password</a>
            </p>
        </article>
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

// Hauptfunktion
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

    // Paket C: Pillar-Seiten (Themen-Cluster) unter /blog/<cluster>/,
    // Englisch-only. generate-blog-static.js läuft danach und fasst nur
    // build/blog/index.html und build/blog/<artikel>/ an, nicht diese Ordner.
    Object.values(blogPillars).forEach(pillar => {
        const dir = path.join(buildDir, 'blog', pillar.slug);
        fs.mkdirSync(dir, { recursive: true });
        const html = generatePillarShell(pillar, buildAssets);
        fs.writeFileSync(path.join(dir, 'index.html'), html);
        console.log(`✅ Generated: /blog/${pillar.slug}/index.html (pillar, en-only)`);
    });

    // Paket D: Autorenseite /author/christopher-matt/ (Englisch-only wie der
    // Blog). Gleiche Shell-Struktur wie die Pillar-Seiten.
    const authorDir = path.join(buildDir, 'author', 'christopher-matt');
    fs.mkdirSync(authorDir, { recursive: true });
    fs.writeFileSync(path.join(authorDir, 'index.html'), generateAuthorShell(buildAssets));
    console.log('✅ Generated: /author/christopher-matt/index.html (author, en-only)');

    // Statische 404-Seite für ErrorDocument 404 (siehe deploy/htaccess.conf)
    generate404Page(buildDir);

    // robots.txt wird ausschließlich von scripts/generate-sitemap.js
    // geschrieben (postbuild). Ein zweiter Schreiber hier erzeugte eine
    // Version mit "Disallow: /*.xml$", die sitemap.xml blockiert hätte.

    console.log('🎉 Static routes generation completed!');
}

// Script ausführen
generateStaticRoutes();
