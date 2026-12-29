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
//   install CTA   -> public/manifest.json (display: standalone), shown only
//                    where the browser install API exists (pwaInstallStore)
// - Analytics: sendAnalyticsEvent only sends with analytics consent since
//   PR #89; not claimed here until the analytics webhook works again.
// - FAQ questions and answers are NOT here: they come from
//   src/data/seoMeta.json so the visible FAQ matches the FAQPage JSON-LD.
// - Languages: text per language lives in src/data/i18n/home/<lang>.ts
//   (strings only, typed as HomeSectionsText so TypeScript enforces complete
//   translations). Structure (icons, scopes, images) is defined once below.
//   de-CH is derived from de (ß -> ss). tlh (Klingon) and sjn (Sindarin) are
//   approximate fan translations: technical terms stay English.

import af from './i18n/home/af';
import de from './i18n/home/de';
import en from './i18n/home/en';
import es from './i18n/home/es';
import fr from './i18n/home/fr';
import it from './i18n/home/it';
import ja from './i18n/home/ja';
import ko from './i18n/home/ko';
import nl from './i18n/home/nl';
import pl from './i18n/home/pl';
import ru from './i18n/home/ru';
import sjn from './i18n/home/sjn';
import tlh from './i18n/home/tlh';
import tr from './i18n/home/tr';

export type PrivacyScope = 'web' | 'ext';

export interface HomeStep {
    icon: string;
    title: string;
    body: string;
}

export interface PrivacyCard {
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

interface TextOnly {
    title: string;
    body: string;
}

// Strings only, one file per language in src/data/i18n/home/.
export interface HomeSectionsText {
    providers: HomeSectionsCopy['providers'];
    walkthrough: {
        heading: string;
        lead: string;
        linkLabel: string;
        steps: [TextOnly, TextOnly, TextOnly];
    };
    privacy: {
        heading: string;
        lead: string;
        scopeLabels: Record<PrivacyScope, string>;
        cards: [
            TextOnly,
            TextOnly,
            TextOnly,
            TextOnly
        ];
        policyLabel: string;
    };
    faq: HomeSectionsCopy['faq'];
    author: HomeSectionsCopy['author'];
    install: InstallCopy;
}

const STEP_ICONS = ['🔒', '✨', '✅'] as const;

// Order matches the cards in every text file: story mode (featured), created
// on your device, the extension sends nothing, no account needed.
const PRIVACY_CARD_META: Omit<PrivacyCard, 'title' | 'body'>[] = [
    {
        scopes: ['web'],
        featured: true,
        image: '/images/emoji-passwords/emoji-passwords-memorable-security-w960.webp'
    },
    {
        scopes: ['web', 'ext'],
        image: '/images/password-security/password-security-habits-shield-w960.webp'
    },
    {
        scopes: ['ext'],
        image: '/images/passkeys-2fa/passkeys-2fa-smartphone-authentication-w960.webp'
    },
    {
        scopes: ['web'],
        image: '/images/data-breaches/data-breaches-identity-protection-recovery-w960.webp'
    }
];

function buildCopy(text: HomeSectionsText): HomeSectionsCopy {
    return {
        ...text,
        walkthrough: {
            ...text.walkthrough,
            steps: text.walkthrough.steps.map((step, index) => ({
                icon: STEP_ICONS[index] ?? '',
                title: step.title,
                body: step.body
            }))
        },
        privacy: {
            ...text.privacy,
            cards: text.privacy.cards.map((card, index) => ({
                scopes: ['web'],
                ...PRIVACY_CARD_META[index],
                title: card.title,
                body: card.body
            }))
        }
    };
}

// Swiss German: same text as German, ß -> ss.
const deCH: HomeSectionsText = JSON.parse(JSON.stringify(de).replace(/ß/g, 'ss'));

const TEXT: Record<string, HomeSectionsText> = {
    en,
    de,
    'de-CH': deCH,
    af,
    es,
    fr,
    it,
    ja,
    ko,
    nl,
    pl,
    ru,
    tr,
    tlh,
    sjn
};

const COPY: Record<string, HomeSectionsCopy> = Object.fromEntries(
    Object.entries(TEXT).map(([lang, text]) => [lang, buildCopy(text)])
);

export const HOME_SECTIONS_LANGUAGES = Object.keys(TEXT);

const EN_COPY = buildCopy(en);

export function getHomeSectionsCopy(lang: string | null | undefined): HomeSectionsCopy {
    return (lang && COPY[lang]) || EN_COPY;
}
