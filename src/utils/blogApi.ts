// src/utils/blogApi.ts
// Blog-Datenzugriff (Paket P1, Architektur-Entscheidung A: Markdown im Repo).
//
// Lesepfade (statisch, gleicher Origin, erzeugt von
// scripts/generate-blog-static.js zur Build-Zeit):
//   /blog-manifest.json      Liste aller gebauten Artikel (Metadaten, excerpt)
//   /blog/<slug>/post.json   Volltext (sanitisiertes HTML, headings, sources)
// Der alte Lesepfad /api/blog (Sheet -> n8n -> Vercel-Proxy) ist entfallen;
// einzige Filterstufe ist scripts/lib/blog-content.js zur Build-Zeit.
//
// Schreibpfad (noch Backend): Likes über WEBHOOKS.BLOG.LIKE, Keying auf Slug.

import { WEBHOOKS } from '../config/api';
import { storageHelpers } from '../config/storage';
import { sanitizeSlug } from './slug';

/** Überschrift aus dem Build (scripts/lib/blog-content.js renderMarkdown). */
export interface BlogPostHeading {
    depth: number;
    text: string;
    id: string;
}

/**
 * Blog-Post-Interface. Felder ohne Wert sind optional, weil das Listing
 * (Manifest) weniger enthält als post.json.
 */
export interface BlogPost {
    slug: string;
    title: string;
    /** Sanitisiertes HTML; nur in post.json (Manifest liefert excerpt). */
    content: string;
    excerpt?: string;
    description?: string;
    tldr?: string;
    /** Anzeigename des Autors (zur Build-Zeit aus dem Slug aufgelöst). */
    creator?: string;
    /** ISO-Datum der Erstveröffentlichung (= datePublished). */
    isodate?: string;
    datePublished?: string;
    dateModified?: string;
    tags?: string[];
    keywords?: string[];
    language?: string;
    /** Öffentliche Bild-URL ('' wenn der Artikel kein Bild hat). */
    image?: string;
    likes?: number;
    liked?: boolean;
    readingTime?: number;
    category?: string;
    cluster?: string;
    type?: 'pillar' | 'article';
    sources?: string[];
    headings?: BlogPostHeading[];
    [key: string]: unknown;
}

/**
 * Optionen für fetchBlogPosts/fetchBlogPost. Die statischen Dateien sind
 * Build-Zeit-Artefakte; useCache/forceRefresh sind aus Kompatibilität
 * erhalten und werden nicht ausgewertet.
 */
export interface BlogPostOptions {
    useCache?: boolean;
    forceRefresh?: boolean;
}

/**
 * Like Blog Post Options Interface
 */
export interface LikeBlogPostOptions {
    optimistic?: boolean;
    unlike?: boolean;
}

/**
 * Like Blog Post Response Interface
 */
export interface LikeBlogPostResponse {
    success: boolean;
    likes?: number | null;
    postId?: string | number;
    error?: string;
    statusCode?: number;
    parseError?: string;
}

/** Cache-Schlüssel für Likes (localStorage, Keying auf Slug). */
interface CachedLike {
    liked: boolean;
    likes: number;
}

type CachedLikesStorage = Record<string, CachedLike>;

const STORAGE_KEYS_BLOG = {
    LIKES: 'keymoji_blog_likes'
} as const;

const MANIFEST_URL = '/blog-manifest.json';

function postJsonUrl(slug: string): string {
    return `/blog/${slug}/post.json`;
}

/**
 * Berechnet Lesezeit basierend auf Content. Fallback für Inhalte ohne
 * readingTime aus dem Build; der Build liefert den Wert normalerweise schon.
 * @param content - HTML oder Text-Content
 * @returns Geschätzte Lesezeit in Minuten
 */
export function calculateReadTime(content: string | null | undefined): number {
    if (!content) return 1;

    const textContent = typeof content === 'string'
        ? content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
        : '';

    const wordsPerMinute = 200;
    const words = textContent.split(/\s+/).filter(word => word.length > 0).length;
    return Math.max(1, Math.ceil(words / wordsPerMinute));
}

