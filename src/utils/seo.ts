/**
 * Centralized SEO utilities
 * - Consistent meta tag management
 * - Structured data generation
 * - Canonical URL handling
 * - Social media optimization
 *
 * TypeScript Migration: v0.7.7
 */

import { updatedTime } from './timestamp';
import { appVersion } from './version';
import seoMeta from '../data/seoMeta.json';
// Zentrale Autor-Quelle (Paket D): gleiche Datei lesen auch FooterInfo,
// AuthorPage und die Build-Skripte (scripts/lib/author-data.js).
import { AUTHOR, AUTHOR_PAGE_URL, AUTHOR_IMAGE_URL } from '../data/author';

/**
 * SEO Configuration Interface
 */
export interface SEOConfig {
    title: string;
    description: string;
    keywords: string;
    image: string;
    type: string;
    noindex: boolean;
    canonical: string;
    pageType: string;
}

/**
 * Default SEO configuration
 */
export const DEFAULT_SEO: SEOConfig = {
    title: 'Keymoji - Emoji Password Generator',
    description:
        'Generate secure, AI-resistant emoji passwords. Create memorable passwords with emojis in 15+ languages.',
    keywords:
        'emoji password, password generator, secure passwords, AI resistant, keymoji',
    image: '/images/keymoji-social-media-banner-10-2024-min.png',
    type: 'website',
    noindex: false,
    canonical: '',
    pageType: 'home'
};

/**
 * Format canonical URL
 * @param url - URL to format
 * @returns Formatted canonical URL
 */
export function formatCanonicalUrl(url: string | null | undefined): string {
    if (!url) return '';

    let canonical = url.startsWith('http') ? url : `https://keymoji.wtf${url}`;

    // Add trailing slash for directories
    if (
        canonical &&
        !canonical.endsWith('/') &&
        !canonical.includes('.') &&
        !canonical.includes('?')
    ) {
        canonical = `${canonical}/`;
    }

    return canonical;
}

/**
 * Get full image URL for social sharing
 * @param image - Image path
 * @returns Full image URL
 */
export function getFullImageUrl(image: string | null | undefined): string {
    if (!image) return 'https://keymoji.wtf/images/keymoji-social-media-banner-10-2024-min.png';
    return image.startsWith('http') ? image : `https://keymoji.wtf${image}`;
}

/**
 * Structured Data Types
 */
export interface StructuredDataBase {
    '@context': string;
    '@type': string;
    [key: string]: unknown;
}

export interface Author {
    '@type': 'Person';
    name: string;
    url: string;
    jobTitle?: string;
    image?: string;
    sameAs?: string[];
}

export interface Publisher {
    '@type': 'Organization';
    name: string;
    url: string;
    logo: {
        '@type': 'ImageObject';
        url: string;
        width?: number;
        height?: number;
    };
}

export interface BlogPostData {
    title: string;
    content?: string;
    excerpt?: string;
    image?: string;
    isodate?: string;
    date?: string;
    creator?: string;
    category?: string;
    readingTime?: number;
    slug?: string;
}

export interface BenefitsData {
    free?: Record<string, string>;
    pro?: Record<string, string>;
}

/**
 * Generate structured data based on page type
 * @param seoData - SEO data
 * @param currentLanguage - Current language
 * @returns Structured data
 */
