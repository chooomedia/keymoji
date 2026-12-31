---
title: "Local Browser Password Generator Extension: Zero-Network MV3"
slug: "local-browser-password-generator-extension"
description: "How a local Manifest V3 password generator works inside password fields with zero host_permissions, zero network calls, and closed Shadow DOM."
status: published
author: christopher-matt
datePublished: "2026-12-26"
dateModified: "2026-12-31"
category: "password-security"
cluster: "password-security"
type: "article"
tags: ["password-manager", "privacy"]
keywords: ["password generator chrome extension", "local browser password generator extension", "manifest v3 password generator"]
sources: [{"title": "Chrome Extensions Manifest V3 Overview", "url": "https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3", "publisher": "Chrome for Developers", "accessed": "2026-12-31"}, {"title": "MDN Crypto.getRandomValues()", "url": "https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues", "publisher": "MDN Web Docs", "accessed": "2026-12-31"}, {"title": "MDN Element.attachShadow()", "url": "https://developer.mozilla.org/en-US/docs/Web/API/Element/attachShadow", "publisher": "MDN Web Docs", "accessed": "2026-12-31"}, {"title": "Firefox Built-in Data Consent (data_collection_permissions)", "url": "https://extensionworkshop.com/documentation/develop/firefox-builtin-data-consent/", "publisher": "Mozilla Extension Workshop", "accessed": "2026-12-31"}]
image: {"src":"images/local-browser-password-generator-extension/local-browser-extension-closed-shadow-dom.webp","alt":"Minimalist browser window framing a glowing four-dot password field with a golden key trigger icon surrounded by a protective double ring","width":1344,"height":756}
---

## TL;DR

A local browser password generator creates high-entropy passwords directly inside signup fields using the Web Crypto API (`crypto.getRandomValues()`) without syncing secrets to a cloud server or requesting `host_permissions`. The [Keymoji Browser Extension](/extension/) pairs zero network calls with closed Shadow DOM isolation, masked-by-default output, and automatic ASCII passphrase fallback.

Most browser password extensions bundle generation with a remote vault, telemetry, and broad background permissions. If you only want fresh, strong passwords right where you create an account, a local Manifest V3 generator shrinks the attack surface dramatically while keeping your credentials inside the browser tab.

## Why generate passwords locally inside signup fields?

The hardest moment to keep good password habits is a quick signup form on an unfamiliar site. Opening a separate tab, inventing a unique string, switching back, and pasting it invites shortcuts like reusing an old favorite with a new number at the end.

A local in-field generator removes that friction without introducing a new cloud database to trust. Every character is computed on your device right before insertion, and nothing is written to a remote account or analytics endpoint. You remain free to save the generated password in your operating system keychain, a standalone password manager, or your own memory when you pick an emoji sequence or short passphrase. For the broader habits behind unique credentials, read [Password Security: Habits That Actually Stick](/blog/password-security/).

## What makes a zero-network Manifest V3 architecture safer?

Manifest V3 was introduced by Chrome to tighten extension security, move away from remotely hosted code, and encourage narrower permissions ([Chrome for Developers](https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3)). Even under MV3, many extensions still ask for sweeping background host permissions so they can make cross-origin API calls or sync data silently.

A strictly local generator does not need background network access at all. In the [Keymoji Browser Extension](/extension/) (v0.2.1), the manifest declares only three minimal permissions:

- `storage`: saves non-secret user preferences and per-hostname generation presets (length, mode, separator, mute state).
- `clipboardWrite`: copies a generated credential when you click Copy or when a form blocks direct value insertion.
- `activeTab`: lets the popup read the active tab's hostname when you explicitly open the toolbar action.

Equally important is what the manifest leaves out:

| Manifest field | Typical cloud extension | Keymoji local extension | Practical security benefit |
| --- | --- | --- | --- |
| `host_permissions` | Often `<all_urls>` or API domains | Omitted (`0` entries) | No privileged background `fetch` to external servers |
| `web_accessible_resources` | Icons, fonts, CSS exposed to pages | Omitted (`0` entries) | Blocks website scripts from fingerprinting the extension via `chrome-extension://` URLs |
| Network / telemetry calls | Sync, crash reports, analytics | None (`0` requests) | Generated passwords and visited hostnames stay on your machine |
| Firefox `data_collection_permissions` | Often declares telemetry or personal data | `required: ["none"]` | Declares zero data collection under Firefox 140+ built-in consent |

Mozilla's extension consent model for Firefox 140+ (and Firefox for Android 142+) lets add-ons explicitly declare `data_collection_permissions.required: ["none"]` in `manifest.json` when user data stays entirely on the device ([Mozilla Extension Workshop](https://extensionworkshop.com/documentation/develop/firefox-builtin-data-consent/)). Because the bundle executes purely offline and excludes remote APIs or analytics code, that declaration matches the shipped behavior.

## How unbiased Web Crypto generation works offline

Client-side JavaScript has two very different ways to generate random numbers: `Math.random()` and `crypto.getRandomValues()`. `Math.random()` is a fast pseudo-random generator meant for UI animations and games, never for security secrets.

