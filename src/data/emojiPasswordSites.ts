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
// - logo: path of the ORIGINAL logo file under public/ (official brand asset,
//   supplied by the site owner of keymoji.wtf). Without logo the name is shown.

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
    { name: 'Dropbox', domain: 'dropbox.com', sources: [KASPERSKY, GADGET_HACKS] },
    { name: 'OpenAI (ChatGPT)', domain: 'openai.com', sources: [KASPERSKY, GADGET_HACKS] },
    { name: 'Canva', domain: 'canva.com', sources: [GADGET_HACKS] },
    { name: 'eBay', domain: 'ebay.com', sources: [GADGET_HACKS] },
    { name: 'Facebook', domain: 'facebook.com', sources: [GADGET_HACKS] },
    { name: 'Quora', domain: 'quora.com', sources: [GADGET_HACKS] },
    { name: 'Reddit', domain: 'reddit.com', sources: [GADGET_HACKS] },
    { name: 'Spotify', domain: 'spotify.com', sources: [GADGET_HACKS] },
    { name: 'Stack Overflow', domain: 'stackoverflow.com', sources: [GADGET_HACKS] },
    { name: 'X', domain: 'x.com', sources: [GADGET_HACKS] }
];
