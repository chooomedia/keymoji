// Canonical URL formatting, dependency-free so it can be unit-tested in Node
// (scripts/lib/canonical.test.js). Matches the static shells
// (scripts/generate-static-routes.js): absolute https://keymoji.wtf URL,
// trailing slash on directory paths, no query string or fragment.

const SITE_ORIGIN = 'https://keymoji.wtf';

export function formatCanonicalUrl(url: string | null | undefined): string {
    if (!url) return '';

    const absolute = /^https?:\/\//.test(url)
        ? url
        : `${SITE_ORIGIN}${url.startsWith('/') ? url : `/${url}`}`;

    let parsed: URL;
    try {
        parsed = new URL(absolute);
    } catch {
        return absolute;
    }

    // Only the last path segment decides whether this is a file (has a dot);
    // the host always contains one, which used to block the slash everywhere.
    let path = parsed.pathname;
    const lastSegment = path.split('/').pop() ?? '';
    if (!path.endsWith('/') && !lastSegment.includes('.')) {
        path = `${path}/`;
    }

    return `${parsed.origin}${path}`;
}