export function generateStructuredData(
    seoData: SEOConfig,
    currentLanguage: string
): StructuredDataBase {
    const { pageType, title, description, canonical, image } = seoData;

    const baseStructuredData: StructuredDataBase = {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'Keymoji',
        url: canonical,
        inLanguage: currentLanguage,
        dateModified: updatedTime,
        // Autor aus der zentralen Quelle (src/data/author.ts); URL zeigt auf
        // die interne Autorenseite, LinkedIn steht in sameAs.
        author: {
            '@type': 'Person',
            name: AUTHOR.name,
            url: AUTHOR_PAGE_URL,
            jobTitle: AUTHOR.jobTitle,
            image: AUTHOR_IMAGE_URL,
            sameAs: [...AUTHOR.sameAs]
        }
    };

    if (pageType === 'home' || pageType === 'index') {
        return {
            ...baseStructuredData,
            description: description,
            applicationCategory: 'SecurityApplication',
            operatingSystem: 'Web Browser',
            offers: {
                '@type': 'Offer',
                price: '0',
                priceCurrency: 'USD'
            },
            screenshot: getFullImageUrl(image),
            featureList: [
                'AI-resistant password generation',
                '15+ language support',
                'Dark mode',
                'PWA support'
            ],
            softwareVersion: appVersion
        };
    } else if (pageType === 'blog') {
        return {
            '@context': 'https://schema.org',
            '@type': 'Blog',
            name: title,
            description: description,
            url: canonical,
            inLanguage: currentLanguage,
            dateModified: updatedTime,
            author: (baseStructuredData.author as Author),
            publisher: {
                '@type': 'Organization',
                name: 'Keymoji',
                url: 'https://keymoji.wtf',
                logo: {
                    '@type': 'ImageObject',
                    url: 'https://keymoji.wtf/images/keymoji-social-media-banner-10-2024-min.png'
                }
            }
        };
    } else if (pageType === 'versions') {
        return {
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: 'Keymoji',
            applicationCategory: 'UtilityApplication',
            operatingSystem: 'Any',
            offers: {
                '@type': 'Offer',
                price: '0',
                priceCurrency: 'USD'
            },
            softwareVersion: appVersion
        };
    }

    return baseStructuredData;
}

/**
 * Generate structured data for account benefits (Rich Elements for SEO)
 * @param benefits - Benefits object with free and pro tiers
 * @param currentLanguage - Current language code
 * @param canonicalUrl - Canonical URL for the account page
 * @returns Structured data for benefits
 */
export function generateBenefitsStructuredData(
    benefits: BenefitsData,
    currentLanguage: string,
    canonicalUrl: string
): StructuredDataBase {
    const benefitsList: Array<Record<string, unknown>> = [];
    
    // Add FREE benefits
    if (benefits?.free) {
        Object.entries(benefits.free).forEach(([key, value]) => {
            if (!key.endsWith('Desc')) {
                const description = benefits.free?.[key + 'Desc'] || '';
                benefitsList.push({
                    '@type': 'SoftwareApplication',
                    name: value,
                    description: description,
                    applicationCategory: 'SecurityApplication',
                    operatingSystem: 'Web Browser',
                    offers: {
                        '@type': 'Offer',
                        price: '0',
                        priceCurrency: 'USD',
                        availability: 'https://schema.org/InStock'
                    }
                });
            }
        });
    }
    
    // Add PRO benefits
    if (benefits?.pro) {
        Object.entries(benefits.pro).forEach(([key, value]) => {
            if (!key.endsWith('Desc')) {
                const description = benefits.pro?.[key + 'Desc'] || '';
                benefitsList.push({
                    '@type': 'SoftwareApplication',
                    name: value,
                    description: description,
                    applicationCategory: 'SecurityApplication',
                    operatingSystem: 'Web Browser',
                    offers: {
                        '@type': 'Offer',
                        price: '0',
                        priceCurrency: 'USD',
                        availability: 'https://schema.org/InStock'
                    }
                });
            }
        });
    }
    
    return {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Keymoji Account Benefits',
        description: 'Features and benefits available in Keymoji free and pro accounts',
        url: canonicalUrl,
        inLanguage: currentLanguage,
        itemListElement: benefitsList.map((item, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            item: item
        }))
    };
}

/**
 * Generate structured data for a single blog post (BlogPosting schema)
 * E-E-A-T-S optimized: Experience, Expertise, Authoritativeness, Trustworthiness, Safety
 * @param postData - Blog post data
 * @param currentLanguage - Current language code
 * @param canonicalUrl - Canonical URL for the post
 * @returns BlogPosting structured data
 */
