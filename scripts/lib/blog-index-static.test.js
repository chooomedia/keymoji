// Regressionstest für die statische Blog-Index-Injection
// (scripts/generate-blog-static.js, Hotfix 21.12.2026 Punkt 3+5).
//
// Prüft gegen die echten content/posts: Die injizierte Liste enthält jeden
// freigegebenen Artikel als Link, die Prerender-Daten sind gültiges JSON mit
// allen Slugs, der "Loading Blog..."-Screen ist ausgeblendet und der
// Blog-noscript-Fallback entfernt. Idempotent: ein zweiter Lauf injiziert
// nichts.
'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { injectBlogIndexLists } = require('../generate-blog-static');
const { loadBuildablePosts } = require('./blog-content');

function makeShellHtml() {
    return [
        '<!DOCTYPE html>',
        '<html lang="en">',
        '<head><title>Blog</title></head>',
        '<body>',
        '    <div id="app">',
        '        <noscript>',
        '            <div style="text-align: center; padding: 2rem;">',
        '                <p>Please enable JavaScript to view the blog.</p>',
        '            </div>',
        '        </noscript>',
        '        <div id="static-loading-screen" style="display: flex; justify-content: center; align-items: center; min-height: 100vh;">',
        '            <p>Loading Blog...</p>',
        '        </div>',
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

test('Blog-Index: alle Artikel als Links, Prerender-Daten, Loading/noscript weg', () => {
    const posts = loadBuildablePosts();
    assert.ok(posts.length > 0, 'content/posts enthält keine freigegebenen Artikel');

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'blog-index-'));
    fs.mkdirSync(path.join(tmpDir, 'blog'), { recursive: true });
    const indexPath = path.join(tmpDir, 'blog', 'index.html');
    fs.writeFileSync(indexPath, makeShellHtml());

    const injected = injectBlogIndexLists(tmpDir, posts, minimalManifest(posts));
    assert.strictEqual(injected, 1, 'Injection sollte genau einen Schritt melden');

    const html = fs.readFileSync(indexPath, 'utf8');

    // 1. Jeder Artikel als Link in der statischen Liste.
    for (const post of posts) {
        assert.ok(
            html.includes(`<a href="/blog/${post.slug}/"`),
            `Link für ${post.slug} fehlt in der statischen Liste`
        );
    }
    assert.ok(html.includes('id="static-seo-content"'), 'statischer Content-Sektor fehlt');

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

    // 3. Loading-Screen ausgeblendet, Blog-noscript entfernt.
    assert.ok(
        html.includes('id="static-loading-screen" style="display: none;'),
        'Loading-Screen ist nicht ausgeblendet'
    );
    assert.ok(
        !html.includes('Please enable JavaScript to view the blog'),
        'Blog-noscript-Fallback wurde nicht entfernt'
    );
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
        html.split('id="static-seo-content"').length - 1,
        1,
        'statischer Content wurde doppelt injiziert'
    );
    assert.strictEqual(
        html.split('id="blog-prerender"').length - 1,
        1,
        'Prerender-Block wurde doppelt injiziert'
    );
});