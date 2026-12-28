// src/data/homeSections.ts
// Copy for the wide homepage sections below the generator (mockup 28.12.2026:
// logo marquee, walk-through, privacy, editorial FAQ, PWA install CTA).
//
// Rules:
// - No invented facts. Every claim maps to code or data in this repo:
//   logo marquee  -> src/data/emojiPasswordSites.ts (sources per site),
//                    fallback sentence -> src/extension/data/providerRules.json
//   walk-through  -> src/extension/content/contentScript.ts (closed Shadow DOM
//                    trigger, masked reveal), providerRules + policy fallback
//   privacy       -> random mode: src/utils/secureRandom.ts (Web Crypto,
//                    rejection sampling), used by EmojiDisplay getRandomEmojis
//                    extension: no fetch/XHR/sendBeacon in src/extension,
//                    permissions in src/extension/static/manifest.json
//                    no account: src/config/limits.js (GUEST 5 per day,
//                    FREE 10; stories need a free account, FREE_STORIES 5)
//                    story mode: src/utils/storyModeAI.ts (Apertus via the
//                    /api/story proxy, or the user's own key kept locally)
//   install CTA   -> public/manifest.json (display: standalone)
// - Analytics is NOT mentioned on purpose: sendAnalyticsEvent had no consent
//   check (fix in PR #89), so no consent claim before that is merged.
// - FAQ questions and answers are NOT here: they come from
//   src/data/seoMeta.json so the visible FAQ matches the FAQPage JSON-LD.
// - Languages: en, de, de-CH. Every other language falls back to en.

export type PrivacyScope = 'web' | 'ext';

export interface HomeStep {
    icon: string;
    title: string;
    body: string;
}

export interface PrivacyCard {
    icon: string;
    title: string;
    body: string;
    scopes: PrivacyScope[];
    featured?: boolean;
    // Background illustration (blog hero images, built by scripts/lib/images.js).
    image?: string;
}

export interface InstallCopy {
    heading: string;
    body: string;
    button: string;
    installed: string;
    iosHint: string;
    macSafariHint: string;
    fallbackHint: string;
    dismissed: string;
}

export interface HomeSectionsCopy {
    providers: { heading: string; lead: string; listLabel: string };
    walkthrough: { heading: string; lead: string; steps: HomeStep[]; linkLabel: string };
    privacy: {
        heading: string;
        lead: string;
        cards: PrivacyCard[];
        scopeLabels: Record<PrivacyScope, string>;
        policyLabel: string;
    };
    faq: { heading: string };
    author: { label: string; profileLabel: string };
    install: InstallCopy;
}

const en: HomeSectionsCopy = {
    providers: {
        heading: 'Where emoji passwords work',
        lead: 'These services accepted emoji passwords in published tests. Where a site blocks emojis, the Keymoji extension switches to a hyphenated ASCII passphrase automatically.',
        listLabel: 'Services that accept emoji passwords'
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
        heading: 'Your password stays with you',
        lead: 'What happens to your data, in plain words.',
        scopeLabels: { web: 'Web app', ext: 'Extension' },
        cards: [
            {
                icon: '📖',
                title: 'Story mode: a memory becomes your password',
                body: 'Write a sentence you will never forget, Keymoji turns it into an emoji password. It only runs when you switch it on, and your story is sent only to the AI you pick: Swiss Apertus via Keymoji, or your own key. With a free account: 5 stories a day.',
                scopes: ['web'],
                featured: true,
                image: '/images/emoji-passwords/emoji-passwords-memorable-security-w960.webp'
            },
            {
                icon: '🎲',
                title: 'Created on your device',
                body: 'Random passwords come from the Web Crypto API in your browser, evenly distributed. No server is involved.',
                scopes: ['web', 'ext'],
                image: '/images/password-security/password-security-habits-shield-w960.webp'
            },
            {
                icon: '📡',
                title: 'The extension sends nothing',
                body: 'Zero network requests, only storage, clipboardWrite and activeTab permissions on Manifest V3.',
                scopes: ['ext'],
                image: '/images/passkeys-2fa/passkeys-2fa-smartphone-authentication-w960.webp'
            },
            {
                icon: '🙌',
                title: 'No account needed',
                body: 'Create up to 5 passwords a day without signing up. No account means no profile stored with us.',
                scopes: ['web'],
                image: '/images/data-breaches/data-breaches-identity-protection-recovery-w960.webp'
            }
        ],
        policyLabel: 'Read the privacy policy'
    },
    faq: { heading: 'Frequently asked questions' },
    author: { label: 'Built by', profileLabel: 'About the author' },
    install: {
        heading: 'Keymoji as an app',
        body: 'Install the web app on your phone, tablet or computer: its own icon, its own window, one tap away.',
        button: 'Install app',
        installed: 'Keymoji is installed on this device ✓',
        iosHint: 'In Safari, tap Share ⬆️, then "Add to Home Screen".',
        macSafariHint: 'In Safari, choose File > "Add to Dock".',
        fallbackHint: 'Open your browser menu and choose "Install app" or "Add to Home screen".',
        dismissed: 'No problem. You can install Keymoji any time from here.'
    }
};

