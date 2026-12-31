// scripts/lib/entropy-calculator.test.js
// Unit tests for src/utils/entropyCalculator.js (zero deps, zero network).
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
    KEYMOJI_EMOJI_POOL,
    EFF_LARGE_WORDLIST,
    BCRYPT_UTF8_BYTE_LIMIT,
    calculatePoolEntropyBits,
    calculateFormatMetrics,
    countGraphemes,
    measureUtf8Bytes,
    inspectPatternLocally
} = require('../../src/utils/entropyCalculator');

test('calculatePoolEntropyBits computes exact bits with and without replacement', () => {
    const emoji6 = calculatePoolEntropyBits(KEYMOJI_EMOJI_POOL, 6, true);
    assert.ok(Math.abs(emoji6 - 65.39) < 0.02, `expected ~65.39 bits, got ${emoji6}`);

    const emoji9 = calculatePoolEntropyBits(KEYMOJI_EMOJI_POOL, 9, true);
    assert.ok(Math.abs(emoji9 - 98.08) < 0.02, `expected ~98.08 bits, got ${emoji9}`);

    const xkcd5 = calculatePoolEntropyBits(EFF_LARGE_WORDLIST, 5, false);
    assert.ok(Math.abs(xkcd5 - 64.62) < 0.02, `expected ~64.62 bits, got ${xkcd5}`);
});

test('calculateFormatMetrics returns accurate presets for emoji, xkcd, passphrase-256, and ascii', () => {
    const emoji = calculateFormatMetrics({ format: 'emoji', length: 6 });
    assert.equal(emoji.asciiOnly, false);
    assert.equal(emoji.utf16Min, 12);
    assert.equal(emoji.utf8Min, 24);
    assert.equal(emoji.rating.tier, 'strong');

    const passphrase = calculateFormatMetrics({
        format: 'passphrase-256',
        length: 4,
        includeTwoDigits: true
    });
    assert.equal(passphrase.asciiOnly, true);
    assert.ok(Math.abs(passphrase.entropyBits - 38.49) < 0.02);

    const ascii16 = calculateFormatMetrics({
        format: 'ascii',
        length: 16,
        asciiCharset: 'printable'
    });
    assert.equal(ascii16.asciiOnly, true);
    assert.equal(ascii16.utf16Min, 16);
    assert.equal(ascii16.utf8Max, 16);
    assert.ok(ascii16.entropyBits > 104);
    assert.equal(ascii16.rating.tier, 'very-strong');
});

test('inspectPatternLocally distinguishes graphemes, UTF-16 code units, and UTF-8 bytes for ZWJ emojis', () => {
    // Family emoji: 1 visible grapheme, 11 UTF-16 code units, 25 UTF-8 bytes.
    const family = '👨‍👩‍👧‍👦';
    assert.equal(countGraphemes(family), 1);
    assert.equal(family.length, 11);
    assert.equal(measureUtf8Bytes(family), 25);

    const report = inspectPatternLocally(family);
    assert.equal(report.graphemes, 1);
    assert.equal(report.utf16Units, 11);
    assert.equal(report.utf8Bytes, 25);
    assert.equal(report.asciiOnly, false);
    assert.equal(report.exceedsBcrypt72, false);
});

test('inspectPatternLocally flags 72-byte bcrypt limit and maxlength caps accurately', () => {
    const longEmoji = '🔑'.repeat(19); // 19 graphemes, 38 UTF-16 units, 76 UTF-8 bytes
    const report = inspectPatternLocally(longEmoji);
    assert.equal(report.graphemes, 19);
    assert.equal(report.utf16Units, 38);
    assert.equal(report.utf8Bytes, 76);
    assert.ok(report.utf8Bytes > BCRYPT_UTF8_BYTE_LIMIT);
    assert.equal(report.exceedsBcrypt72, true);

    const cap20 = report.maxlengthChecks.find(c => c.cap === 20);
    const cap64 = report.maxlengthChecks.find(c => c.cap === 64);
    assert.equal(cap20.fits, false);
    assert.equal(cap64.fits, true);
});

test('inspectPatternLocally confirms ASCII-only passphrases pass compatibility checks', () => {
    const sample = 'Cedar-Lantern-River42';
    const report = inspectPatternLocally(sample);
    assert.equal(report.asciiOnly, true);
    assert.equal(report.graphemes, sample.length);
    assert.equal(report.utf16Units, sample.length);
    assert.equal(report.utf8Bytes, sample.length);
    assert.equal(report.exceedsBcrypt72, false);
});
