// Browser logos served from our own origin (public/images/browsers/, sources
// and licence in that folder). Shared by the extension promo modal and the
// debug modal so no component hotlinks external images, which the enforced
// CSP (img-src 'self' data:) would block.
export const BROWSER_ICONS = {
    chrome: '/images/browsers/chrome.svg',
    edge: '/images/browsers/edge.svg',
    firefox: '/images/browsers/firefox.svg',
    brave: '/images/browsers/brave.svg'
} as const;

export type BrowserIconKey = keyof typeof BROWSER_ICONS;
