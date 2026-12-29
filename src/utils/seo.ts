/**
 * Centralized SEO utilities
 * - Consistent meta tag management
 * - Canonical URL handling
 * - Social media optimization
 *
 * TypeScript Migration: v0.7.7
 */

import { updatedTime } from './timestamp';
import seoMeta from '../data/seoMeta.json';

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

    // Remove language prefix only when the first segment is a known language code
    // (case-aware for de-CH, plus app-only tlh/sjn). Prevents stripping English
    // route segments like /extension/, /blog/, /contact/ or doubling /de-CH/.
    const knownLangPrefixes = [...supportedLanguages, 'tlh', 'sjn'];
    const langPrefixPattern = new RegExp(`^/(${knownLangPrefixes.join('|')})(?=/|$)`);
    const pathWithoutLang = path.replace(langPrefixPattern, '') || '/';

    // Ensure path starts with /
    const cleanPath = pathWithoutLang.startsWith('/') ? pathWithoutLang : `/${pathWithoutLang}`;

    // English-only routes have no localized counterparts and must not emit
    // hreflang alternates (prevents 404 targets and homepage hreflang leaks).
    // /extension/ is localized since 29.12.2026 (src/data/i18n/extension).
    const englishOnlyPrefixes = ['/blog', '/author', '/impressum'];
    if (
        englishOnlyPrefixes.some(
            prefix => cleanPath === prefix || cleanPath.startsWith(`${prefix}/`)
        )
    ) {
        return [];
    }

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
    
    // Remove existing dynamic hreflang links that might be outdated
    const existingHreflangLinks = document.querySelectorAll('link[rel="alternate"][hreflang]');
    existingHreflangLinks.forEach(link => {
        if (!link.hasAttribute('data-static')) {
            link.remove();
        }
    });

    // English-only routes (e.g. /blog/*, /extension/, /author/*) return []:
    // do not inject hreflang or x-default tags on them.
    if (alternateUrls.length === 0) {
        return;
    }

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

