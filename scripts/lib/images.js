// scripts/lib/images.js
// Bild-Pipeline für den Blog (Paket P1, Befund E4/E13): self-hosted Bilder als
// WebP/AVIF plus srcset-Breiten. Externe Hotlinks sind verboten (CSP,
// Datenschutz, tote URLs - docs/BLOG-IMAGE-PROMPTS.md); der Validator in
// scripts/lib/blog-content.js erzwingt lokale Pfade.
//
// Quelle:   content/images/<...>   (Pflicht relativ zum content-Verzeichnis)
// Ziel:     build/images/<...>     (gleiche Struktur, öffentliche URLs /images/…)
//
// Erzeugt je Quelldatei:
//   <stem>.webp            optimiert (quality 82)
//   <stem>.avif            optimiert (quality 50)
//   <stem>-w<breite>.webp  für Breiten <= Originalbreite aus [480,960,1440,1920]
//
// rewriteBodyImageSrc(): <img src="images/…"> im Markdown-Body umbiegen und
// srcset/sizes/loading ergänzen, damit die Shells deploybare URLs enthalten.
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const SRCSET_WIDTHS = [480, 960, 1440, 1920];
const WEBP_QUALITY = 82;
const AVIF_QUALITY = 50;
// OG/Twitter-Variante: Crawler lesen WebP/AVIF unzuverlässig (Twitter teils,
// LinkedIn/WhatsApp teils nicht), deshalb 1200px JPEG nur für og:image und
// twitter:image - die Seite selbst bleibt WebP/AVIF mit srcset.
const OG_WIDTH = 1200;
const OG_QUALITY = 85;
const RASTER_EXT = ['.png', '.jpg', '.jpeg', '.webp', '.avif', '.tiff'];

function isRasterFile(file) {
    return RASTER_EXT.includes(path.extname(file).toLowerCase());
}

// Alle Raster-Dateien unter contentDir/images rekursiv sammeln.
function listSourceImages(contentDir) {
    const root = path.join(contentDir, 'images');
    if (!fs.existsSync(root)) return [];
    const out = [];
    const walk = (dir) => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
            const abs = path.join(dir, entry.name);
            if (entry.isDirectory()) walk(abs);
            else if (entry.isFile() && isRasterFile(entry.name)) {
                out.push(path.relative(root, abs));
            }
        }
    };
    walk(root);
    return out.sort();
}

// Erzeugt alle Varianten einer Quelldatei und liefert die Meta-Daten.
async function processImage(contentDir, buildDir, rel) {
    const srcAbs = path.join(contentDir, 'images', rel);
    const dir = path.dirname(rel); // z. B. 'demo' oder '.'
    const base = path.basename(rel, path.extname(rel)); // z. B. 'hero'
    const targetDir = path.join(buildDir, 'images', dir);
    fs.mkdirSync(targetDir, { recursive: true });

    const image = sharp(srcAbs);
    const meta = await image.metadata();
    const width = meta.width || 0;

    // Öffentliche URL-Pfade (posix) und Dateinamen (plattform-abhängig getrennt).
    const urlOf = (name) => `/images/${dir === '.' ? name : `${dir}/${name}`}`;
    const webpName = `${base}.webp`;
    const avifName = `${base}.avif`;
    await sharp(srcAbs).webp({ quality: WEBP_QUALITY }).toFile(
        path.join(targetDir, webpName)
    );
    await sharp(srcAbs).avif({ quality: AVIF_QUALITY }).toFile(
        path.join(targetDir, avifName)
    );

    // OG/Twitter-Variante (nur Meta-Tags, nie im Seiten-HTML verlinkt).
    const ogWidth = Math.min(OG_WIDTH, width);
    const ogHeight = width ? Math.round((meta.height || 0) * (ogWidth / width)) : 0;
    const ogName = `${base}-og-1200.jpg`;
    await sharp(srcAbs)
        .resize({ width: ogWidth })
        .jpeg({ quality: OG_QUALITY })
        .toFile(path.join(targetDir, ogName));

    const srcset = [];
    for (const w of SRCSET_WIDTHS) {
        if (w >= width) continue; // keine Upscaling
        const name = `${base}-w${w}.webp`;
        await sharp(srcAbs)
            .resize({ width: w })
            .webp({ quality: WEBP_QUALITY })
            .toFile(path.join(targetDir, name));
        srcset.push({ width: w, url: urlOf(name) });
    }
    // Größte nutzbare Variante zuletzt (srcset-Konvention: aufsteigende Breite).
    srcset.push({ width, url: urlOf(webpName) });
    srcset.sort((a, b) => a.width - b.width);

    return {
        rel,
        webp: urlOf(webpName),
        avif: urlOf(avifName),
        og: urlOf(ogName),
        ogWidth,
        ogHeight,
        srcset: srcset.map((s) => `${s.url} ${s.width}w`).join(', '),
        width,
        height: meta.height || 0
    };
}

// Alle Bilder verarbeiten; liefert rel → Meta (ohne führendes 'images/').
async function processImages(contentDir, buildDir) {
    const rels = listSourceImages(contentDir);
    const map = new Map();
    for (const rel of rels) {
        map.set(rel, await processImage(contentDir, buildDir, rel));
    }
    return map;
}

// <img>-Tags im Markdown-Body umbiegen: content-relativer Pfad → öffentliche
// WebP-URL, srcset/sizes/loading ergänzt. Unbekannte Pfade bleiben unangetastet
// (der Validator verbietet externe URLs ohnehin).
function rewriteBodyImageSrc(html, imageMap) {
    if (!html) return html;
    return html.replace(/<img\b[^>]*>/g, (tag) => {
        const srcMatch = /src="([^"]+)"/.exec(tag);
        if (!srcMatch) return tag;
        const src = srcMatch[1];
        const rel = src.replace(/^\/?images\//, '').replace(/^\//, '');
        const meta = imageMap.get(rel);
        if (!meta) return tag;
        let next = tag
            .replace(/src="[^"]+"/, `src="${meta.webp}"`)
            .replace(/\ssrcset="[^"]*"/, '')
            .replace(/\ssizes="[^"]*"/, '');
        if (/>$/.test(next)) {
            next = next.replace(
                />$/,
                ` srcset="${meta.srcset}" sizes="(max-width: 800px) 100vw, 800px" loading="lazy">`
            );
        }
        return next;
    });
}

module.exports = {
    SRCSET_WIDTHS,
    listSourceImages,
    processImage,
    processImages,
    rewriteBodyImageSrc
};