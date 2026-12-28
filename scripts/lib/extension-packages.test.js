// Guards the /extension/ download links against drift: the landing data must
// name exactly the zips scripts/package-extension.js builds for the manifest
// version, and every logo it shows must exist.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const {
    PACKAGES,
    extensionVersion,
    packageFileName
} = require('./extension-packages');
const landing = require('../../src/data/extensionLanding.json');

const publicDir = path.resolve(__dirname, '../../public');

test('landing version matches the extension manifest', () => {
    assert.equal(landing.version, extensionVersion());
});

test('landing downloads name exactly the packaged zips', () => {
    const expected = PACKAGES.map(pkg => packageFileName(pkg.name)).sort();
    const linked = landing.browsers.map(browser => browser.package).sort();
    assert.deepEqual(linked, expected);
});

test('every browser card has logos that exist and install steps', () => {
    for (const browser of landing.browsers) {
        assert.ok(browser.logos.length > 0, `${browser.id}: no logos`);
        for (const logo of browser.logos) {
            assert.ok(logo.name, `${browser.id}: logo without name`);
            assert.ok(
                fs.existsSync(path.join(publicDir, logo.src)),
                `${browser.id}: missing ${logo.src}`
            );
        }
        assert.ok(browser.installSteps.length > 0, `${browser.id}: no steps`);
    }
});

test('privacy guarantees carry a title and a body', () => {
    for (const item of landing.privacyGuarantees) {
        assert.equal(typeof item.title, 'string');
        assert.equal(typeof item.body, 'string');
    }
});

test('landing download path matches the packaged location', () => {
    const { DOWNLOAD_PATH } = require('./extension-packages');
    assert.equal(landing.downloadPath, DOWNLOAD_PATH);
});
