// Runtime canonical URLs must match the static shells: trailing slash on
// directory paths, no query or fragment (src/utils/canonical.ts).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const ts = require('typescript');

const source = fs.readFileSync(path.resolve(__dirname, '../../src/utils/canonical.ts'), 'utf8');
const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 }
});
const mod = { exports: {} };
new Function('module', 'exports', outputText)(mod, mod.exports);
const { formatCanonicalUrl } = mod.exports;

test('adds the trailing slash on directory paths', () => {
    assert.equal(formatCanonicalUrl('/fr/extension'), 'https://keymoji.wtf/fr/extension/');
    assert.equal(formatCanonicalUrl('/extension/'), 'https://keymoji.wtf/extension/');
    assert.equal(formatCanonicalUrl('/'), 'https://keymoji.wtf/');
    assert.equal(formatCanonicalUrl('https://keymoji.wtf/de/contact'), 'https://keymoji.wtf/de/contact/');
});

test('leaves file paths alone and drops query and fragment', () => {
    assert.equal(formatCanonicalUrl('/llms.txt'), 'https://keymoji.wtf/llms.txt');
    assert.equal(formatCanonicalUrl('/blog/emoji-passwords?ref=x#faq'), 'https://keymoji.wtf/blog/emoji-passwords/');
});

test('empty input stays empty', () => {
    assert.equal(formatCanonicalUrl(''), '');
    assert.equal(formatCanonicalUrl(null), '');
});
