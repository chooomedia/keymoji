'use strict';

// Regression test for the blocked range slider bug on /entropy/ and AccountManager:
// ModularInput previously combined bind:value={localValue} + on:input={handleRangeChange}
// with `$: if (currentValue !== localValue && !isFocused) localValue = currentValue;`,
// causing internal drags to snap straight back to the stale prop before parent flush.

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const svelte = require('svelte/compiler');

const MODULAR_INPUT_PATH = path.join(
    __dirname,
    '..',
    '..',
    'src',
    'components',
    'UI',
    'ModularInput.svelte'
);

test('ModularInput range slider avoids bind:value reset race and guards prop sync', () => {
    const src = fs.readFileSync(MODULAR_INPUT_PATH, 'utf8');

    // Prop sync must track prevCurrentValue instead of snapping back on internal localValue writes.
    assert.match(src, /\$:\s*if\s*\(\s*currentValue\s*!==\s*prevCurrentValue\s*\)/);
    assert.doesNotMatch(src, /\$:\s*if\s*\(\s*currentValue\s*!==\s*localValue\s*&&\s*!isFocused\s*\)/);

    // Range input uses controlled value + on:input/on:change + focus/blur (never conflicting bind:value).
    const rangeMatch = src.match(/<input[^>]*type="range"[\s\S]*?\/>/);
    assert.ok(rangeMatch, 'expected <input type="range"> in ModularInput.svelte');
    const rangeTag = rangeMatch[0];
    assert.doesNotMatch(rangeTag, /bind:value/);
    assert.match(rangeTag, /value=\{rVal\}/);
    assert.match(rangeTag, /on:input=\{handleRangeChange\}/);
    assert.match(rangeTag, /on:change=\{handleRangeChange\}/);

    // Must compile cleanly under Svelte 3 with no input_change_input_handler emitted.
    const compiled = svelte.compile(src, { filename: 'ModularInput.svelte' });
    assert.doesNotMatch(compiled.js.code, /input_change_input_handler/);
});