/**
 * Formatiert Content für Preview (kürzt auf max. 270 Zeichen).
 * @param content - Vollständiger Content
 * @returns Formatierter Preview-Text
 */
export function formatContentPreview(content: string | null | undefined): string {
    if (!content) return '';

    let formatted = content
        .replace(/<[^>]*>/g, ' ')
        .replace(/\[&#8230;\]/g, '...')
        .replace(/\n/g, ' ')
        .replace(/\[empty\]/g, '')
        .replace(/The post .* appeared first on .*/, '')
        .replace(/\s+/g, ' ')
        .trim();

    if (formatted.length > 270) {
        formatted = formatted.substring(0, 270);
        const lastSpace = formatted.lastIndexOf(' ');
        if (lastSpace > 0) {
            formatted = formatted.substring(0, lastSpace) + '...';
        } else {
            formatted = formatted.substring(0, 267) + '...';
        }
    }

    return formatted;
}

/**
 * Formatiert Datum für Anzeige
 * @param isodate - ISO 8601 Datum
 * @param locale - Locale für Formatierung
 * @returns Formatiertes Datum
 */
export function formatDate(isodate: string | null | undefined, locale: string = 'en'): string {
    if (!isodate) return '';

    try {
        const date = new Date(isodate);
        if (isNaN(date.getTime())) return '';

        return date.toLocaleDateString(locale, {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    } catch (error) {
        console.warn('⚠️ [blogApi] Error formatting date:', error);
        return '';
    }
}

/**
 * Manifest-Eintrag → BlogPost für das Listing (ohne Volltext).
 * Exportiert, damit der Prerender-Reader (getPrerenderedBlogPosts) exakt
 * dieselbe Normalisierung wie der Manifest-Fetch nutzt.
 */
export function manifestEntryToPost(entry: Record<string, unknown>): BlogPost | null {
    if (!entry || typeof entry.slug !== 'string' || !entry.slug) return null;
    const image = entry.image as { src?: string } | null | undefined;
    return {
        ...(entry as BlogPost),
        slug: entry.slug,
        content: '',
        image: image && typeof image.src === 'string' ? image.src : '',
        isodate: (entry.datePublished as string) || '',
        creator: (entry.author as string) || '',
        likes: 0,
        liked: false
    };
}

/**
 * Liest die Prerender-Daten des Blog-Index (build-time von
 * scripts/generate-blog-static.js injiziert, <script id="blog-prerender"
 * type="application/json">). Erlaubt dem BlogGrid den sofortigen Start mit
 * Inhalt statt Skeleton-flash.
 * @returns Array von Blog-Posts, leer bei "kein Inhalt gebaut" oder null
 *   wenn keine Prerender-Daten existieren (z. B. Dev-Server) oder defekt.
 */
export function getPrerenderedBlogPosts(): BlogPost[] | null {
    if (typeof document === 'undefined') return null;
    const el = document.getElementById('blog-prerender');
    if (!el || !el.textContent) return null;
    try {
        const data: unknown = JSON.parse(el.textContent);
        if (!Array.isArray(data)) return null;
        const posts = data
            .map(manifestEntryToPost)
            .filter((post): post is BlogPost => post !== null);
        return posts;
    } catch (error) {
        console.warn('⚠️ [blogApi] Prerender-Daten ungültig:', error);
        return null;
    }
}

/**
 * Lädt alle gebauten Artikel aus dem statischen Manifest.
 * @param options - aus Kompatibilität erhalten, wird nicht ausgewertet
 * @returns Promise mit Array von Blog-Posts (leer bei Fehler)
 */
export async function fetchBlogPosts(_options: BlogPostOptions = {}): Promise<BlogPost[]> {
    try {
        const response = await fetch(MANIFEST_URL, { method: 'GET' });
        if (!response.ok) {
            console.error(`❌ [blogApi] Manifest HTTP error! status: ${response.status}`);
            return [];
        }
        const data: unknown = await response.json();
        if (!Array.isArray(data)) {
            console.warn('⚠️ [blogApi] Manifest ist kein Array:', typeof data);
            return [];
        }
        const posts = data
            .map(manifestEntryToPost)
            .filter((post): post is BlogPost => post !== null);
        console.log(`📄 [blogApi] Manifest geladen: ${posts.length} Artikel`);
        return posts;
    } catch (error) {
        console.error('❌ [blogApi] Error fetching blog manifest:', error);
        return [];
    }
}

/**
 * Lädt einen einzelnen Artikel (Volltext) aus /blog/<slug>/post.json.
 * Der Build erzeugt post.json nur für gebaute (published) Artikel; ein
 * HTTP-404 bedeutet: Slug unbekannt oder entfernt (410).
 * @param slug - Post-Slug
 * @param options - aus Kompatibilität erhalten, wird nicht ausgewertet
 * @returns Promise mit Blog-Post oder null
 */
export async function fetchBlogPost(
    slug: string,
    _options: BlogPostOptions = {}
): Promise<BlogPost | null> {
    if (!slug) {
        console.error('❌ [blogApi] No slug provided');
        return null;
    }

    const sanitizedSlug = sanitizeSlug(slug);
    if (!sanitizedSlug) {
        console.error('❌ [blogApi] Invalid slug format:', slug);
        return null;
    }

    try {
        const response = await fetch(postJsonUrl(sanitizedSlug), { method: 'GET' });
        if (!response.ok) {
            console.warn('⚠️ [blogApi] post.json nicht gefunden für Slug:', sanitizedSlug, response.status);
            return null;
        }
        const data: unknown = await response.json();
        if (!data || typeof data !== 'object' || (data as BlogPost).slug !== sanitizedSlug) {
            console.warn('⚠️ [blogApi] post.json passt nicht zum Slug:', sanitizedSlug);
            return null;
        }
        const raw = data as BlogPost & { image?: { src?: string } | null; author?: string };
        const image = raw.image;
        const post: BlogPost = {
            ...raw,
            image: image && typeof image.src === 'string' ? image.src : '',
            isodate: raw.datePublished || '',
            creator: raw.creator || raw.author || '',
            likes: 0,
            liked: false
        };
        if (!post.readingTime) {
            post.readingTime = calculateReadTime(post.content);
        }
        return post;
    } catch (error) {
        console.error('❌ [blogApi] Error fetching blog post:', error);
        return null;
    }
}

/**
 * Like einen Blog-Post. Keying auf Slug (P1, Entscheidung 5); der
 * Legacy-Keying row_number ist entfallen.
 * @param slug - Post-Slug
 * @param options - Optionen
 * @param options.optimistic - Optimistic update (default: true)
 * @returns Promise mit Updated post data oder null
 */
export async function likeBlogPost(
    slug: string,
    options: LikeBlogPostOptions = {}
): Promise<LikeBlogPostResponse | null> {
    const { optimistic = true, unlike = false } = options;

    if (!slug) {
        console.error('❌ [blogApi] No slug provided');
        return null;
    }

    try {
        const url = WEBHOOKS.BLOG.LIKE;

        if (optimistic) {
            updateCachedLike(slug, !unlike);
        }

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                slug: slug,
                unlike: unlike
            })
        });

        if (!response.ok) {
            let errorMessage = response.statusText;
            const statusCode = response.status;

            if (statusCode === 404) {
                console.warn('⚠️ [blogApi] Like webhook not registered (404). Workflow may not be active in n8n.');
                errorMessage = 'Like webhook not available. Please activate the workflow in n8n.';
            }

            try {
                const errorData = await response.json() as { message?: string; error?: string; hint?: string };
                errorMessage = errorData.message || errorData.error || errorMessage;
                if (errorData.hint) {
                    console.warn('💡 [blogApi] Hint:', errorData.hint);
                }
            } catch (parseError) {
                const errorText = await response.text().catch(() => 'Unknown error');
                console.error(`❌ [blogApi] Like request failed (${statusCode}):`, errorText.substring(0, 200));
            }

            if (optimistic) {
                updateCachedLike(slug, unlike);
            }

            return {
                success: false,
                error: errorMessage,
                statusCode: statusCode
            };
        }

        let result: { success?: boolean; likes?: number | string | null } | null = null;
        try {
            const responseText = await response.text();

            if (!responseText || responseText.trim().length === 0) {
                console.warn('⚠️ [blogApi] Empty response from API, assuming success');
                updateCachedLike(slug, !unlike);
                return {
                    success: true,
                    likes: null
                };
            }

            result = JSON.parse(responseText) as { success?: boolean; likes?: number | string | null };
        } catch (parseError) {
            const error = parseError instanceof Error ? parseError : new Error(String(parseError));
            console.error('❌ [blogApi] Failed to parse response as JSON:', error);
            if (optimistic) {
                updateCachedLike(slug, unlike);
            }
            return {
                success: false,
                error: 'Failed to parse response',
                parseError: error.message
            };
        }

        if (result && (result.success !== false)) {
            const backendLikes = result.likes !== undefined && result.likes !== null
                ? parseInt(String(result.likes), 10)
                : null;
            updateCachedLike(slug, !unlike, backendLikes);
            return {
                success: true,
                likes: backendLikes,
                postId: slug
            };
        } else {
            if (optimistic) {
                updateCachedLike(slug, unlike);
            }
            return null;
        }
    } catch (error) {
        console.error('❌ [blogApi] Error liking blog post:', error);
        if (optimistic) {
            updateCachedLike(slug, unlike);
        }
        return null;
    }
}

