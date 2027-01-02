// scripts/lib/schema.js
// EINZIGE Quelle für JSON-LD im Build (Paket P1, Befund E5: fünf parallele
// Schema-Implementierungen in src/utils/seo.ts, generate-blog-static.js,
// generate-static-routes.js und public/index.html). Alle Build-Skripte und
// die Startseite erzeugen ihre Structured Data hier; die Runtime
// (src/utils/seo.ts) erzeugt keine JSON-LD-Blöcke mehr.
//
// conventions:
//   - absolute URLs über BASE_URL
//   - Bildmaße nur mit echten Werten (nie erraten)
//   - stringifyJsonLd escaped '<', damit ein "</script>" im Content den
//     JSON-LD-Block nicht vorzeitig schließen kann
const { loadAuthor } = require('./author-data');

const BASE_URL = 'https://keymoji.wtf';
// Default-Banner für Seiten ohne eigenes Bild; echte Maße 1640x924 px
// (siehe public/images/).
const DEFAULT_IMAGE = '/images/keymoji-social-media-banner-10-2024-min.png';
const DEFAULT_IMAGE_WIDTH = 1640;
const DEFAULT_IMAGE_HEIGHT = 924;
// Organisations-Logo;Dimensions werden nicht behauptet, deshalb nur url.
const ORG_LOGO = '/images/keymoji-logo-11-2023-simple.png';

const HOME_DESCRIPTION =
    'Keymoji is a secure, emoji-based password generator with AI Story Mode. Create memorable, AI-resistant passwords in 15+ languages.';
const HOME_FEATURES = [
    'Emoji password generation',
    'AI Story Mode',
    '15+ language support',
    'OTP authentication',
    'Swiss AI (Apertus) integration',
    'GDPR compliant',
    'PWA / offline support'
];
const OFFERS = [
    {
        '@type': 'Offer',
        name: 'Free',
        price: '0',
        priceCurrency: 'CHF',
        description: 'Free tier with daily generation limit'
    }
];

function stripContext(node) {
    if (!node || typeof node !== 'object') return node;
    const { '@context': _ctx, ...rest } = node;
    return rest;
}

function absoluteUrl(value) {
    if (!value || typeof value !== 'string') return '';
    if (/^https?:\/\//i.test(value)) return value;
    return value.startsWith('/') ? `${BASE_URL}${value}` : `${BASE_URL}/${value}`;
}

function organization() {
    return {
        '@type': 'Organization',
        '@id': `${BASE_URL}/#org`,
        name: 'Keymoji',
        url: `${BASE_URL}/`,
        logo: absoluteUrl(ORG_LOGO),
        foundingLocation: 'Switzerland',
        description: 'Swiss-made emoji password generator for secure, memorable passwords.',
        contactPoint: {
            '@type': 'ContactPoint',
            contactType: 'customer support',
            url: `${BASE_URL}/`
        }
    };
}

function webPage({ canonicalUrl, title, description, inLanguage }) {
    return {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: title,
        url: canonicalUrl,
        ...(description ? { description } : {}),
        ...(inLanguage ? { inLanguage } : {}),
        isPartOf: {
            '@type': 'WebSite',
            name: 'Keymoji',
            url: `${BASE_URL}/`
        }
    };
}

function webApplication({ canonicalUrl, description, image, inLanguage }) {
    return {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        '@id': `${BASE_URL}/#webapp`,
        name: 'Keymoji',
        url: canonicalUrl,
        description: description || HOME_DESCRIPTION,
        applicationCategory: 'SecurityApplication',
        operatingSystem: 'Web',
        browserRequirements: 'Requires JavaScript',
        offers: OFFERS,
        featureList: HOME_FEATURES,
        screenshot: absoluteUrl(image || DEFAULT_IMAGE),
        ...(inLanguage ? { inLanguage } : {})
    };
}

// Person-Referenz für Artikel-Autor und Autorenseite (E-E-A-T).
function personReference() {
    const author = loadAuthor();
    return {
        '@type': 'Person',
        name: author.name,
        url: absoluteUrl(author.url),
        jobTitle: author.jobTitle,
        image: absoluteUrl(author.image),
        sameAs: Array.isArray(author.sameAs) ? [...author.sameAs] : []
    };
}

function personPage(canonicalUrl) {
    const author = loadAuthor();
    return {
        '@type': 'Person',
        name: author.name,
        jobTitle: author.jobTitle,
        url: canonicalUrl || absoluteUrl(author.url),
        image: absoluteUrl(author.image),
        sameAs: Array.isArray(author.sameAs) ? [...author.sameAs] : [],
        worksFor: {
            '@type': 'Organization',
            name: 'Keymoji',
            url: BASE_URL
        }
    };
}

function breadcrumbList(items) {
    return {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: items.map((item, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: item.name,
            item: item.url
        }))
    };
}

