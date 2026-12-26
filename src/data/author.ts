// src/data/author.ts
// Zentrale Autor-Quelle (Paket D der Blog-Neuaufstellung, 21.12.2026).
// Verwendet von: src/utils/seo.ts (BlogPosting- und Basis-Schema),
// src/components/Features/AuthorPage.svelte, src/widgets/FooterInfo.svelte
// und den Build-Skripten (scripts/lib/author-data.js liest das Objekt-Literal).
//
// Regeln:
// - Keine erfundenen Fakten: jobTitle und Bio nur belastbare Angaben.
// - Das Objekt-Literal bleibt frei von TypeScript-Syntax innerhalb der
//   geschweiften Klammern (Build-Skripte extrahieren es per Klammer-Matching).
// - Englisch-only-Kontext (Blog): Angaben auf Englisch.

export const AUTHOR = {
    name: 'Christopher Matt',
    jobTitle: 'Frontend Developer & Creator',
    // Interne Autorenseite (statische Shell + SPA-Route, Englisch-only wie der Blog)
    url: '/author/christopher-matt/',
    // Echtes Foto (500x500 px, public/images/...), Alt-Text für die Seite
    image: '/images/chris-matt-keymoji-creator-frontend-developer.png',
    imageAlt: 'Christopher Matt, creator of Keymoji',
    linkedin: 'https://www.linkedin.com/in/chooomedia/',
    sameAs: ['https://www.linkedin.com/in/chooomedia/', 'https://keymoji.wtf'],
    // Kurze Meta-Description (<= 155 Zeichen) für Autorenseite
    metaDescription:
        'Christopher Matt is a Switzerland-based frontend developer (JavaScript, Svelte, PHP) and creator of Keymoji, a local emoji password generator.',
    // Kurze Bio für Autorenseite und Schema (nur belastbare Angaben)
    bio: [
        'Christopher Matt is the creator of Keymoji, an emoji password generator built as a progressive web app with Svelte. He works as a frontend developer (JavaScript, Svelte, PHP) and is based in Switzerland.',
        'Keymoji exists because memorable passwords and strong passwords do not have to be opposites: emoji sequences can be long, unique per account, and easy to recall.'
    ]
} as const;

/** Absolute URL der Autorenseite (für Schema und og-Tags). */
export const AUTHOR_PAGE_URL = 'https://keymoji.wtf/author/christopher-matt/';

/** Absolute URL des Autorenfotos (für Schema und Shell). */
export const AUTHOR_IMAGE_URL =
    'https://keymoji.wtf/images/chris-matt-keymoji-creator-frontend-developer.png';