/**
 * Holt alle gecachten Likes aus localStorage (Keying auf Slug).
 */
export function getCachedLikes(): CachedLikesStorage {
    try {
        const stored = storageHelpers.get(STORAGE_KEYS_BLOG.LIKES, {}) as CachedLikesStorage | unknown;
        return typeof stored === 'object' && stored !== null ? stored as CachedLikesStorage : {};
    } catch (error) {
        console.warn('⚠️ [blogApi] Error reading cached likes:', error);
        return {};
    }
}

/**
 * Like-Status eines Slugs aus dem Cache (oder null, wenn nie geliked).
 */
export function getCachedLike(slug: string): CachedLike | null {
    const cached = getCachedLikes()[slug];
    return cached || null;
}

/**
 * Aktualisiert gecachte Like-Information.
 * @param slug - Post-Slug
 * @param liked - Ob geliked
 * @param likes - Anzahl Likes vom Backend (optional, hat Priorität)
 */
export function updateCachedLike(slug: string, liked: boolean, likes: number | null = null): void {
    try {
        const cachedLikes = getCachedLikes();
        const newLikes = likes !== null && !isNaN(likes) && likes >= 0
            ? likes
            : Math.max(0, (cachedLikes[slug]?.likes || 0) + (liked ? 1 : -1));

        cachedLikes[slug] = {
            liked: liked,
            likes: Math.max(0, newLikes)
        };

        storageHelpers.set(STORAGE_KEYS_BLOG.LIKES, cachedLikes);
    } catch (error) {
        console.warn('⚠️ [blogApi] Error updating cached like:', error);
    }
}

/**
 * Findet den Featured Post (Post mit meisten Likes)
 * @param posts - Array von Posts
 * @returns Featured Post oder null
 */
export function getFeaturedPost(posts: BlogPost[] | null | undefined): BlogPost | null {
    if (!Array.isArray(posts) || posts.length === 0) return null;

    return posts.reduce((max, post) => {
        const maxLikes = max?.likes || 0;
        const postLikes = typeof post?.likes === 'number' ? post.likes : 0;
        return postLikes > maxLikes ? post : max;
    }, posts[0] || null);
}