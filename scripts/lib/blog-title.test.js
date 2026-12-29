const test = require('node:test');
const assert = require('node:assert/strict');
const { blogDocumentTitle, MAX_TITLE_LENGTH } = require('../../src/utils/blogTitle');

test('blogDocumentTitle adds the brand suffix when it fits', () => {
    assert.equal(blogDocumentTitle('Passkeys and Two-Factor Authentication'), 'Passkeys and Two-Factor Authentication - Keymoji Blog');
});

test('blogDocumentTitle keeps long titles within the limit', () => {
    const long = 'Browser Extension Privacy Permissions: Password Tool Checklist';
    assert.equal(blogDocumentTitle(long), long);
    assert.ok(blogDocumentTitle(long).length <= MAX_TITLE_LENGTH);
});

test('blogDocumentTitle never returns an empty title', () => {
    assert.equal(blogDocumentTitle(''), 'Keymoji Blog');
    assert.equal(blogDocumentTitle(undefined), 'Keymoji Blog');
});
