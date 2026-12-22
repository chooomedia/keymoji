// Regressionstest für die statische Blog-Index-Injection
// (scripts/generate-blog-static.js, Hotfix 21.12.2026 + Paket B 22.12.2026).
//
// Prüft gegen die echten content/posts: Die injizierte Liste enthält jeden
// freigegebenen Artikel als Link im #preload-content-Slot des Pre-Screens, die
// Prerender-Daten sind gültiges JSON mit allen Slugs, die alten Marker
// (#static-seo-content, #static-loading-screen) kommen nicht zurück.
// Idempotent: ein zweiter Lauf injiziert nichts.
'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { injectBlogIndexLists } = require('../generate-blog-static');
const { loadBuildablePosts } = require('./blog-content');
const { CRITICAL_CSS, renderPreloadScreen } = require('./preload-screen');

// Shell wie sie generate-static-routes.js für den Blog-Index erzeugt (Paket B):
// einziger Pre-Screen mit leerem Content-Slot.
function makeShellHtml() {
    return [
        '<!DOCTYPE html>',
        '<html lang="en">',
        '<head><title>Blog</title>',
        `<style>${CRITICAL_CSS}</style>`,
        '</head>',
        '<body>',
        '    <div id="app">',
        `        ${renderPreloadScreen('')}`,
        '    </div>',
        '    <script src="/static/js/app.js"></script>',
        '</body>',
        '</html>'
    ].join('\n');
}

function minimalManifest(posts) {
    return posts.map(post => ({
        slug: post.slug,
        language: 'en',
        updatedAt: post.dateModified || post.datePublished,
        title: post.title,
        description: post.description,
        excerpt: post.excerpt,
        datePublished: post.datePublished,
        dateModified: post.dateModified,
        category: post.category,
        cluster: post.cluster,
        type: post.type,
        tags: post.tags,
        image: post.image,
        author: post.author,
        readingTime: post.readingTime || 1
    }));
}

test('Blog-Index: alle Artikel als Links im Pre-Screen, Prerender-Daten vollständig', () => {
    const posts = loadBuildablePosts();
    assert.ok(posts.length > 0, 'content/posts enthält keine freigegebenen Artikel');

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'blog-index-'));
    fs.mkdirSync(path.join(tmpDir, 'blog'), { recursive: true });
    const indexPath = path.join(tmpDir, 'blog', 'index.html');
    fs.writeFileSync(indexPath, makeShellHtml());

    const injected = injectBlogIndexLists(tmpDir, posts, minimalManifest(posts));
    assert.strictEqual(injected, 1, 'Injection sollte genau einen Schritt melden');

    const html = fs.readFileSync(indexPath, 'utf8');

    // 1. Jeder Artikel als Link in der statischen Liste, im Pre-Screen-Slot.
    for (const post of posts) {
        assert.ok(
            html.includes(`<a href="/blog/${post.slug}/"`),
            `Link für ${post.slug} fehlt in der statischen Liste`
        );
    }
    assert.ok(html.includes('id="preload-content"'), 'Pre-Screen-Slot fehlt');
    assert.ok(
        html.includes('<ul class="km-plain">'),
        'Artikelliste im Pre-Screen-Slot fehlt'
    );
    // Paket B: die alten Marker dürfen nicht zurückkehren.
    assert.ok(!html.includes('id="static-seo-content"'), 'alter Fakten-Block-Marker taucht auf');
    assert.ok(
        !html.includes('id="static-loading-screen"'),
        'alter Shell-Spinner-Marker taucht auf'
    );

    // 2. Prerender-Daten: gültiges JSON mit allen Slugs.
    const prerenderMatch = html.match(
        /<script type="application\/json" id="blog-prerender">([\s\S]*?)<\/script>/
    );
    assert.ok(prerenderMatch, 'Prerender-Daten-Block fehlt');
    const prerenderData = JSON.parse(prerenderMatch[1].replace(/\\u003c/g, '<'));
    assert.ok(Array.isArray(prerenderData), 'Prerender-Daten sind kein Array');
    for (const post of posts) {
        assert.ok(
            prerenderData.some(entry => entry.slug === post.slug),
            `Prerender-Eintrag für ${post.slug} fehlt`
        );
    }

    // Externe Scripts bleiben unangetastet.
    assert.ok(html.includes('<script src="/static/js/app.js"></script>'), 'externes Script verloren');
});

test('Blog-Index-Injection ist idempotent', () => {
    const posts = loadBuildablePosts();
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'blog-index-'));
    fs.mkdirSync(path.join(tmpDir, 'blog'), { recursive: true });
    const indexPath = path.join(tmpDir, 'blog', 'index.html');
    fs.writeFileSync(indexPath, makeShellHtml());

    const first = injectBlogIndexLists(tmpDir, posts, minimalManifest(posts));
    const second = injectBlogIndexLists(tmpDir, posts, minimalManifest(posts));
    assert.strictEqual(first, 1);
    assert.strictEqual(second, 0, 'zweiter Lauf sollte überspringen');
    const html = fs.readFileSync(indexPath, 'utf8');
    assert.strictEqual(
        html.split('id="preload-content"').length - 1,
        1,
        'Pre-Screen-Slot wurde doppelt befüllt'
    );
    assert.strictEqual(
        html.split('id="blog-prerender"').length - 1,
        1,
        'Prerender-Block wurde doppelt injiziert'
    );
});