export function generateBlogPostStructuredData(
    postData: BlogPostData,
    currentLanguage: string,
    canonicalUrl: string
): StructuredDataBase {
    const {
        title,
        content,
        excerpt,
        image,
        isodate,
        date,
        creator,
        category,
        readingTime
    } = postData;

    // Extract plain text from HTML content for description
    const plainTextContent = content 
        ? content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
        : excerpt || '';

    // Format date for schema.org (ISO 8601)
    const publishedDate = isodate || date || new Date().toISOString();
    const modifiedDate = isodate || date || publishedDate;

    // Author information (E-E-A-T-S: Expertise & Authoritativeness).
    // Zentrale Quelle src/data/author.ts; der creator-Fallback bleibt nur für
    // Alt-Daten, Standard ist immer der eigene Autor (keine Fremdinhalte mehr).
    const author: Author = {
        '@type': 'Person',
        name: creator || AUTHOR.name,
        url: AUTHOR_PAGE_URL,
        jobTitle: AUTHOR.jobTitle,
        image: AUTHOR_IMAGE_URL,
        sameAs: [...AUTHOR.sameAs]
    };

    // Publisher information (E-E-A-T-S: Trustworthiness)
    const publisher: Publisher = {
        '@type': 'Organization',
        name: 'Keymoji',
        url: 'https://keymoji.wtf',
        logo: {
            '@type': 'ImageObject',
            url: 'https://keymoji.wtf/images/keymoji-social-media-banner-10-2024-min.png',
            width: 1640,
            height: 924
        }
    };

    // Main image for the post. Google empfiehlt für Article-Bilder ein Array
    // aus ImageObject. Maße nur angeben, wenn sie bekannt sind: das
    // Default-Banner ist 1640x924 px (echt, siehe public/images/); für
    // Post-Bilder ohne bekannte Maße werden KEINE erfunden. Sobald die
    // Pillar-/Artikel-Bilder aus docs/BLOG-IMAGE-PROMPTS.md (Paket J)
    // existieren, die drei Seitenverhältnisse (16:9, 4:3, 1:1) hier ergänzen.
    const mainImage = image || publisher.logo.url;
    const mainImageUrl = mainImage.startsWith('http')
        ? mainImage
        : `https://keymoji.wtf${mainImage}`;
    const postImages: Array<Record<string, unknown>> = [
        {
            '@type': 'ImageObject',
            url: mainImageUrl,
            ...(image ? {} : { width: 1640, height: 924 })
        }
    ];

    // BlogPosting schema (E-E-A-T-S optimized)
    return {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: title,
        description: plainTextContent.substring(0, 200) || excerpt || 'Blog post about password security and emoji technology',
        image: postImages,
        datePublished: publishedDate,
        dateModified: modifiedDate,
        author: author,
        publisher: publisher,
        mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': canonicalUrl
        },
        articleSection: category || 'Security',
        keywords: category ? `${category}, password security, emoji passwords, cybersecurity` : 'password security, emoji passwords, cybersecurity',
        inLanguage: currentLanguage,
        wordCount: plainTextContent.split(/\s+/).length,
        timeRequired: readingTime ? `PT${readingTime}M` : undefined,
        // E-E-A-T-S: Trust signals
        about: {
            '@type': 'Thing',
            name: 'Password Security',
            description: 'Secure password generation and cybersecurity best practices'
        },
        // E-E-A-T-S: Safety & Trust
        isAccessibleForFree: true,
        license: 'https://creativecommons.org/licenses/by/4.0/'
    };
}

/**
 * Breadcrumb items for BreadcrumbList structured data (Paket C der
 * Blog-Neuaufstellung). Die URLs müssen absolut sein (https://...).
 */
export interface BreadcrumbItem {
    name: string;
    url: string;
}

/**
 * Generate BreadcrumbList structured data.
 * @param items - Hierarchie von außen nach innen (Home zuerst)
 */
