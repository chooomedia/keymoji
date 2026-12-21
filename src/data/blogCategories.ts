// src/data/blogCategories.ts
// Feste Kategorien- und Tag-Liste für den Blog (Paket C der Blog-Neuaufstellung,
// 21.12.2026). Keine Freitexte: Artikel ordnen sich genau einer Kategorie
// (gleichzeitig ein Cluster) und 2-5 Tags aus dieser Liste zu.
//
// Quelle der Wahrheit für:
// - BlogGrid-Kategorie-Filter (src/components/Features/BlogGrid.svelte)
// - Cluster-Zuordnung und Pillar-Links (src/data/blogPillars.ts)
// - Build-Zeit: verwandte Artikel-Auswahl (scripts/generate-blog-static.js)
// - Künftige Sheet-Spalten "category"/"cluster"/"tags" (Paket F, Docs)
//
// Die Blog-Inhalte sind Englisch-only (Kuratierungs-Entscheidung 21.12.2026);
// Labels und Tags sind deshalb Englisch.

/** Eine feste Blog-Kategorie. Jede Kategorie ist genau ein Themen-Cluster mit
 *  einer Pillar-Seite unter /blog/<pillarSlug>/. */
export interface BlogCategory {
    /** Slug der Kategorie, gleichzeitig Cluster-Slug (z. B. "password-security"). */
    slug: string;
    /** Anzeigename (Englisch, da der Blog Englisch-only ist). */
    label: string;
    /** Pillar-Seite des Clusters, ohne trailing slash-Pflicht: "/blog/<pillarSlug>/". */
    pillarSlug: string;
    /** Ein Satz für Filter-UI und Metadaten. */
    description: string;
}

/** Die vier festen Cluster (Entscheidung im Blog-Neuaufstellungs-Plan,
 *  Pillar-URLs unter /blog/<cluster>/). */
export const BLOG_CATEGORIES: readonly BlogCategory[] = [
    {
        slug: 'password-security',
        label: 'Password Security',
        pillarSlug: 'password-security',
        description: 'Password fundamentals, password managers and safe habits.'
    },
    {
        slug: 'emoji-passwords',
        label: 'Emoji Passwords',
        pillarSlug: 'emoji-passwords',
        description: 'Memorable emoji passwords and passphrase strategies.'
    },
    {
        slug: 'passkeys-2fa',
        label: 'Passkeys & 2FA',
        pillarSlug: 'passkeys-2fa',
        description: 'Passkeys, two-factor authentication and login security.'
    },
    {
        slug: 'data-breaches',
        label: 'Data Breaches',
        pillarSlug: 'data-breaches',
        description: 'What to do after a breach and how to protect your identity.'
    }
] as const;

/** Feste Tag-Liste (Startaufstellung; Erweiterung nur hier, nicht in Artikeln
 *  als Freitext). */
export const BLOG_TAGS: readonly string[] = [
    'passkeys',
    '2fa',
    'password-manager',
    'breaches',
    'privacy',
    'swiss-ai'
] as const;

const CATEGORY_SLUGS = new Set(BLOG_CATEGORIES.map((category) => category.slug));
const PILLAR_SLUGS = new Set(BLOG_CATEGORIES.map((category) => category.pillarSlug));
const TAG_SET = new Set(BLOG_TAGS);

/** True, wenn der Slug einer der vier Cluster/Pillar-Slugs ist. Der Router
 *  damit /blog/<cluster>/ die Pillar-Seite statt der Artikel-Ansicht rendert. */
export function isClusterSlug(slug: string): boolean {
    return CATEGORY_SLUGS.has(slug) || PILLAR_SLUGS.has(slug);
}

/** Kategorie zum Slug oder undefined (ungültige Freitexte werden abgelehnt). */
export function getCategory(slug: string): BlogCategory | undefined {
    return BLOG_CATEGORIES.find((category) => category.slug === slug);
}

/** True, wenn der Tag in der festen Tag-Liste steht. */
export function isKnownTag(tag: string): boolean {
    return TAG_SET.has(tag);
}

/** Pillar-URL einer Kategorie (mit trailing slash, wie alle Routen). Nimmt
 *  bewusst nur {pillarSlug} an, damit Aufrufer ohne volle Kategorieobjekte
 *  (z. B. andere Pillars) dieselbe Funktion nutzen können. */
export function pillarUrl(category: { pillarSlug: string }): string {
    return `/blog/${category.pillarSlug}/`;
}