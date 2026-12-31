// src/utils/seoFacts.js
// Phase 3 (22.12.2026): eine Quelle für den Content-Slot des Build-Zeit-
// Loaders. buildStaticSeoSection und generateFallbackContent standen bisher in
// scripts/generate-static-routes.js; scripts/lib/loader-ssr.js injiziert
// denselben Text in die SSR-Render-Ausgabe von LoadingScreen.svelte.
// CommonJS-.js wie die übrigen Build-Bibliothek (ts-literal.js): Node führt
// die Build-Skripte direkt aus, ein TS-Runner existiert nicht im Repo.
'use strict';

const fs = require('fs');
const path = require('path');
const { extractObjectLiteral } = require('../../scripts/lib/ts-literal');

const seoMeta = require('../data/seoMeta.json');
const { loadEntropyCalculator } = require('../../scripts/lib/entropy-calculator-i18n');
const { loadExtensionLanding } = require('../../scripts/lib/extension-landing-i18n');

// Volle privacy/legal-Texte: gleiche Datei wie die Runtime
// (src/routes/StaticPage.svelte, src/routes/LegalPage.svelte). Die Datei ist
// ein ES-Modul; für das Node-Skript wird der Export-Wrapper entfernt.
const staticPagesSrc = fs.readFileSync(
    path.join(__dirname, '..', 'data', 'staticPages.json.js'),
    'utf8'
);
const staticPages = eval(
    '(' +
        extractObjectLiteral(staticPagesSrc, 'export const staticPagesData = ', 'staticPagesData') +
        ')'
);

// Neueste Release-Metadaten direkt aus src/data/versions.js lesen, damit die
// statische /versions/-Shell nie auf einer hartkodierten Altversion stehen bleibt.
function loadLatestVersionSummary() {
    try {
        const versionsSrc = fs.readFileSync(
            path.join(__dirname, '..', 'data', 'versions.js'),
            'utf8'
        );
        const versionsObj = eval(
            '(' + extractObjectLiteral(versionsSrc, 'export const versions = ', 'versions') + ')'
        );
        const latestKey = Object.keys(versionsObj)[0];
        const entry = latestKey ? versionsObj[latestKey] : null;
        if (!latestKey || !entry) return null;
        const highlights = [];
        for (const section of Object.values(entry.core || {})) {
            if (section && Array.isArray(section.improvements)) {
                for (const item of section.improvements) {
                    if (typeof item === 'string' && highlights.length < 4) {
                        highlights.push(item);
                    }
                }
            }
        }
        return {
            version: latestKey,
            date: entry.date || '',
            highlights
        };
    } catch (err) {
        return null;
    }
}
const latestVersionSummary = loadLatestVersionSummary();