/**
 * BlogPosting für einen Markdown-Post aus scripts/lib/blog-content.js
 * (type pillar und article). post-Felder: title, description, excerpt, tldr,
 * image{src,alt,width,height}, datePublished, dateModified, category, tags,
 * keywords, content (HTML), author.
 */
function blogPosting(post, { lang, canonicalUrl }) {
    const plainText = String(post.content || '')
        .replace(/<[^>]*>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

    const imageSrc = post.image && post.image.src ? post.image.src : '';
    const imageUrl = imageSrc ? absoluteUrl(imageSrc) : absoluteUrl(DEFAULT_IMAGE);
    const imageObject = { '@type': 'ImageObject', url: imageUrl };
    if (imageSrc) {
        // Maße nur mit echten Werten aus dem Frontmatter; sonst nichts.
        if (post.image.width && post.image.height) {
            imageObject.width = post.image.width;
            imageObject.height = post.image.height;
        }
    } else {
        // Nur das Default-Banner hat bekannte Maße (1640x924, public/images/).
        imageObject.width = DEFAULT_IMAGE_WIDTH;
        imageObject.height = DEFAULT_IMAGE_HEIGHT;
    }

    const keywords = [...(post.tags || []), ...(post.keywords || [])];
    if (post.category && !keywords.includes(post.category)) {
        keywords.unshift(post.category);
    }

    const schema = {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: post.title,
        description: (post.excerpt || post.description || '').substring(0, 200),
        image: [imageObject],
        datePublished: post.datePublished,
        dateModified: post.dateModified || post.datePublished,
        author: personReference(),
        publisher: {
            '@type': 'Organization',
            name: 'Keymoji',
            url: BASE_URL,
            logo: {
                '@type': 'ImageObject',
                url: absoluteUrl(ORG_LOGO)
            }
        },
        mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': canonicalUrl
        },
        articleSection: post.category || 'Security',
        keywords: keywords.length ? keywords.join(', ') : 'password security, emoji passwords, cybersecurity',
        inLanguage: lang,
        wordCount: plainText ? plainText.split(/\s+/).length : 0,
        isAccessibleForFree: true,
        license: 'https://creativecommons.org/licenses/by/4.0/'
    };
    // TL;DR als abstract: KI-Suchen und Rich-Result-Prüfer zitieren diese
    // Antwort zuerst (GEO, docs/content.md).
    if (post.tldr) schema.abstract = post.tldr;
    return schema;
}

/**
 * CollectionPage für den Blog-Index /blog/ (fünf-fach-Ersatz: vorher gab es
 * hier WebApplication in der Shell und Blog+ItemList zur Laufzeit).
 */
function collectionPage({ title, description, canonicalUrl, lang }) {
    return {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: title,
        description,
        url: canonicalUrl,
        inLanguage: lang,
        publisher: {
            '@type': 'Organization',
            name: 'Keymoji',
            url: BASE_URL,
            logo: {
                '@type': 'ImageObject',
                url: absoluteUrl(ORG_LOGO)
            }
        }
    };
}

function faqPage(questions, lang) {
    return {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        inLanguage: lang,
        mainEntity: questions.map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: { '@type': 'Answer', text: item.answer }
        }))
    };
}

function softwareApplication({ canonicalUrl, version, description, featureList }) {
    return {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        '@id': `${BASE_URL}/extension/#software`,
        name: 'Keymoji Browser Extension',
        softwareVersion: version || '0.2.1',
        url: canonicalUrl || `${BASE_URL}/extension/`,
        installUrl: 'https://addons.mozilla.org/addon/keymoji-password-generator/',
        description:
            description ||
            'Local-only Manifest V3 browser extension for Chrome, Edge, Brave, and Firefox that generates emoji passwords and ASCII passphrases inside password fields without storing passwords.',
        applicationCategory: 'SecurityApplication',
        operatingSystem: 'Chrome, Firefox, Edge, Brave',
        isAccessibleForFree: true,
        offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'CHF'
        },
        author: personReference(),
        publisher: {
            '@type': 'Organization',
            name: 'Keymoji',
            url: `${BASE_URL}/`
        },
        featureList: featureList || [
            'Local Web Crypto emoji password generation',
            'Local ASCII passphrase fallback',
            'Smart Policy & Compatibility Badge',
            'Domain-scoped no-store generation presets',
            'Optional clipboard auto-clear timer',
            'Zero password storage and zero network calls'
        ]
    };
}

