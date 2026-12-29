// Document <title> for a blog article. The H1 is the article title, so the
// <title> gets a brand suffix to differ from it (SE Ranking 29.12.2026:
// "Identical Title and H1 tags"), as long as it stays within 65 characters.
// CommonJS on purpose: shared by scripts/generate-blog-static.js (Node) and
// src/components/Features/BlogPost.svelte (webpack), like seoFacts.js.

const BLOG_TITLE_SUFFIX = ' - Keymoji Blog';
const MAX_TITLE_LENGTH = 65;

function blogDocumentTitle(title) {
    const base = String(title || '').trim();
    if (!base) return 'Keymoji Blog';
    const withSuffix = `${base}${BLOG_TITLE_SUFFIX}`;
    return withSuffix.length <= MAX_TITLE_LENGTH ? withSuffix : base;
}

module.exports = { blogDocumentTitle, BLOG_TITLE_SUFFIX, MAX_TITLE_LENGTH };
