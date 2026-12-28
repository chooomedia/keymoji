// src/data/emojiPasswordSites.ts
// Services that accepted emoji passwords in published tests (homepage logo
// marquee). Research 28.12.2026. Only sources from 2025 onward; older lists
// (2015-2019) are outdated and not used.
//
// Rules:
// - Every entry needs at least one source. Policies change: re-check sources
//   before adding claims, and remove an entry when a newer test contradicts it.
// - Excluded on purpose: Amazon (listed as accepting by Gadget Hacks 2025, but
//   src/extension/data/providerRules.json switches amazon.com/.de to the ASCII
//   passphrase fallback - contradiction, unbestätigt).
// - logo: brand logo file under public/images/providers/ (sources and
//   licenses per file in public/images/providers/SOURCES.txt). Trademarks
//   remain with their owners. Without logo the name is shown as text.

export interface SiteSource {
    publisher: string;
    url: string;
    published: string;
}

export interface EmojiPasswordSite {
    name: string;
    domain: string;
    logo?: string;
    sources: SiteSource[];
}

const KASPERSKY: SiteSource = {
    publisher: 'Kaspersky Daily',
    url: 'https://www.kaspersky.com/blog/how-to-use-emoji-in-passwords/49437/',
    published: '2025'
};

const GADGET_HACKS: SiteSource = {
    publisher: 'Gadget Hacks',
    url: 'https://www.gadgethacks.com/how-to/emoji-in-passwords/',
    published: '2025-03-07'
};

export const EMOJI_PASSWORD_SITES: EmojiPasswordSite[] = [
    { name: 'Dropbox', logo: '/images/providers/dropbox.svg', domain: 'dropbox.com', sources: [KASPERSKY, GADGET_HACKS] },
    { name: 'OpenAI (ChatGPT)', logo: '/images/providers/openai.svg', domain: 'openai.com', sources: [KASPERSKY, GADGET_HACKS] },
    { name: 'Canva', logo: '/images/providers/canva.svg', domain: 'canva.com', sources: [GADGET_HACKS] },
    { name: 'eBay', logo: '/images/providers/ebay.svg', domain: 'ebay.com', sources: [GADGET_HACKS] },
    { name: 'Facebook', logo: '/images/providers/facebook.svg', domain: 'facebook.com', sources: [GADGET_HACKS] },
    { name: 'Quora', logo: '/images/providers/quora.svg', domain: 'quora.com', sources: [GADGET_HACKS] },
    { name: 'Reddit', logo: '/images/providers/reddit.svg', domain: 'reddit.com', sources: [GADGET_HACKS] },
    { name: 'Spotify', logo: '/images/providers/spotify.svg', domain: 'spotify.com', sources: [GADGET_HACKS] },
    { name: 'Stack Overflow', logo: '/images/providers/stackoverflow.svg', domain: 'stackoverflow.com', sources: [GADGET_HACKS] },
    { name: 'X', logo: '/images/providers/x.svg', domain: 'x.com', sources: [GADGET_HACKS] }
];