function extensionPageGraph(extensionData, lang = 'en') {
    // Localized since 29.12.2026: /<lang>/extension/ for every non-English page.
    const canonicalUrl = `${BASE_URL}${lang === 'en' ? '' : `/${lang}`}/extension/`;
    const graph = [
        stripContext(
            softwareApplication({
                canonicalUrl,
                version: extensionData.version,
                description: extensionData.definition,
                featureList: (extensionData.features || []).map(f => f.title)
            })
        ),
        stripContext(
            breadcrumbList([
                { name: 'Home', url: `${BASE_URL}${lang === 'en' ? '' : `/${lang}`}/` },
                { name: extensionData.hero.heading, url: canonicalUrl }
            ])
        )
    ];
    if (Array.isArray(extensionData.faq) && extensionData.faq.length > 0) {
        graph.push(stripContext(faqPage(extensionData.faq, lang)));
    }
    return { '@context': 'https://schema.org', '@graph': graph };
}

function entropyCalculatorGraph(entropyData, lang = 'en') {
    const isIndexedNonEn = lang && lang !== 'en' && lang !== 'tlh' && lang !== 'sjn';
    const prefix = isIndexedNonEn ? `/${lang}` : '';
    const homeUrl = prefix ? `${BASE_URL}${prefix}/` : `${BASE_URL}/`;
    const canonicalUrl = `${BASE_URL}${prefix}/entropy/`;
    const graph = [
        stripContext({
            '@type': 'WebApplication',
            '@id': `${canonicalUrl}#webapp`,
            name: entropyData.hero.heading,
            url: canonicalUrl,
            description: entropyData.definition,
            applicationCategory: 'SecurityApplication',
            operatingSystem: 'Web',
            browserRequirements: 'Requires JavaScript',
            isAccessibleForFree: true,
            inLanguage: lang || 'en',
            offers: {
                '@type': 'Offer',
                price: '0',
                priceCurrency: 'CHF'
            },
            author: personReference(),
            publisher: {
                '@type': 'Organization',
                name: 'Keymoji',
                url: `${BASE_URL}/`
            },
            featureList: [
                'Emoji password entropy calculation (1,910-emoji pool without replacement)',
                'XKCD / EFF Diceware passphrase entropy calculation (7,776-word list)',
                'Local UTF-16 maxlength code unit inspector',
                'Local UTF-8 72-byte bcrypt limit checker',
                'Zero network calls and zero password storage'
            ]
        }),
        stripContext(
            breadcrumbList([
                { name: entropyData.hero.breadcrumbHome || 'Home', url: homeUrl },
                { name: entropyData.hero.heading, url: canonicalUrl }
            ])
        )
    ];
    if (Array.isArray(entropyData.faq) && entropyData.faq.length > 0) {
        graph.push(stripContext(faqPage(entropyData.faq, lang || 'en')));
    }
    return { '@context': 'https://schema.org', '@graph': graph };
}

/**
 * @graph für die Startseite (build/index.html): WebApplication +
 * Organization + FAQPage. Ersetzt den statischen Block in
 * public/index.html, der zur Build-Zeit hierüber erzeugt wird.
 */
function homepageGraph(faqQuestions, lang) {
    const graph = [
        stripContext(
            webApplication({
                canonicalUrl: `${BASE_URL}/`,
                description: HOME_DESCRIPTION,
                image: DEFAULT_IMAGE,
                inLanguage: ['en', 'de', 'de-CH', 'es', 'nl', 'it', 'fr', 'pl', 'ru', 'tr', 'af', 'ja', 'ko']
            })
        ),
        stripContext(organization())
    ];
    if (faqQuestions && faqQuestions.length) {
        graph.push(stripContext(faqPage(faqQuestions, lang || 'en')));
    }
    return { '@context': 'https://schema.org', '@graph': graph };
}

// JSON.stringify mit <Escaping, damit ein "</script>" im Content die
// JSON-LD-Block nicht vorzeitig schließen kann.
function stringifyJsonLd(value) {
    return JSON.stringify(value, null, 2).replace(/</g, '\\u003c');
}

// Fertiger <script>-Block für Template-Einbindung.
function ldJsonScript(value) {
    return `<script type="application/ld+json">\n${stringifyJsonLd(value)}\n    </script>`;
}

module.exports = {
    BASE_URL,
    DEFAULT_IMAGE,
    DEFAULT_IMAGE_WIDTH,
    DEFAULT_IMAGE_HEIGHT,
    ORG_LOGO,
    HOME_DESCRIPTION,
    HOME_FEATURES,
    absoluteUrl,
    stripContext,
    organization,
    webPage,
    webApplication,
    softwareApplication,
    extensionPageGraph,
    entropyCalculatorGraph,
    personReference,
    personPage,
    breadcrumbList,
    blogPosting,
    collectionPage,
    faqPage,
    homepageGraph,
    stringifyJsonLd,
    ldJsonScript
};