const de: HomeSectionsCopy = {
    providers: {
        heading: 'Hier funktionieren Emoji-Passwörter',
        lead: 'Diese Dienste haben Emoji-Passwörter in veröffentlichten Tests akzeptiert. Blockiert eine Website Emojis, wechselt die Keymoji-Extension automatisch zu einer ASCII-Passphrase mit Bindestrichen.',
        listLabel: 'Dienste, die Emoji-Passwörter akzeptieren'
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
        heading: 'Dein Passwort bleibt bei dir',
        lead: 'Was mit deinen Daten passiert, in klaren Worten.',
        scopeLabels: { web: 'Web-App', ext: 'Extension' },
        cards: [
            {
                icon: '📖',
                title: 'Story-Modus: aus einer Erinnerung wird dein Passwort',
                body: 'Schreib einen Satz, den du nie vergisst, Keymoji macht daraus ein Emoji-Passwort. Er läuft nur, wenn du ihn einschaltest, und deine Story geht nur an die KI deiner Wahl: Swiss Apertus über Keymoji oder dein eigener Key. Mit kostenlosem Konto: 5 Storys pro Tag.',
                scopes: ['web'],
                featured: true,
                image: '/images/emoji-passwords/emoji-passwords-memorable-security-w960.webp'
            },
            {
                icon: '🎲',
                title: 'Auf deinem Gerät erzeugt',
                body: 'Zufällige Passwörter entstehen mit der Web Crypto API in deinem Browser, gleichmäßig verteilt. Kein Server ist beteiligt.',
                scopes: ['web', 'ext'],
                image: '/images/password-security/password-security-habits-shield-w960.webp'
            },
            {
                icon: '📡',
                title: 'Die Extension sendet nichts',
                body: 'Null Netzwerkanfragen, nur die Berechtigungen storage, clipboardWrite und activeTab auf Manifest V3.',
                scopes: ['ext'],
                image: '/images/passkeys-2fa/passkeys-2fa-smartphone-authentication-w960.webp'
            },
            {
                icon: '🙌',
                title: 'Kein Konto nötig',
                body: 'Erstelle bis zu 5 Passwörter pro Tag ohne Anmeldung. Ohne Konto speichern wir kein Profil von dir.',
                scopes: ['web'],
                image: '/images/data-breaches/data-breaches-identity-protection-recovery-w960.webp'
            }
        ],
        policyLabel: 'Datenschutzerklärung lesen'
    },
    faq: { heading: 'Häufige Fragen' },
    author: { label: 'Entwickelt von', profileLabel: 'Über den Autor' },
    install: {
        heading: 'Keymoji als App',
        body: 'Installiere die Web-App auf Handy, Tablet oder Computer: eigenes Icon, eigenes Fenster, einen Tipp entfernt.',
        button: 'App installieren',
        installed: 'Keymoji ist auf diesem Gerät installiert ✓',
        iosHint: 'Tippe in Safari auf Teilen ⬆️ und dann auf „Zum Home-Bildschirm“.',
        macSafariHint: 'Wähle in Safari Ablage > „Zum Dock hinzufügen“.',
        fallbackHint: 'Öffne das Browser-Menü und wähle „App installieren“ oder „Zum Startbildschirm hinzufügen“.',
        dismissed: 'Kein Problem. Du kannst Keymoji jederzeit hier installieren.'
    }
};

// Swiss German: same copy, ß -> ss.
const deCH: HomeSectionsCopy = JSON.parse(JSON.stringify(de).replace(/ß/g, 'ss'));

const COPY: Record<string, HomeSectionsCopy> = { en, de, 'de-CH': deCH };

export function getHomeSectionsCopy(lang: string | null | undefined): HomeSectionsCopy {
    return (lang && COPY[lang]) || en;
}
