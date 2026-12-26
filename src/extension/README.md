# Keymoji Browser Extension MVP

This folder contains the first browser extension MVP for Keymoji.

## Build

```bash
npm run build:extension
```

The unpacked extension is emitted to:

```text
build-extension/
```

Load this folder via `chrome://extensions` → Developer mode → Load unpacked.

## Features (v0.2.0)

- Generate emoji passwords locally with unbiased `crypto.getRandomValues` rejection sampling (levels 3-9, optional separators).
- Built-in local ASCII passphrase fallback (256-word curated wordlist) when a site rejects emojis or sets ASCII-only patterns.
- Non-intrusive closed-Shadow-DOM in-field Keymoji icon with native reveal ("eye") and sibling button collision avoidance, RTL support, SPA/MutationObserver/ResizeObserver tracking, and open Shadow DOM discovery.
- Smart Policy & Compatibility Badge (Feature A): pre-insert checks for `pattern`, `maxLength` (UTF-16 code units), nearby policy hints, Shadow DOM / cross-origin iframe context, plus post-insert rejection detection with one-click Undo and clipboard fallback.
- Domain-Scoped "No-Store" Ruleset (Feature B): stores generation presets (`mode`, `length`, `separator`, `policyPreset`, mute toggle) keyed strictly by normalized hostname (200-domain LRU cap) — never passwords, URLs, or credentials.
- Optional clipboard auto-clear timer (`30s`, `60s`, `120s`) verified via volatile in-memory SHA-256 digest.

## Security Notes

- Zero `web_accessible_resources`: the Keymoji vector mark is inlined inside the closed Shadow DOM.
- The content script never persists existing password field values (Undo snapshot lives strictly in volatile memory for <=15s and clears on popover close).
- Generated Keymojis and passphrases never leave the browser.
- No n8n, account system, AI Story Mode, analytics, or network calls exist in the extension (`data_collection_permissions.required: ["none"]` for Firefox AMO).
