#!/usr/bin/env node
/**
 * Baseline-aware TypeScript check.
 *
 * Runs tsc --noEmit, normalizes diagnostics without line numbers and compares
 * them against scripts/ts-baseline.json. New diagnostics or a higher count for
 * an existing diagnostic fail the check. Fixed diagnostics are allowed and are
 * reported so the baseline can be refreshed with --update.
 */

const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const BASELINE_PATH = path.join(__dirname, 'ts-baseline.json');
const TSC_PATH = path.join(ROOT, 'node_modules', '.bin', 'tsc');
const DIAGNOSTIC_PATTERN = /^(.*?)\((\d+),(\d+)\): error (TS\d+): (.*)$/;

function normalizeFile(file) {
    const absolute = path.isAbsolute(file) ? file : path.join(ROOT, file);
    return path.relative(ROOT, absolute).split(path.sep).join('/');
}

function parseDiagnostics(output) {
    const diagnostics = new Map();

    for (const rawLine of output.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line) continue;

        const match = DIAGNOSTIC_PATTERN.exec(line);
        if (!match) continue;

        const file = normalizeFile(match[1]);
        const code = match[4];
        const message = match[5];
        const key = JSON.stringify([file, code, message]);

        const existing = diagnostics.get(key);
        if (existing) {
            existing.count += 1;
        } else {
            diagnostics.set(key, { file, code, message, count: 1 });
        }
    }

    return diagnostics;
}

function loadBaseline() {
    if (!fs.existsSync(BASELINE_PATH)) {
        console.error('No baseline found at scripts/ts-baseline.json.');
        console.error('Create it with: node scripts/check-types.js --update');
        process.exit(1);
    }

    const parsed = JSON.parse(fs.readFileSync(BASELINE_PATH, 'utf8'));
    const baseline = new Map();

    for (const entry of parsed.errors || []) {
        const key = JSON.stringify([entry.file, entry.code, entry.message]);
        baseline.set(key, {
            file: entry.file,
            code: entry.code,
            message: entry.message,
            count: entry.count
        });
    }

    return baseline;
}

function writeBaseline(diagnostics) {
    const errors = [...diagnostics.values()]
        .sort((a, b) => {
            return (
                a.file.localeCompare(b.file) ||
                a.code.localeCompare(b.code) ||
                a.message.localeCompare(b.message)
            );
        })
        .map(({ file, code, message, count }) => ({
            file,
            code,
            message,
            count
        }));

    const payload = {
        generatedAt: new Date().toISOString(),
        total: errors.reduce((sum, entry) => sum + entry.count, 0),
        errors
    };

    fs.writeFileSync(BASELINE_PATH, `${JSON.stringify(payload, null, 4)}\n`);
    console.log(
        `Baseline updated: ${payload.total} diagnostics in scripts/ts-baseline.json`
    );
}

function summarize(diagnostics) {
    const byFile = new Map();
    const byCode = new Map();

    for (const entry of diagnostics.values()) {
        byFile.set(entry.file, (byFile.get(entry.file) || 0) + entry.count);
        byCode.set(entry.code, (byCode.get(entry.code) || 0) + entry.count);
    }

    return { byFile, byCode };
}

function printSummary(label, diagnostics) {
    const { byFile, byCode } = summarize(diagnostics);
    const total = [...diagnostics.values()].reduce(
        (sum, entry) => sum + entry.count,
        0
    );

    console.log(`\n${label}: ${total}`);

    if (total === 0) return;

    console.log('  By file:');
    for (const [file, count] of [...byFile.entries()].sort(
        (a, b) => b[1] - a[1] || a[0].localeCompare(b[0])
    )) {
        console.log(`    ${String(count).padStart(3)}  ${file}`);
    }

    console.log('  By code:');
    for (const [code, count] of [...byCode.entries()].sort(
        (a, b) => b[1] - a[1] || a[0].localeCompare(b[0])
    )) {
        console.log(`    ${String(count).padStart(3)}  ${code}`);
    }
}

function runTsc() {
    if (!fs.existsSync(TSC_PATH)) {
        console.error('TypeScript is not installed. Run npm ci first.');
        process.exit(1);
    }

    const result = spawnSync(TSC_PATH, ['--noEmit', '--pretty', 'false'], {
        cwd: ROOT,
        encoding: 'utf8',
        maxBuffer: 64 * 1024 * 1024
    });

    const output = `${result.stdout || ''}\n${result.stderr || ''}`;
    const diagnostics = parseDiagnostics(output);

    if (diagnostics.size === 0 && result.status !== 0) {
        console.error('TypeScript failed without parseable diagnostics:');
        console.error(output.trim());
        process.exit(1);
    }

    return diagnostics;
}

function main() {
    const update = process.argv.includes('--update');
    const current = runTsc();

    if (update) {
        writeBaseline(current);
        printSummary('Current diagnostics', current);
        return;
    }

    const baseline = loadBaseline();
    const regressions = [];
    let fixed = 0;

    for (const [key, entry] of current) {
        const allowed = baseline.get(key);
        if (!allowed) {
            regressions.push({ ...entry, baselineCount: 0 });
        } else if (entry.count > allowed.count) {
            regressions.push({ ...entry, baselineCount: allowed.count });
        } else if (entry.count < allowed.count) {
            fixed += allowed.count - entry.count;
        }
    }

    for (const [key, allowed] of baseline) {
        if (!current.has(key)) {
            fixed += allowed.count;
        }
    }

    const currentTotal = [...current.values()].reduce(
        (sum, entry) => sum + entry.count,
        0
    );
    const baselineTotal = [...baseline.values()].reduce(
        (sum, entry) => sum + entry.count,
        0
    );

    printSummary('Current diagnostics', current);
    console.log(`\nBaseline: ${baselineTotal}`);
    if (fixed > 0) {
        console.log(`Fixed since baseline: ${fixed}`);
        console.log('Refresh with: node scripts/check-types.js --update');
    }

    if (regressions.length > 0) {
        console.error(`\n${regressions.length} regression(s) against baseline:`);
        for (const entry of regressions) {
            console.error(
                `  ${entry.file}: ${entry.code}: ${entry.message} ` +
                    `(${entry.count} now, ${entry.baselineCount} allowed)`
            );
        }
        process.exit(1);
    }

    console.log(
        `\nTypeScript check passed: ${currentTotal} diagnostics, ` +
            `no regression against the ${baselineTotal} baseline entries.`
    );
}

main();
