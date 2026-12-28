// Single source for the browser-extension package names and version.
// The version comes from the extension manifest, so the zip names, the
// download links on /extension/ and the manifest cannot drift apart
// (checked by scripts/lib/extension-packages.test.js).
const path = require('path');

const MANIFEST_PATH = path.resolve(
    __dirname,
    '../../src/extension/static/manifest.json'
);

function extensionVersion() {
    // eslint-disable-next-line global-require, import/no-dynamic-require
    const manifest = require(MANIFEST_PATH);
    if (typeof manifest.version !== 'string' || manifest.version === '') {
        throw new Error('Extension manifest has no version');
    }
    return manifest.version;
}

function packageFileName(name, version = extensionVersion()) {
    return `keymoji-extension-${name}-v${version}.zip`;
}

const PACKAGES = [
    {
        name: 'chrome-edge-brave',
        transformManifest: manifest => manifest
    },
    {
        name: 'firefox',
        transformManifest: manifest => ({
            ...manifest,
            browser_specific_settings: {
                gecko: {
                    id: 'extension@keymoji.wtf',
                    strict_min_version: '140.0',
                    data_collection_permissions: {
                        required: ['none']
                    }
                }
            }
        })
    }
];

// Public URL path of the packaged downloads (build/downloads/extension/).
const DOWNLOAD_PATH = '/downloads/extension/';

module.exports = {
    DOWNLOAD_PATH,
    PACKAGES,
    extensionVersion,
    packageFileName
};
