// scripts/lib/extension-policy.test.js
// Unit tests for Keymoji extension Increment 2:
// - Feature A Smart Policy & Compatibility Badge (ASCII pattern/hint, UTF-16 maxLength, Shadow DOM, iframe)
// - In-field icon collision-avoidance geometry (native reveal eye, sibling button, RTL, narrow exterior dock)
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const CONTENT_DIR = path.join(__dirname, '..', '..', 'src', 'extension', 'content');

const tsCache = new Map();

function loadTs(absPath) {
    if (tsCache.has(absPath)) return tsCache.get(absPath);
    const source = fs.readFileSync(absPath, 'utf8');
    const transpiled = ts.transpileModule(source, {
        compilerOptions: {
            module: ts.ModuleKind.CommonJS,
            target: ts.ScriptTarget.ES2020,
            esModuleInterop: true,
            resolveJsonModule: true
        },
        fileName: absPath
    });
    const mod = { exports: {} };
    tsCache.set(absPath, mod.exports);
    const localRequire = spec => {
        if (spec.startsWith('.')) {
            const base = path.resolve(path.dirname(absPath), spec);
            if (fs.existsSync(base) && base.endsWith('.json')) {
                return JSON.parse(fs.readFileSync(base, 'utf8'));
            }
            if (fs.existsSync(`${base}.ts`)) {
                return loadTs(`${base}.ts`);
            }
            if (fs.existsSync(base)) {
                return require(base);
            }
        }
        return require(spec);
    };
    const sandbox = {
        ...globalThis,
        URL,
        require: localRequire,
        module: mod,
        exports: mod.exports,
        __filename: absPath,
        __dirname: path.dirname(absPath)
    };
    vm.runInNewContext(transpiled.outputText, sandbox, { filename: absPath });
    tsCache.set(absPath, mod.exports);
    return mod.exports;
}

test('policyDetector: detects ASCII-only regex patterns and allows Unicode patterns', () => {
    const policy = loadTs(path.join(CONTENT_DIR, 'policyDetector.ts'));

    assert.equal(policy.isPatternAsciiRestricted('[A-Za-z0-9]{8,20}'), true);
    assert.equal(policy.isPatternAsciiRestricted('[A-Za-z0-9\\-_]{8,32}'), true);
    assert.equal(policy.isPatternAsciiRestricted('.{8,}'), false);
    assert.equal(policy.isPatternAsciiRestricted(''), false);
});

test('policyDetector: detects EN/DE ASCII hints, UTF-16 maxLength overflow, and Shadow DOM/iframe flags', () => {
    const policy = loadTs(path.join(CONTENT_DIR, 'policyDetector.ts'));

    const asciiReport = policy.analyzePasswordPolicy({
        hintText: 'Password must contain letters and numbers only (no special characters).',
        candidateUtf16Length: 18
    });
    assert.equal(asciiReport.asciiRestricted, true);
    assert.equal(asciiReport.asciiReason, 'hint');
    assert.equal(asciiReport.recommendedMode, 'passphrase');

    const germanHint = policy.analyzePasswordPolicy({
        hintText: 'Bitte nur Buchstaben und Zahlen verwenden, keine Sonderzeichen.',
        candidateUtf16Length: 18
    });
    assert.equal(germanHint.asciiRestricted, true);

    const overflowReport = policy.analyzePasswordPolicy({
        maxLength: 16,
        candidateUtf16Length: 24,
        inShadowDom: true,
        hasCrossOriginIframe: true
    });
    assert.equal(overflowReport.emojiOverflow, true);
    assert.equal(overflowReport.inShadowDom, true);
    assert.equal(overflowReport.hasCrossOriginIframe, true);
});

