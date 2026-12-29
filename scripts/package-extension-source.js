#!/usr/bin/env node
// Source package for addons.mozilla.org: AMO requires the sources when the
// submitted code is minified (webpack + Terser). Built with `git archive`
// from HEAD, so it contains exactly the committed files needed to rebuild
// the extension (see src/extension/SOURCE-BUILD.md), nothing local.
//
// Usage: node scripts/package-extension-source.js [--out <dir>]
'use strict';

const childProcess = require('child_process');
const fs = require('fs');
const path = require('path');
const { packageFileName } = require('./lib/extension-packages');

const rootDir = path.resolve(__dirname, '..');

const SOURCE_PATHS = [
    '.nvmrc',
    'package.json',
    'package-lock.json',
    'tsconfig.json',
    'webpack/extension.js',
    'src/extension',
    'public/emojisArray.json',
    'scripts/package-extension.js',
    'scripts/lib/extension-packages.js'
];

function outDirFrom(argv) {
    const index = argv.indexOf('--out');
    if (index === -1) return rootDir;
    const value = argv[index + 1];
    if (!value || value.startsWith('--')) throw new Error('--out needs a directory path');
    return path.resolve(rootDir, value);
}

function main() {
    const status = childProcess
        .execFileSync('git', ['status', '--porcelain', '--', ...SOURCE_PATHS], { cwd: rootDir })
        .toString()
        .trim();
    if (status) {
        throw new Error(`Uncommitted changes in source paths, commit first:\n${status}`);
    }

    const outDir = outDirFrom(process.argv.slice(2));
    fs.mkdirSync(outDir, { recursive: true });
    const outputPath = path.join(outDir, packageFileName('source'));
    fs.rmSync(outputPath, { force: true });

    childProcess.execFileSync(
        'git',
        ['archive', '--format=zip', `--output=${outputPath}`, 'HEAD', '--', ...SOURCE_PATHS],
        { cwd: rootDir, stdio: 'inherit' }
    );
    console.log(`Created ${path.relative(rootDir, outputPath)}`);
}

if (require.main === module) {
    try {
        main();
    } catch (error) {
        console.error(error.message);
        process.exit(1);
    }
}

module.exports = { SOURCE_PATHS };