// Lokalisierter Seiten-Titel für den statischen H1 (SE Ranking 23.12.: H1
// fehlte auf Home und Blog-Index). Quelle wie in der App: die Sprachdatei
// unter $translations.index.pageTitle (src/index.svelte). tlh/sjn haben keine
// indexierten Seiten, fallen aber ebenfalls auf en zurück.
const languageTitleCache = {};
function getPageTitleFor(lang) {
    if (languageTitleCache[lang]) return languageTitleCache[lang];
    let title = '';
    for (const candidate of [lang, 'en']) {
        try {
            const src = fs.readFileSync(
                path.join(__dirname, '..', 'data', 'languages', candidate + '.js'),
                'utf8'
            );
            const match = src.match(/index:\s*\{\s*pageTitle:\s*(['"])([\s\S]*?)\1/);
            if (match) {
                title = match[2];
                break;
            }
        } catch (err) {
            // Sprache ohne eigene Datei: nächster Kandidat.
        }
    }
    languageTitleCache[lang] = title || 'Emoji Password Generator';
    return languageTitleCache[lang];
}

// URL prefix for localized routes: '' for English and the non-indexed
// tlh/sjn (their static links point at the English pages), '/<lang>' else.
function localizedPrefix(lang) {
    const isIndexedNonEn = lang && lang !== 'en' && lang !== 'tlh' && lang !== 'sjn';
    return isIndexedNonEn ? `/${lang}` : '';
}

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
        return `<h1>${escapeHtml(getPageTitleFor(lang))}</h1>
            <p>${escapeHtml(content.homeIntro)}</p>
            <p><a href="${localizedPrefix(lang)}/extension/">${escapeHtml(lang === 'de' || lang === 'de-CH' ? 'Keymoji Browser-Extension für Chrome & Firefox' : 'Keymoji Browser Extension for Chrome & Firefox')}</a></p>
            <h2>FAQ</h2>
            <dl>
                ${faqItems}
            </dl>`;
    }
    if (routeType === 'entropy') {
        const localizedEntropy = loadEntropyCalculator(lang);
        const prefix = localizedPrefix(lang);
        const presetItems = (localizedEntropy.presets || [])
            .map(
                preset =>
                    `<li><strong>${escapeHtml(preset.label)}:</strong> ${escapeHtml(preset.note)}</li>`
            )
            .join('\n                ');
        const faqItems = (localizedEntropy.faq || [])
            .map(
                item =>
                    `<dt>${escapeHtml(item.question)}</dt>\n                <dd>${escapeHtml(item.answer)}</dd>`
            )
            .join('\n                ');
        return `<h1>${escapeHtml(localizedEntropy.hero.heading)}</h1>
            <p>${escapeHtml(localizedEntropy.definition)}</p>
            <h2>${escapeHtml(localizedEntropy.ui.tableHeading)}</h2>
            <ul>
                ${presetItems}
            </ul>
            <h2>${escapeHtml(localizedEntropy.ui.faqHeading)}</h2>
            <dl>
                ${faqItems}
            </dl>
            <p><a href="${prefix}/">${escapeHtml(localizedEntropy.hero.primaryCta)}</a> · <a href="${prefix}/extension/">${escapeHtml(localizedEntropy.hero.secondaryCta)}</a> · <a href="/blog/emoji-passwords/">Emoji Passwords Guide</a></p>`;
    }
    if (routeType === 'extension') {
        // Localized since 29.12.2026 (src/data/i18n/extension/<lang>.json).
        const extensionLanding = loadExtensionLanding(lang);
        const prefix = localizedPrefix(lang);
        const featureItems = (extensionLanding.features || [])
            .map(
                f =>
                    `<li><strong>${escapeHtml(f.title)}:</strong> ${escapeHtml(f.description)}</li>`
            )
            .join('\n                ');
        const privacyItems = (extensionLanding.privacyGuarantees || [])
            .map(
                item =>
                    `<li><strong>${escapeHtml(item.title)}:</strong> ${escapeHtml(item.body)}</li>`
            )
            .join('\n                ');
        const faqItems = (extensionLanding.faq || [])
            .map(
                item =>
                    `<dt>${escapeHtml(item.question)}</dt>\n                <dd>${escapeHtml(item.answer)}</dd>`
            )
            .join('\n                ');
        return `<h1>${escapeHtml(extensionLanding.hero.heading)}</h1>
            <p>${escapeHtml(extensionLanding.definition)}</p>
            <h2>${escapeHtml(extensionLanding.featuresSection.heading)}</h2>
            <ul>
                ${featureItems}
            </ul>
            <h2>${escapeHtml(extensionLanding.privacySection.heading)}</h2>
            <ul>
                ${privacyItems}
            </ul>
            <h2>${escapeHtml(extensionLanding.faqSection.heading)}</h2>
            <dl>
                ${faqItems}
            </dl>
            <p><a href="${prefix}/">${escapeHtml(extensionLanding.cta.button)}</a> · <a href="/blog/emoji-passwords/">Emoji Passwords Guide</a> · <a href="${prefix}/privacy/">${escapeHtml(extensionLanding.privacySection.policyLabel)}</a></p>`;
    }
    if (routeType === 'privacy' || routeType === 'legal') {
        const page = staticPages[routeType];
        if (!page) return '';
        // de-CH hat keinen eigenen Eintrag: die de-Inhalte sind bereits
        // Schweiz-spezifisch (revDSGV, TKG 2003), daher de-CH -> de und nicht
        // wie bisher -> en (Germanischer Titel mit englischem Text, SE Ranking
        // 23.12. / F3).
        const pageData = page[lang] || (lang.startsWith('de') ? page.de : null) || page.en;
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

// Generate fallback content for specific routes
function generateFallbackContent(routeType, lang) {
    if (routeType === 'versions') {
        const versionTitles = {
            en: 'Version History',
            de: 'Versionshistorie',
            'de-CH': 'Versionsverlauf',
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
        const versionHeading = latestVersionSummary
            ? `v${escapeHtml(latestVersionSummary.version)}${latestVersionSummary.date ? ` - ${escapeHtml(latestVersionSummary.date)}` : ''}`
            : 'Keymoji Releases';
        const currentLabel =
            lang === 'de' || lang === 'de-CH' ? 'Aktuelle Version' : 'Current Version';
        const highlights =
            latestVersionSummary && latestVersionSummary.highlights.length > 0
                ? latestVersionSummary.highlights
                : [
                      'Local emoji password generation',
                      'Security and session hardening',
                      'Multilingual static pre-rendering'
                  ];
        const itemsHtml = highlights
            .map(item => `<li>${escapeHtml(item)}</li>`)
            .join('\n            ');
        return `<h1>🔑 ${title}</h1>
        <p>${description}</p>
        <h2>${versionHeading}</h2>
        <p><strong>${currentLabel}</strong></p>
        <ul>
            ${itemsHtml}
        </ul>`;
    }
    
    // Contact page fallback
    if (routeType === 'contact') {
        const isGerman = lang === 'de' || lang === 'de-CH';
        const contactTitles = {
            en: 'Contact Us',
            de: 'Kontakt',
            'de-CH': 'Kontakt (Schweiz)',
            es: 'Contacto',
            nl: 'Neem contact op',
            it: 'Contatti',
            fr: 'Contactez-nous',
            pl: 'Skontaktuj się z nami',
            ru: 'Контакты',
            tr: 'İletişim',
            af: 'Kontak',
            ja: 'お問い合わせ',
            ko: '문의하기',
            tlh: 'Contact Us',
            sjn: 'Contact Us'
        };
        const title = contactTitles[lang] || contactTitles.en;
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

const INDEXED_LOCALES = [
    ['en', 'English', '/'],
    ['de', 'Deutsch', '/de/'],
    ['de-CH', 'Deutsch (CH)', '/de-CH/'],
    ['es', 'Español', '/es/'],
    ['nl', 'Nederlands', '/nl/'],
    ['it', 'Italiano', '/it/'],
    ['fr', 'Français', '/fr/'],
    ['pl', 'Polski', '/pl/'],
    ['ru', 'Русский', '/ru/'],
    ['tr', 'Türkçe', '/tr/'],
    ['af', 'Afrikaans', '/af/'],
    ['ja', '日本語', '/ja/'],
    ['ko', '한국어', '/ko/']
];

// Compact static <nav> inside #preload-content so HTML-only crawlers discover
// every locale home and localized utility route without JS hydration (TODO F5).
function buildStaticNavHtml(routeType, lang) {
    const prefix = localizedPrefix(lang);
    const isDe = lang === 'de' || lang === 'de-CH';
    const pageLinks = [
        [prefix ? `${prefix}/` : '/', isDe ? 'Startseite' : 'Home'],
        [`${prefix}/extension/`, isDe ? 'Browser-Extension' : 'Browser Extension'],
        [`${prefix}/entropy/`, isDe ? 'Entropie-Rechner' : 'Entropy Calculator'],
        ['/blog/', 'Blog'],
        [`${prefix}/versions/`, isDe ? 'Versionen' : 'Versions'],
        [`${prefix}/contact/`, isDe ? 'Kontakt' : 'Contact'],
        [`${prefix}/privacy/`, isDe ? 'Datenschutz' : 'Privacy'],
        [`${prefix}/legal/`, isDe ? 'Impressum' : 'Legal']
    ]
        .map(([href, label]) => `<a href="${href}">${escapeHtml(label)}</a>`)
        .join(' · ');

    let nav = `\n            <nav aria-label="Site navigation"><p>${pageLinks}</p></nav>`;
    if (routeType === 'home') {
        const langLinks = INDEXED_LOCALES.map(
            ([code, label, href]) =>
                `<a href="${href}" hreflang="${code}">${escapeHtml(label)}</a>`
        ).join(' · ');
        nav += `\n            <nav aria-label="Languages"><p>${langLinks}</p></nav>`;
    }
    return nav;
}

// Kombinierter Content-Slot-Text: SEO-Sektion oder Fallback, wie ihn die
// Producer bisher übergeben haben (seoSection || generateFallbackContent).
function buildFactsHtml(routeType, lang) {
    const body = buildStaticSeoSection(routeType, lang) || generateFallbackContent(routeType, lang);
    if (!body) return '';
    return `${body}${buildStaticNavHtml(routeType, lang)}`;
}

module.exports = { escapeHtml, buildStaticSeoSection, generateFallbackContent, buildFactsHtml };
