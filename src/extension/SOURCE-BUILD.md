# Keymoji Extension: Build from Source

This archive contains everything needed to rebuild the Keymoji browser
extension packages exactly as submitted. The extension makes no network
requests and bundles no remote code; webpack only transpiles TypeScript and
minifies with Terser.

## Requirements

- Node.js 24 (see `.nvmrc`), npm 11
- `zip` command line tool (Linux/macOS)

## Build

```bash
npm ci --legacy-peer-deps
npm run package:extension
```

Output in the archive root:

- `keymoji-extension-firefox-v<version>.zip` (Firefox, AMO)
- `keymoji-extension-chrome-edge-brave-v<version>.zip` (Chromium browsers)

The unpacked build is in `build-extension/`.

## What is where

| Path | Content |
| --- | --- |
| `src/extension/content/` | Content script: password-field icon in a closed Shadow DOM |
| `src/extension/popup/` | Popup UI |
| `src/extension/core/` | Generators, settings, domain rules, clipboard guard, i18n |
| `src/extension/static/` | `manifest.json`, icons, popup HTML/CSS |
| `public/emojisArray.json` | Emoji list used by the generator |
| `webpack/extension.js` | Build config (ts-loader, Terser) |
| `scripts/package-extension.js` | Writes the per-browser manifests and zips |