The Web Crypto API's `crypto.getRandomValues()` fills a typed array with cryptographically strong random values sourced from the operating system's entropy pool ([MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues)). Converting a 32-bit random integer into an index inside an emoji list or word list still requires one subtle detail: avoiding modulo bias.

If you take `randomUint32 % poolSize` directly when `2^32` is not evenly divisible by `poolSize`, lower indices appear slightly more often than upper indices. Rejection sampling eliminates that skew completely:

1. Compute the largest multiple of `poolSize` that fits inside `2^32` (`Math.floor(0x100000000 / poolSize) * poolSize`).
2. Draw a 32-bit unsigned integer from `crypto.getRandomValues(new Uint32Array(1))`.
3. If the number falls at or above that threshold, discard it and draw again.
4. Take `candidate % poolSize` only from the unbiased range.

Keymoji applies this exact rejection-sampling helper across both its 1,910-emoji pool (using a Fisher-Yates shuffle for 3 to 9 unique emojis) and its 256-word curated ASCII passphrase list (3 to 6 words plus an optional two-digit suffix).

## How closed Shadow DOM protects in-field password UX

Injecting a clickable button directly into arbitrary login pages is notoriously fragile. Page CSS rules can warp button sizing, JavaScript frameworks can overwrite DOM nodes on re-render, and hostile or buggy page scripts can inspect elements injected into the regular light DOM.

Using `element.attachShadow({ mode: "closed" })` isolates both the markup and styles of the injected UI from the host page. Under the DOM specification, a closed shadow root returns `null` when page scripts read `element.shadowRoot`, blocking accidental or opportunistic DOM traversal from third-party scripts on the site ([MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/API/Element/attachShadow)).

Inside Keymoji's content script, that isolation pairs with four practical UX safeguards:

- **Inline vector icon with zero exposed asset URLs:** The `30x30` in-field trigger renders its SVG mark directly inside the closed Shadow DOM instead of loading a file from `web_accessible_resources`, preventing extension detection scripts from probing for installed add-ons.
- **Collision avoidance around native reveal buttons:** Browsers like Edge, Safari, and custom React forms place their own "show password" eye icon inside the right edge (or left edge in RTL layouts) of password inputs. A `ResizeObserver` and `MutationObserver` measure sibling buttons and input padding so the trigger stays clear of existing controls across single-page app route changes and open Shadow DOM forms.
- **Masked preview and auto-revert:** Newly inserted passwords remain masked as dots by default, with an optional click-to-reveal that reverts automatically on field blur, form reset, undo, or popover close.
- **Volatile Undo snapshot:** If you trigger generation on a field that already had text, the previous value stays only in volatile tab memory for up to 15 seconds (or until the popover closes) so you can revert in one click without ever writing a password to `chrome.storage`.

## Domain-scoped "No-Store" presets and clipboard hygiene

A common frustration with password generators is repeating the same settings every time you visit a strict site. Storing passwords locally would create a vault you have to secure and back up; storing *only* generation preferences avoids that entirely.

Keymoji implements a domain-scoped "No-Store" ruleset keyed strictly by normalized hostname (never full URLs, query strings, or paths) with a 200-domain least-recently-used cap. An explicit key allowlist strips any unrecognized property before writing to browser storage, so only parameters like `mode` (`emoji` or `passphrase`), `length`, `separator`, `policyPreset`, and `disableInFieldIcon` can ever be saved.

When you copy a generated password to the clipboard, an optional auto-clear timer (`30s`, `60s`, or `120s`) helps prevent credentials from lingering in clipboard history. Instead of keeping the plaintext password in memory to verify whether the clipboard still holds your secret, the clipboard guard computes an ephemeral SHA-256 digest via `crypto.subtle.digest()` in volatile memory. When the timer fires, it only clears the clipboard if the tab still has focus and the current job matches that digest, leaving anything else you copied later untouched.

If a site rejects Unicode altogether, the extension pairs these local presets with automatic fallback to hyphenated ASCII passphrases. You can read how the two formats compare in [Emoji Passwords](/blog/emoji-passwords/), try the standalone web tool to [generate a memorable emoji password](/), or download the signed Chromium and Firefox packages directly on the [Keymoji Browser Extension](/extension/) page. This technical overview was written by [Christopher Matt](/author/christopher-matt/).

## FAQ

### Does a local password generator extension send my password to a server?

No. Local generators compute every character inside your browser via `crypto.getRandomValues()` and keep all output on your device without sending network requests or storing generated passwords remotely.

### Why does closed Shadow DOM matter for an in-field password icon?

A closed Shadow DOM (`attachShadow({ mode: "closed" })`) prevents page stylesheets from breaking the trigger layout, hides the shadow root from page scripts, and lets the extension inline its SVG icon without exposing `web_accessible_resources` URLs.

### Does the Keymoji Browser Extension replace a password manager?

No. Keymoji is a local password generator and never stores your passwords. You can use it alongside your browser keychain, a dedicated password manager, or memorable per-account sequences backed by two-factor authentication.

### Why does the extension declare zero `host_permissions`?

Because generation, policy detection, and hostname presets all run locally inside the active page and extension storage, there is no remote API to call in the background. Omitting `host_permissions` minimizes what the extension can access.
