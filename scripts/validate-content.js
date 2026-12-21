#!/usr/bin/env node
// scripts/validate-content.js
// Content-Vertrag-Check für die n8n-Draft-PR-Pipeline (CI: .github/workflows/content.yml).
// Regeln: docs/BLOG-CONTENT-PIPELINE.md (Vertragstabelle).
//
// Modi:
//   node scripts/validate-content.js                 -> alle Posts: allgemeine Regeln +
//                                                        Publizierungsregeln für alle published-Posts
//   node scripts/validate-content.js --files a.md b.md
//                                                     -> wie oben, aber Publizierungsregeln
//                                                        nur für die gelisteten Dateien
//                                                        (PR-Diff; leere Liste = nur allgemeine Regeln)
//
// Allgemeine Regeln (gelten für jeden Post, Draft und published):
//   slug-Format + slug == Dateiname, description <= 155, cluster/category in der
//   BLOG_CATEGORIES-Enum, author == Autoren-Slug aus src/data/author.ts,
//   sources nicht leer und jeder Eintrag enthält eine https://-URL.
//
// Publizierungsregeln (nur status: published):
//   image.src nicht leer + Datei existiert unter content/images/, alt nicht leer,
//   sources >= 2.

const fs = require('fs');
const path = require('path');

const {
    loadPosts,
    isPublished,
    SLUG_RE,
    CONTENT_DIR
} = require('./lib/blog-content');
const { extractArrayLiteral } = require('./lib/ts-literal');
const { loadAuthor } = require('./lib/author-data');

const DESCRIPTION_MAX = 155;
const HTTPS_RE = /https:\/\//;

function parseArgs(argv) {
    const filesIdx = argv.indexOf('--files');
    if (filesIdx === -1) return { changedMode: false, files: [] };
    return {
        changedMode: true,
        files: argv.slice(filesIdx + 1).filter((a) => !a.startsWith('--'))
    };
}

function loadClusterSlugs() {
    const src = fs.readFileSync(
        path.join(__dirname, '..', 'src', 'data', 'blogCategories.ts'),
        'utf8'
    );
    const literal = extractArrayLiteral(
        src,
        'export const BLOG_CATEGORIES',
        'BLOG_CATEGORIES'
    );
    // Wie author-data.js: Objekt-/Array-Literal aus Repo-Quelle per eval laden.
    return eval('(' + literal + ')').map((entry) => entry.slug);
}

function authorSlug() {
    const author = loadAuthor();
    return String(author.url || '')
        .replace(/\/+$/, '')
        .split('/')
        .pop();
}

function validateGeneral(post, clusters, expectedAuthor, errors) {
    const file = post.file;
    if (!SLUG_RE.test(post.slug)) {
        errors.push(
            `${file}: slug "${post.slug || '(leer)'}" verletzt das Slug-Format (kleinbuchstaben, ziffern, bindestriche)`
        );
    }
    if (post.slug !== post.fileSlug) {
        errors.push(
            `${file}: slug "${post.slug}" stimmt nicht mit dem Dateinamen "${post.fileSlug}.md" überein`
        );
    }
    if (post.description.length > DESCRIPTION_MAX) {
        errors.push(
            `${file}: description ist ${post.description.length} Zeichen (max. ${DESCRIPTION_MAX})`
        );
    }
    if (!clusters.includes(post.cluster)) {
        errors.push(
            `${file}: cluster "${post.cluster || '(leer)'}" ist nicht in der Liste (${clusters.join(', ')})`
        );
    }
    if (!clusters.includes(post.category)) {
        errors.push(
            `${file}: category "${post.category || '(leer)'}" ist nicht in der Liste (${clusters.join(', ')})`
        );
    }
    if (post.author !== expectedAuthor) {
        errors.push(
            `${file}: author "${post.author || '(leer)'}" muss "${expectedAuthor}" sein`
        );
    }
    if (post.sources.length === 0) {
        errors.push(`${file}: sources ist leer (mindestens ein Eintrag nötig)`);
    } else {
        post.sources.forEach((source, index) => {
            if (!HTTPS_RE.test(source)) {
                errors.push(
                    `${file}: sources[${index}] "${source}" enthält keine https://-URL`
                );
            }
        });
    }
}

function validatePublished(post, errors) {
    const file = post.file;
    if (!post.image.src) {
        errors.push(`${file}: veröffentlichte Artikel brauchen ein Bild (image.src ist leer)`);
    } else {
        const abs = path.resolve(CONTENT_DIR, post.image.src);
        const imagesRoot = path.resolve(CONTENT_DIR, 'images');
        if (!abs.startsWith(imagesRoot + path.sep)) {
            errors.push(`${file}: image.src "${post.image.src}" liegt nicht unter content/images/`);
        } else if (!fs.existsSync(abs)) {
            errors.push(`${file}: Bilddatei fehlt: ${post.image.src}`);
        }
        if (!post.image.alt) {
            errors.push(`${file}: veröffentlichte Artikel brauchen einen Bild-Alt-Text (image.alt ist leer)`);
        }
    }
    if (post.sources.length < 2) {
        errors.push(
            `${file}: veröffentlichte Artikel brauchen mindestens 2 Quellen (aktuell ${post.sources.length})`
        );
    }
}

function main() {
    const { changedMode, files } = parseArgs(process.argv.slice(2));
    const changedSet = new Set(files.map((f) => path.basename(f)));

    const posts = loadPosts();
    const clusters = loadClusterSlugs();
    const expectedAuthor = authorSlug();
    const errors = [];

    for (const post of posts) {
        validateGeneral(post, clusters, expectedAuthor, errors);
        const isChanged = !changedMode || changedSet.has(post.file);
        if (isPublished(post) && isChanged) {
            validatePublished(post, errors);
        }
    }

    if (errors.length > 0) {
        console.error('Content-Vertrag-Check fehlgeschlagen:');
        for (const message of errors) {
            console.error(`  - ${message}`);
        }
        process.exit(1);
    }

    const publishedCount = posts.filter(isPublished).length;
    const scope = changedMode
        ? `geänderte Dateien: ${files.length || 'keine'}`
        : 'alle Posts';
    console.log(
        `Content-Vertrag-Check bestanden (${scope}): ${posts.length} Artikel, davon ${publishedCount} veröffentlicht.`
    );
}

main();