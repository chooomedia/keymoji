// src/stores/blogLikesStore.ts
/**
 * Store für Blog-Likes. Keying auf Artikel-Slug (Paket P1, Entscheidung 5:
 * Likes bleiben, row_number-Keying entfällt).
 *
 * Datenquelle: localStorage-Cache (src/utils/blogApi.ts, Schlüssel
 * 'keymoji_blog_likes') plus Antwort des Like-Endpoints. Das Manifest enthält
 * keine Likes-Zählung; der Serverwert kommt ausschließlich aus der
 * Like-Antwort (result.likes).
 */

import { writable, derived, type Readable } from 'svelte/store';
import {
    getCachedLikes,
    likeBlogPost,
    updateCachedLike
} from '../utils/blogApi';

export interface LikeStatus {
    liked: boolean;
    likes: number;
}

export interface BlogLikesState {
    [slug: string]: LikeStatus;
}

export interface AddLikeResult {
    success: boolean;
    likes: number;
    liked: boolean;
    error?: string;
    statusCode?: number;
}

export interface BlogLikesStore {
    subscribe: (callback: (value: BlogLikesState) => void) => () => void;
    initialize: () => Promise<void>;
    updateLike: (slug: string, liked: boolean, serverLikes?: number | null) => void;
    addLike: (slug: string, optimistic?: boolean) => Promise<AddLikeResult>;
    getLikeStatus: (slug: string) => LikeStatus;
}

/**
 * Store für Blog-Likes
 * Struktur: { [slug]: { liked: boolean, likes: number } }
 */
function createBlogLikesStore(): BlogLikesStore {
    const { subscribe, set, update } = writable<BlogLikesState>({});
    let isInitialized = false;

    /**
     * Initialisiert den Store aus dem localStorage-Cache (einmalig).
     */
    async function initialize(): Promise<void> {
        if (isInitialized) return;
        try {
            const cached = getCachedLikes();
            const state: BlogLikesState = {};
            for (const [slug, value] of Object.entries(cached)) {
                state[slug] = {
                    liked: Boolean(value.liked),
                    likes: Math.max(0, Number(value.likes) || 0)
                };
            }
            set(state);
            isInitialized = true;
        } catch (error) {
            console.error('❌ [blogLikesStore] Error initializing:', error);
            set({});
            isInitialized = true;
        }
    }

    /**
     * Aktualisiert Like-Status für einen Artikel.
     * @param slug - Artikel-Slug
     * @param liked - Ob geliked
     * @param serverLikes - Anzahl Likes aus der Like-Antwort (hat Priorität)
     */
    function updateLike(slug: string, liked: boolean, serverLikes: number | null = null): void {
        update((state: BlogLikesState) => {
            const current = state[slug] || { liked: false, likes: 0 };
            const newLikes = serverLikes !== null && !isNaN(serverLikes) && serverLikes >= 0
                ? Math.max(current.likes, serverLikes)
                : liked ? current.likes + 1 : Math.max(0, current.likes - 1);

            return {
                ...state,
                [slug]: {
                    liked: liked,
                    likes: Math.max(0, newLikes)
                }
            };
        });
        updateCachedLike(slug, liked, serverLikes);
    }

    /**
     * Paket L (22.12.2026): Cache nach dem Store-Stand aufräumen. likeBlogPost
     * schreibt in einigen Zweigen (u. a. Erfolgs-Pfad und "Empty response")
     * selbst in den Cache; nach jeder Auflösung setzt syncCache den Cache exakt
     * auf den Store-Stand, damit State und Cache nie divergieren.
     */
    function syncCache(slug: string): void {
        const current = getLikeStatus(slug);
        updateCachedLike(slug, current.liked, current.likes);
    }

    /**
     * Like einen Artikel mit API-Call (KEIN Toggle: nur wenn noch nicht geliked).
     * @param slug - Artikel-Slug
     * @param optimistic - Optimistic update im Store (default: true). Der API-
     * Call läuft immer mit optimistic:false: der Cache gehört dem Store
     * (syncCache); doppelte Cache-Writes der API würden die Zählung
     * verfälschen.
     */
    async function addLike(slug: string, optimistic: boolean = true): Promise<AddLikeResult> {
        const current = getLikeStatus(slug);

        // Paket L (22.12.2026): nur der Liked-Status sperrt, nicht die Zählung.
        // Ein Cache-Eintrag mit likes > 0 und liked false (z. B. Serverwert aus
        // einer früheren Like-Antwort) ist likbar; der alte Guard
        // (`likes > 0`) hätte jeden solchen Like mit 'Already liked' abgewiesen.
        if (current.liked) {
            return {
                success: false,
                error: 'Already liked',
                likes: current.likes,
                liked: true
            };
        }

        if (optimistic) {
            // Inkrement statt max(current, 1): der Rollback unten subtrahiert
            // wieder exakt das optimistic increments.
            updateLike(slug, true, null);
        }

        try {
            const result = await likeBlogPost(slug, {
                optimistic: false,
                unlike: false
            });

            if (result && result.success) {
                const serverLikes = result.likes !== undefined && result.likes !== null
                    ? parseInt(String(result.likes), 10)
                    : null;
                updateLike(slug, true, serverLikes);
                syncCache(slug);

                return {
                    success: true,
                    likes: serverLikes !== null ? serverLikes : 1,
                    liked: true
                };
            }

            const errorMsg = result?.error || 'API call failed';
            const statusCode = result?.statusCode;

            if (statusCode === 404) {
                console.warn(
                    '⚠️ [blogLikesStore] Like webhook not available (404). Workflow may not be active.'
                );
            }

            if (optimistic) {
                updateLike(slug, false, null);
                syncCache(slug);
            }
            return {
                success: false,
                error: errorMsg,
                statusCode: statusCode,
                likes: current.likes,
                liked: false
            };
        } catch (error) {
            const err = error as Error;
            console.error('❌ [blogLikesStore] Error adding like:', error);
            if (optimistic) {
                updateLike(slug, false, null);
                syncCache(slug);
            }
            return {
                success: false,
                error: err.message || 'Unknown error',
                likes: current.likes,
                liked: false
            };
        }
    }

    /**
     * Holt Like-Status für einen Artikel (synchron aus dem Store).
     */
    function getLikeStatus(slug: string): LikeStatus {
        let currentState: BlogLikesState = {};
        const unsubscribe = subscribe((state: BlogLikesState) => {
            currentState = state;
        });
        unsubscribe();
        return currentState[slug] || { liked: false, likes: 0 };
    }

    return {
        subscribe,
        initialize,
        updateLike,
        addLike,
        getLikeStatus
    };
}

export const blogLikesStore = createBlogLikesStore();

// Für Unit-Tests (scripts/lib/blog-likes-store.test.js): eigene Instanz ohne
// Singleton-Zustand.
export { createBlogLikesStore };

/**
 * Derived Store für den Like-Status eines Artikels
 * @param slug - Artikel-Slug
 */
export function getPostLikes(slug: string): Readable<LikeStatus> {
    return derived(blogLikesStore, ($store: BlogLikesState) => {
        return $store[slug] || { liked: false, likes: 0 };
    });
}