export function generateBreadcrumbListStructuredData(
    items: BreadcrumbItem[]
): StructuredDataBase {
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
 * Blog Post Interface
 */
export interface BlogPost {
    title: string;
    slug?: string;
    link?: string;
    isodate?: string;
    date?: string;
    creator?: string;
    image?: string;
    excerpt?: string;
    content?: string;
}

/**
 * Generate structured data for blog listing page (Blog + ItemList)
 * @param posts - Array of blog posts
 * @param currentLanguage - Current language code
 * @param canonicalUrl - Canonical URL for the blog page
 * @returns Blog + ItemList structured data
 */
export function generateBlogListStructuredData(
    posts: BlogPost[],
    currentLanguage: string,
    canonicalUrl: string
): StructuredDataBase {
    const blogSchema: StructuredDataBase & {
        blogPost?: Array<Record<string, unknown>>;
        publisher?: Publisher;
        author?: Author;
    } = {
        '@context': 'https://schema.org',
        '@type': 'Blog',
        name: 'Keymoji Blog',
        description: 'Latest articles about password security, emoji technology, and cybersecurity',
        url: canonicalUrl,
        inLanguage: currentLanguage,
        publisher: {
            '@type': 'Organization',
            name: 'Keymoji',
            url: 'https://keymoji.wtf',
            logo: {
                '@type': 'ImageObject',
                url: 'https://keymoji.wtf/images/keymoji-social-media-banner-10-2024-min.png'
            }
        },
        author: {
            '@type': 'Person',
            name: 'Christopher Matt',
            url: 'https://www.linkedin.com/in/chooomedia/'
        }
    };

    // ItemList for blog posts (E-E-A-T-S: helps search engines understand content structure)
    if (Array.isArray(posts) && posts.length > 0) {
        blogSchema.blogPost = posts.slice(0, 10).map((post) => {
            const postUrl = post.slug 
                ? `${canonicalUrl.replace('/blog', '')}/blog/${post.slug}`
                : post.link || canonicalUrl;
            
            return {
                '@type': 'BlogPosting',
                headline: post.title,
                url: postUrl,
                datePublished: post.isodate || post.date,
                author: {
                    '@type': 'Person',
                    name: post.creator || 'Christopher Matt'
                },
                image: post.image || (blogSchema.publisher?.logo.url || ''),
                description: post.excerpt || (post.content ? post.content.replace(/<[^>]*>/g, ' ').substring(0, 200) : '')
            };
        });
    }

    return blogSchema;
}

/**
 * Alternate URL Interface
 */
export interface AlternateUrl {
    lang: string;
    locale: string;
    url: string;
}

/**
 * Generate alternate URLs for each language with ABSOLUTE URLs (required for SEO)
 * @param url - Current URL (can be relative or absolute)
 * @returns Array of alternate URLs with absolute URLs
 */
export function generateAlternateUrls(url: string): AlternateUrl[] {
    const baseUrl = 'https://keymoji.wtf';
    // hreflang-Sprachliste für indexierte Varianten. tlh (Klingonisch) und
    // sjn (Sindarin) fehlen bewusst: keine gültigen ISO-639-1-Codes,
    // Google ignoriert sie in hreflang-Gruppen. Sie bleiben als App-Sprachen
    // in src/utils/languages.ts erhalten, sind aber nicht indexierbar.
    const supportedLanguages: readonly string[] = [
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
    ] as const;

    // Extract path from URL (remove domain if present, remove language prefix)
    let path = url;
    if (path.startsWith('http')) {
        try {
            const urlObj = new URL(path);
            path = urlObj.pathname;
        } catch (e) {
            // If URL parsing fails, assume it's already a path
            path = url;
        }
    }

    // Remove language prefix if present (e.g., /de/contact -> /contact)
    const langPrefixPattern = /^\/[a-z-]+(\/|$)/;
    const pathWithoutLang = path.replace(langPrefixPattern, '/');

    // Ensure path starts with /
    const cleanPath = pathWithoutLang.startsWith('/') ? pathWithoutLang : `/${pathWithoutLang}`;

    return supportedLanguages.map(lang => {
        // Build absolute URL for each language
        // English: https://keymoji.wtf/ (or /path)
        // Others: https://keymoji.wtf/{lang}/ (or /{lang}/path)
        let langPath: string;
        if (lang === 'en') {
            // English uses root path
            langPath = cleanPath === '/' ? '/' : cleanPath;
        } else {
            // Other languages use /{lang}/ prefix
            langPath = cleanPath === '/' ? `/${lang}/` : `/${lang}${cleanPath}`;
        }

        // Ensure trailing slash for home pages
        if (langPath === '/' || langPath.endsWith('/')) {
            // Already has trailing slash or is root
        } else if (!langPath.includes('.')) {
            // No file extension, add trailing slash
            langPath = `${langPath}/`;
        }

        const absoluteUrl = `${baseUrl}${langPath}`;

        return {
            lang,
            locale: getLocale(lang),
            url: absoluteUrl
        };
    });
}

/**
 * Locale Map Type
 */
type LocaleMap = Record<string, string>;

/**
 * Get locale string from language code
 * @param lang - Language code
 * @returns Locale string
 */
export function getLocale(lang: string): string {
    const localeMap: LocaleMap = {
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

/**
 * Page Titles Type
 */
type SeoMetaEntry = { title: string; description: string; keywords: string };
type SeoMetaPages = Record<string, Record<string, SeoMetaEntry>>;

// Single Source of Truth: src/data/seoMeta.json (15 Sprachen x 8 Seitentypen).
// Wird auch von scripts/generate-static-routes.js gelesen, damit statische
// Shells und Laufzeit identische Meta-Daten ausliefern.
const seoPages = (seoMeta as { pages: SeoMetaPages }).pages;

/**
 * Feld-Lookup in seoMeta.json mit Fallback-Kette
 * Sprache -> en, Seitentyp -> home.
 */
function getSeoField(
    pageType: string,
    currentLanguage: string,
    field: 'title' | 'description' | 'keywords'
): string {
    const page = seoPages[pageType] || seoPages.home;
    if (!page) return '';
    const entry = page[currentLanguage] || page.en;
    return entry ? entry[field] : '';
}

/**
 * Get page title based on page type and language
 * @param pageType - Type of page
 * @param currentLanguage - Current language
 * @returns Page title
 */
export function getPageTitle(
    pageType: string,
    currentLanguage: string = 'en'
): string {
    return getSeoField(pageType, currentLanguage, 'title');
}

/**
 * Get page description based on page type and language
 * @param pageType - Type of page
 * @param currentLanguage - Current language
 * @returns Page description
 */
export function getPageDescription(
    pageType: string,
    currentLanguage: string = 'en'
): string {
    return getSeoField(pageType, currentLanguage, 'description');
}

/**
 * Get page keywords based on page type and language
 * @param pageType - Type of page
 * @param currentLanguage - Current language
 * @returns Page keywords
 */
export function getPageKeywords(
    pageType: string,
    currentLanguage: string = 'en'
): string {
    return getSeoField(pageType, currentLanguage, 'keywords');
}

/**
 * Update meta tags in document head
 * @param seoData - SEO data
 * @param currentLanguage - Current language
 */
export function updateMetaTags(seoData: SEOConfig, currentLanguage: string): void {
    if (typeof document === 'undefined') return;
    
    const { title, description, keywords, canonical, image, type, noindex } =
        seoData;
    const fullImageUrl = getFullImageUrl(image);
    const locale = getLocale(currentLanguage);

    // Helper function to update meta tags
    function updateMetaTag(selector: string, attribute: string, value: string): void {
        let element = document.querySelector(selector);

        if (!element && attribute === 'content') {
            // Create meta tag if it doesn't exist
            const isProperty = selector.includes('property=');
            element = document.createElement('meta');

            if (isProperty) {
                const propertyMatch = selector.match(/property="([^"]+)"/);
                if (propertyMatch) {
                    element.setAttribute('property', propertyMatch[1]);
                }
            } else {
                const nameMatch = selector.match(/name="([^"]+)"/);
                if (nameMatch) {
                    element.setAttribute('name', nameMatch[1]);
                }
            }

            document.head.appendChild(element);
        }

        if (element) {
            element.setAttribute(attribute, value);
        }
    }

    // Title
    document.title = title;

    // Primary Meta Tags
    updateMetaTag('meta[name="title"]', 'content', title);
    updateMetaTag('meta[name="description"]', 'content', description);
    updateMetaTag('meta[name="keywords"]', 'content', keywords);

    // Open Graph
    updateMetaTag('meta[property="og:title"]', 'content', title);
    updateMetaTag('meta[property="og:description"]', 'content', description);
    updateMetaTag('meta[property="og:url"]', 'content', canonical);
    updateMetaTag('meta[property="og:type"]', 'content', type);
    updateMetaTag('meta[property="og:image"]', 'content', fullImageUrl);
    updateMetaTag('meta[property="og:locale"]', 'content', locale);
    updateMetaTag('meta[property="og:site_name"]', 'content', 'Keymoji');
    updateMetaTag('meta[property="og:updated_time"]', 'content', updatedTime);

    // Twitter
    updateMetaTag(
        'meta[property="twitter:card"]',
        'content',
        'summary_large_image'
    );
    updateMetaTag('meta[property="twitter:title"]', 'content', title);
    updateMetaTag(
        'meta[property="twitter:description"]',
        'content',
        description
    );
    updateMetaTag('meta[property="twitter:image"]', 'content', fullImageUrl);
    updateMetaTag('meta[property="twitter:url"]', 'content', canonical);

    // Robots
    if (noindex) {
        updateMetaTag('meta[name="robots"]', 'content', 'noindex, nofollow');
    } else {
        updateMetaTag('meta[name="robots"]', 'content', 'index, follow');
    }

    // Canonical
    let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonicalLink) {
        canonicalLink = document.createElement('link');
        canonicalLink.setAttribute('rel', 'canonical');
        document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonical);

    // Update hreflang links dynamically (if not already present in static HTML)
    // Generate alternate URLs for current page
    const alternateUrls = generateAlternateUrls(canonical);
    
    // Remove existing hreflang links that might be outdated
    const existingHreflangLinks = document.querySelectorAll('link[rel="alternate"][hreflang]');
    existingHreflangLinks.forEach(link => {
        // Only remove if it's not in the static HTML (check if it has a data attribute)
        // Static hreflang links in public/index.html should remain
        if (!link.hasAttribute('data-static')) {
            link.remove();
        }
    });

    // Add/update hreflang links for all languages
    // CRITICAL: Only add if not already present (avoid duplicates)
    alternateUrls.forEach(alt => {
        // Check if link already exists (either static or dynamic)
        let hreflangLink = document.querySelector(`link[rel="alternate"][hreflang="${alt.lang}"]`) as HTMLLinkElement | null;
        
        // If link exists and is static, update href if needed (but don't duplicate)
        if (hreflangLink && hreflangLink.hasAttribute('data-static')) {
            // Static link exists - just update href if different
            if (hreflangLink.getAttribute('href') !== alt.url) {
                hreflangLink.setAttribute('href', alt.url);
            }
            return; // Don't create duplicate
        }
        
        // If link exists but is dynamic, just update href
        if (hreflangLink) {
            hreflangLink.setAttribute('href', alt.url);
            return;
        }
        
        // No link exists - create new one
        hreflangLink = document.createElement('link');
        hreflangLink.setAttribute('rel', 'alternate');
        hreflangLink.setAttribute('hreflang', alt.lang);
        hreflangLink.setAttribute('data-dynamic', 'true');
        hreflangLink.setAttribute('href', alt.url);
        document.head.appendChild(hreflangLink);
    });

    // Ensure x-default link exists (avoid duplicates)
    let xDefaultLink = document.querySelector('link[rel="alternate"][hreflang="x-default"]') as HTMLLinkElement | null;
    
    // x-default should point to English version
    const englishUrl = alternateUrls.find(alt => alt.lang === 'en')?.url || 'https://keymoji.wtf/';
    
    if (xDefaultLink) {
        // Link exists - just update href if different (whether static or dynamic)
        if (xDefaultLink.getAttribute('href') !== englishUrl) {
            xDefaultLink.setAttribute('href', englishUrl);
        }
    } else {
        // No link exists - create new one
        xDefaultLink = document.createElement('link');
        xDefaultLink.setAttribute('rel', 'alternate');
        xDefaultLink.setAttribute('hreflang', 'x-default');
        xDefaultLink.setAttribute('data-dynamic', 'true');
        xDefaultLink.setAttribute('href', englishUrl);
        document.head.appendChild(xDefaultLink);
    }
}

/**
 * Inject structured data into document head
 * @param structuredData - Structured data object (single entity with @type or
 *   a @graph container; @graph entries inherit the @context)
 */
export function injectStructuredData(structuredData: StructuredDataBase | { '@context': string; '@graph': unknown[] }): void {
    if (typeof document === 'undefined') return;
    
    // Remove existing structured data
    const existingScript = document.querySelector(
        'script[data-seo-structured="true"]'
    );
    if (existingScript && existingScript.parentNode) {
        existingScript.parentNode.removeChild(existingScript);
    }

    // Inject new structured data
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(structuredData);
    script.setAttribute('data-seo-structured', 'true');
    document.head.appendChild(script);
}