test('fieldAnchor: avoids native password reveal button and sibling eye toggles in LTR and RTL', () => {
    const anchor = loadTs(path.join(CONTENT_DIR, 'fieldAnchor.ts'));
    const viewport = { width: 1280, height: 800 };
    const inputRect = {
        top: 200,
        left: 100,
        right: 420,
        bottom: 244,
        width: 320,
        height: 44
    };

    // Standard LTR password input: reserves >= 34px from right edge
    const ltr = anchor.computeIconCoordinates(
        inputRect,
        {
            direction: 'ltr',
            paddingRight: 12,
            paddingLeft: 12,
            borderRightWidth: 1,
            borderLeftWidth: 1,
            isPasswordType: true
        },
        [],
        viewport
    );
    assert.equal(ltr.visible, true);
    assert.equal(ltr.dockedOutside, false);
    assert.ok(
        inputRect.right - (ltr.left + anchor.ICON_BUTTON_SIZE_PX) >= anchor.NATIVE_REVEAL_CLEARANCE_PX,
        'Must leave clearance for native reveal button'
    );

    // Site-injected eye button sitting at right=412, left=380 -> Keymoji icon must sit strictly to its left
    const withEyeButton = anchor.computeIconCoordinates(
        inputRect,
        {
            direction: 'ltr',
            paddingRight: 40,
            paddingLeft: 12,
            borderRightWidth: 1,
            borderLeftWidth: 1,
            isPasswordType: true
        },
        [{ top: 208, left: 380, right: 412, bottom: 236, width: 32, height: 28 }],
        viewport
    );
    assert.equal(withEyeButton.visible, true);
    assert.ok(
        withEyeButton.left + anchor.ICON_BUTTON_SIZE_PX <= 380 - anchor.ADORNMENT_GAP_PX,
        `Icon right edge (${withEyeButton.left + anchor.ICON_BUTTON_SIZE_PX}) collided with eye button at 380`
    );

    // RTL password input: places icon on the left side with clearance
    const rtl = anchor.computeIconCoordinates(
        inputRect,
        {
            direction: 'rtl',
            paddingRight: 12,
            paddingLeft: 12,
            borderRightWidth: 1,
            borderLeftWidth: 1,
            isPasswordType: true
        },
        [],
        viewport
    );
    assert.equal(rtl.visible, true);
    assert.ok(rtl.left >= inputRect.left + anchor.NATIVE_REVEAL_CLEARANCE_PX);

    // Narrow input (<120px usable width): docks cleanly outside top-right
    const narrow = anchor.computeIconCoordinates(
        { top: 200, left: 100, right: 220, bottom: 240, width: 120, height: 40 },
        {
            direction: 'ltr',
            paddingRight: 12,
            paddingLeft: 12,
            borderRightWidth: 1,
            borderLeftWidth: 1,
            isPasswordType: true
        },
        [],
        viewport
    );
    assert.equal(narrow.visible, true);
    assert.equal(narrow.dockedOutside, true);
    assert.ok(narrow.top < 200);
    assert.equal(anchor.ICON_BUTTON_SIZE_PX, 30);
});

test('policyDetector: JSON providerRules fallback matches exact/subdomain hosts and ignores lookalikes', () => {
    const policy = loadTs(path.join(CONTENT_DIR, 'policyDetector.ts'));

    assert.equal(policy.matchProviderRule('apple.com')?.mode, 'passphrase');
    assert.equal(policy.matchProviderRule('id.apple.com')?.mode, 'passphrase');
    assert.equal(policy.matchProviderRule('login.postfinance.ch')?.separator, '-');
    assert.equal(policy.matchProviderRule('auth.paypal.com')?.maxLength, 20);
    assert.equal(policy.matchProviderRule('notapple.com'), null);
    assert.equal(policy.matchProviderRule('example.com'), null);

    const report = policy.analyzePasswordPolicy({
        hostname: 'auth.paypal.com',
        maxLength: 64,
        candidateUtf16Length: 18
    });
    assert.equal(report.asciiRestricted, true);
    assert.equal(report.asciiReason, 'provider');
    assert.equal(report.providerMatched, true);
    assert.equal(report.recommendedMode, 'passphrase');
    assert.equal(report.maxLength, 20);
});
