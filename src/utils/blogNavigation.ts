// src/utils/blogNavigation.ts
// Blog Navigation Utilities - Automatisches Language-Handling für Blog-Routen
//
// TypeScript Migration: v0.7.7

import { get } from 'svelte/store';
import { currentLanguage } from '../stores/contentStore';
import { navigate } from 'svelte-routing';

/**
 * Generiert eine Blog-URL mit automatischem Language-Prefix
 * @param slug - Blog-Post Slug (optional, für einzelne Posts)
 * @returns Vollständige URL mit Language-Prefix
 */
export function getBlogUrl(slug: string = ''): string {
    const lang = get(currentLanguage) || 'en';
    // Englisch bleibt unprefixed (x-default), sonst 301 über /en/ auf /
    if (slug) {
        return lang === 'en' ? `/blog/${slug}` : `/${lang}/blog/${slug}`;
    }
    return lang === 'en' ? '/blog' : `/${lang}/blog`;
}

/**
 * Generiert eine Home-URL mit automatischem Language-Prefix
 * @returns Vollständige Home-URL mit Language-Prefix
 */
export function getHomeUrl(): string {
    const lang = get(currentLanguage) || 'en';
    return lang === 'en' ? '/' : `/${lang}`;
}

/**
 * Navigiert zur Blog-Übersicht
 * @param replace - Ob die aktuelle Route ersetzt werden soll
 */
export function navigateToBlog(replace: boolean = false): void {
    const url = getBlogUrl();
    navigate(url, { replace });
}

/**
 * Navigiert zu einem Blog-Post
 * @param slug - Blog-Post Slug
 * @param replace - Ob die aktuelle Route ersetzt werden soll
 */
export function navigateToBlogPost(slug: string, replace: boolean = false): void {
    if (!slug) {
        console.warn('⚠️ [blogNavigation] No slug provided, navigating to blog overview');
        navigateToBlog(replace);
        return;
    }
    
    const url = getBlogUrl(slug);
    navigate(url, { replace });
}

/**
 * Generiert eine Share-URL für einen Blog-Post
 * @param slug - Blog-Post Slug
 * @returns Vollständige Share-URL
 */
export function getBlogShareUrl(slug: string): string {
    if (typeof window === 'undefined') {
        return '';
    }
    
    const lang = get(currentLanguage) || 'en';
    // Englisch unprefixed teilen, sonst leiten Share-URLs über /en/ um
    return lang === 'en'
        ? `${window.location.origin}/blog/${slug}`
        : `${window.location.origin}/${lang}/blog/${slug}`;
}

