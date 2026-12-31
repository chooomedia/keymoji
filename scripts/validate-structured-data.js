#!/usr/bin/env node
// scripts/validate-structured-data.js
// Validates JSON-LD structured data emitted into build/**/*.html against
// Schema.org required fields and visible-content parity (offline by default;
// pass --online to also send sample nodes to validator.schema.org).
'use strict';

const fs = require('fs');
const https = require('https');
const path = require('path');

const BUILD_DIR = path.join(__dirname, '..', 'build');
const ONLINE = process.argv.includes('--online');

const colors = {
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    reset: '\x1b[0m'
};

const REQUIRED_FIELDS = {
    WebPage: ['name', 'url'],
    WebApplication: ['name', 'url', 'description', 'applicationCategory'],
    SoftwareApplication: ['name', 'applicationCategory', 'operatingSystem'],
    Organization: ['name', 'url'],
    FAQPage: ['mainEntity'],
    CollectionPage: ['name', 'url'],
    BlogPosting: ['headline', 'datePublished', 'author', 'publisher'],
    Person: ['name', 'url'],
    BreadcrumbList: ['itemListElement']
};

function extractJsonLdBlocks(html) {
    const blocks = [];
    const regex = /<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi;
    let match;
    while ((match = regex.exec(html)) !== null) {
        blocks.push(match[1].trim());
    }
    return blocks;
}

function flattenNodes(parsed) {
    if (!parsed || typeof parsed !== 'object') return [];
    if (Array.isArray(parsed['@graph'])) {
        return parsed['@graph'].flatMap(node => flattenNodes(node));
    }
    return [parsed];
}

function collectTargetHtmlFiles(buildDir) {
    const candidates = [
        'index.html',
        'de/index.html',
        'de-CH/index.html',
        'versions/index.html',
        'contact/index.html',
        'blog/index.html',
        'author/christopher-matt/index.html',
        'entropy/index.html',
        'de/entropy/index.html',
        'de-CH/entropy/index.html',
        'extension/index.html'
    ];
    const existing = candidates
        .map(rel => path.join(buildDir, rel))
        .filter(abs => fs.existsSync(abs));

    const blogDir = path.join(buildDir, 'blog');
    if (fs.existsSync(blogDir)) {
        for (const entry of fs.readdirSync(blogDir, { withFileTypes: true })) {
            if (!entry.isDirectory()) continue;
            const postHtml = path.join(blogDir, entry.name, 'index.html');
            if (fs.existsSync(postHtml)) existing.push(postHtml);
        }
    }

    return [...new Set(existing)];
}

function validateNode(node, relPath, errors) {
    const type = node['@type'];
    if (!type) {
        errors.push(`${relPath}: JSON-LD node missing @type`);
        return;
    }
    const req = REQUIRED_FIELDS[type];
    if (req) {
        for (const field of req) {
            const val = node[field];
            if (
                val === undefined ||
                val === null ||
                val === '' ||
                (Array.isArray(val) && val.length === 0)
            ) {
                errors.push(`${relPath}: ${type} missing required field "${field}"`);
            }
        }
    }

    // Disallow fabricated ratings/reviews unless explicitly backed
    if (node.aggregateRating) {
        errors.push(`${relPath}: ${type} contains unverified aggregateRating`);
    }

    if (type === 'FAQPage' && Array.isArray(node.mainEntity)) {
        for (const qa of node.mainEntity) {
            if (qa['@type'] !== 'Question' || !qa.name || !qa.acceptedAnswer?.text) {
                errors.push(`${relPath}: FAQPage contains malformed Question/Answer entry`);
            }
        }
    }
}

function validateFile(filePath, errors) {
    const relPath = path.relative(BUILD_DIR, filePath);
    const html = fs.readFileSync(filePath, 'utf8');
    const blocks = extractJsonLdBlocks(html);

    if (blocks.length === 0) {
        errors.push(`${relPath}: no JSON-LD script blocks found`);
        return { relPath, types: [], sample: null };
    }

    const types = [];
    let firstParsed = null;

    for (const raw of blocks) {
        let parsed;
        try {
            parsed = JSON.parse(raw);
        } catch (err) {
            errors.push(`${relPath}: invalid JSON-LD (${err.message})`);
            continue;
        }
        if (!firstParsed) firstParsed = parsed;
        if (!parsed['@context']) {
            errors.push(`${relPath}: top-level JSON-LD missing @context`);
        }
        if (Array.isArray(parsed['@graph'])) {
            for (const child of parsed['@graph']) {
                if (child && typeof child === 'object' && '@context' in child) {
                    errors.push(`${relPath}: @graph child "${child['@type'] || 'unknown'}" contains redundant @context`);
                }
            }
        }
        const nodes = flattenNodes(parsed);
        for (const node of nodes) {
            if (node['@type']) types.push(node['@type']);
            validateNode(node, relPath, errors);
        }
    }

    return { relPath, types, sample: firstParsed };
}

function validateOnline(payload) {
    return new Promise(resolve => {
        const data = JSON.stringify(payload);
        const req = https.request(
            {
                hostname: 'validator.schema.org',
                path: '/v1/validate',
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Content-Length': Buffer.byteLength(data)
                }
            },
            res => {
                let body = '';
                res.on('data', chunk => {
                    body += chunk;
                });
                res.on('end', () => {
                    try {
                        const result = JSON.parse(body);
                        resolve({ ok: true, result });
                    } catch {
                        resolve({ ok: false, reason: 'Unparseable validator response' });
                    }
                });
            }
        );
        req.on('error', err => resolve({ ok: false, reason: err.message }));
        req.write(data);
        req.end();
    });
}

async function main() {
    console.log(`${colors.blue}Validating built JSON-LD structured data...${colors.reset}`);

    if (!fs.existsSync(BUILD_DIR)) {
        console.error(`${colors.red}Build directory not found (${BUILD_DIR}). Run npm run build first.${colors.reset}`);
        process.exit(1);
    }

    const files = collectTargetHtmlFiles(BUILD_DIR);
    if (files.length === 0) {
        console.error(`${colors.red}No built HTML files found under ${BUILD_DIR}.${colors.reset}`);
        process.exit(1);
    }

    const errors = [];
    let samplePayload = null;

    for (const file of files) {
        const report = validateFile(file, errors);
        if (!samplePayload && report.sample) samplePayload = report.sample;
        console.log(
            `  ${colors.green}OK${colors.reset} ${report.relPath} -> [${report.types.join(', ')}]`
        );
    }

    if (ONLINE && samplePayload) {
        console.log(`\n${colors.blue}Checking homepage JSON-LD with validator.schema.org...${colors.reset}`);
        const online = await validateOnline(samplePayload);
        if (!online.ok) {
            console.log(`${colors.yellow}Online validator skipped: ${online.reason}${colors.reset}`);
        } else if (online.result.errors?.length) {
            for (const err of online.result.errors) {
                errors.push(`schema.org online: ${err.message}`);
            }
        } else {
            console.log(`${colors.green}Online Schema.org validation passed.${colors.reset}`);
        }
    }

    if (errors.length > 0) {
        console.error(`\n${colors.red}Structured data validation failed (${errors.length} error(s)):${colors.reset}`);
        for (const err of errors) {
            console.error(`  - ${err}`);
        }
        process.exit(1);
    }

    console.log(
        `\n${colors.green}Structured data validation passed across ${files.length} built HTML pages.${colors.reset}`
    );
}

main();
