// src/data/homeSections.ts
// Copy for the wide homepage sections below the generator (mockup 28.12.2026:
// provider fallback row, walk-through, privacy badges, editorial FAQ, CTA).
//
// Rules:
// - No invented facts. Every claim maps to code or data in this repo:
//   logo marquee  -> src/data/emojiPasswordSites.ts (sources per site),
//                    fallback sentence -> src/extension/data/providerRules.json
//   walk-through  -> src/extension/content/contentScript.ts (closed Shadow DOM
//                    trigger, masked reveal), providerRules + policy fallback
//   cta           -> web app on this page, 15 language files in src/data/languages/
//   privacy       -> src/utils/secureRandom.ts (crypto.getRandomValues),
//                    src/extension/static/manifest.json (MV3, permissions),
//                    src/data/extensionLanding.json (privacyGuarantees)
// - FAQ questions and answers are NOT here: they come from
//   src/data/seoMeta.json so the visible FAQ matches the FAQPage JSON-LD.
// - Languages: en, de, de-CH. Every other language falls back to en.

export interface HomeStep {
    icon: string;
    title: string;
    body: string;
}

export interface HomeBadge {
    icon: string;
    title: string;
    body: string;
}

export interface HomeSectionsCopy {
    providers: { heading: string; lead: string; listLabel: string; pause: string; play: string };
    walkthrough: { heading: string; lead: string; steps: HomeStep[]; linkLabel: string };
    privacy: {
        heading: string;
        lead: string;
        badges: HomeBadge[];
        policyLabel: string;
    };
    faq: { heading: string };
    author: { label: string; profileLabel: string };
    cta: { heading: string; body: string; button: string };
}

const en: HomeSectionsCopy = {
    providers: {
        heading: 'Where emoji passwords work',
        lead: 'These services accepted emoji passwords in published tests. Where a site blocks emojis, the Keymoji extension switches to a hyphenated ASCII passphrase automatically.',
        listLabel: 'Services that accept emoji passwords',
        pause: 'Pause logo animation',
        play: 'Play logo animation'
    },
    walkthrough: {
        heading: 'How the extension works in your password field',
        lead: 'Three steps, all inside your browser.',
        linkLabel: 'Explore the browser extension',
        steps: [
            {
                icon: '🔒',
                title: 'Open any password field',
                body: 'A small Keymoji trigger appears inside the field, isolated in a closed Shadow DOM.'
            },
            {
                icon: '✨',
                title: 'Generate with one click',
                body: 'The password is filled in as masked dots. Click to reveal it, it hides again on blur or reset.'
            },
            {
                icon: '✅',
                title: 'Matches the site rules',
                body: 'If a site limits length or blocks emojis, Keymoji switches to a fitting ASCII passphrase.'
            }
        ]
    },
    privacy: {
        heading: 'Privacy by design',
        lead: 'The extension keeps generated passwords on your device.',
        badges: [
            {
                icon: '🎲',
                title: 'Web Crypto',
                body: 'Generated locally with crypto.getRandomValues and unbiased sampling.'
            },
            {
                icon: '🧩',
                title: 'Manifest V3',
                body: 'Only storage, clipboardWrite and activeTab permissions.'
            },
            {
                icon: '📡',
                title: 'Zero network calls',
                body: 'The extension sends no analytics, no sync, no API lookups.'
            },
            {
                icon: '🗝️',
                title: 'No password storage',
                body: 'Generated passwords live only in memory, never saved.'
            }
        ],
        policyLabel: 'Read the privacy policy'
    },
    faq: { heading: 'Frequently asked questions' },
    author: { label: 'Built by', profileLabel: 'About the author' },
    cta: {
        heading: 'Keymoji for every password',
        body: 'Create a memorable emoji password right here in the web app, in 15 languages. Nothing to install.',
        button: 'Create a password'
    }
};

const de: HomeSectionsCopy = {
    providers: {
        heading: 'Hier funktionieren Emoji-Passwörter',
        lead: 'Diese Dienste haben Emoji-Passwörter in veröffentlichten Tests akzeptiert. Blockiert eine Website Emojis, wechselt die Keymoji-Extension automatisch zu einer ASCII-Passphrase mit Bindestrichen.',
        listLabel: 'Dienste, die Emoji-Passwörter akzeptieren',
        pause: 'Logo-Animation anhalten',
        play: 'Logo-Animation abspielen'
    },
    walkthrough: {
        heading: 'So arbeitet die Extension im Passwortfeld',
        lead: 'Drei Schritte, alles in deinem Browser.',
        linkLabel: 'Browser-Extension ansehen',
        steps: [
            {
                icon: '🔒',
                title: 'Passwortfeld öffnen',
                body: 'Im Feld erscheint ein kleiner Keymoji-Auslöser, abgeschirmt in einem geschlossenen Shadow DOM.'
            },
            {
                icon: '✨',
                title: 'Mit einem Klick erzeugen',
                body: 'Das Passwort wird als Punkte eingetragen. Ein Klick zeigt es an, beim Verlassen des Felds wird es wieder verborgen.'
            },
            {
                icon: '✅',
                title: 'Passt zu den Regeln der Website',
                body: 'Begrenzt eine Seite die Länge oder blockiert Emojis, wechselt Keymoji zu einer passenden ASCII-Passphrase.'
            }
        ]
    },
    privacy: {
        heading: 'Datenschutz ab Werk',
        lead: 'Die Extension behält erzeugte Passwörter auf deinem Gerät.',
        badges: [
            {
                icon: '🎲',
                title: 'Web Crypto',
                body: 'Lokal erzeugt mit crypto.getRandomValues und unverzerrter Auswahl.'
            },
            {
                icon: '🧩',
                title: 'Manifest V3',
                body: 'Nur die Berechtigungen storage, clipboardWrite und activeTab.'
            },
            {
                icon: '📡',
                title: 'Null Netzwerkaufrufe',
                body: 'Die Extension sendet keine Analytics, keinen Sync, keine API-Abfragen.'
            },
            {
                icon: '🗝️',
                title: 'Keine Passwort-Speicherung',
                body: 'Erzeugte Passwörter liegen nur im Arbeitsspeicher, nie gespeichert.'
            }
        ],
        policyLabel: 'Datenschutzerklärung lesen'
    },
    faq: { heading: 'Häufige Fragen' },
    author: { label: 'Entwickelt von', profileLabel: 'Über den Autor' },
    cta: {
        heading: 'Keymoji für jedes Passwort',
        body: 'Erstelle ein merkbares Emoji-Passwort direkt hier in der Web-App, in 15 Sprachen. Ohne Installation.',
        button: 'Passwort erstellen'
    }
};

// Swiss German: same copy, ß -> ss.
const deCH: HomeSectionsCopy = JSON.parse(JSON.stringify(de).replace(/ß/g, 'ss'));

const COPY: Record<string, HomeSectionsCopy> = { en, de, 'de-CH': deCH };

export function getHomeSectionsCopy(lang: string | null | undefined): HomeSectionsCopy {
    return (lang && COPY[lang]) || en;
}
