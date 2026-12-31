---
title: "Browser Extension Privacy Checklist for Password Generators"
slug: "browser-extension-privacy-permissions-checklist"
description: "Audit password generator extensions before installing: host_permissions, web_accessible_resources, storage.local hygiene, and Firefox AMO declarations."
status: published
author: christopher-matt
datePublished: "2026-12-26"
dateModified: "2026-12-31"
category: "password-security"
cluster: "password-security"
type: "article"
tags: ["privacy", "password-manager"]
keywords: ["safe password generator extension", "firefox data_collection_permissions none", "browser extension privacy audit"]
sources: [{"title": "Firefox Built-in Data Collection Consent", "url": "https://extensionworkshop.com/documentation/develop/firefox-builtin-data-consent/", "publisher": "Mozilla Extension Workshop", "accessed": "2026-12-31"}, {"title": "Chrome Extensions Declare Permissions", "url": "https://developer.chrome.com/docs/extensions/develop/concepts/declare-permissions", "publisher": "Chrome for Developers", "accessed": "2026-12-31"}, {"title": "Chrome Extensions Web-Accessible Resources", "url": "https://developer.chrome.com/docs/extensions/reference/manifest/web-accessible-resources", "publisher": "Chrome for Developers", "accessed": "2026-12-31"}, {"title": "NIST SP 800-63B-4 Section 3.1.1.2", "url": "https://pages.nist.gov/800-63-4/sp800-63b.html", "publisher": "NIST", "accessed": "2026-12-31"}]
image: {"src":"images/browser-extension-privacy-permissions-checklist/extension-privacy-permissions-audit-shield.webp","alt":"Golden puzzle-piece extension icon inside a magnifying lens and shield connected by dotted lines to three checked permission cards","width":1344,"height":756}
---

## TL;DR

Before installing a password generator extension, verify four concrete manifest and runtime signals: zero `host_permissions`, zero `web_accessible_resources`, zero passwords written to `storage.local`, and zero outbound network requests. The [Keymoji Browser Extension](/extension/) passes all four checks and declares `data_collection_permissions.required: ["none"]` for Firefox 140+.

Browser extensions sit inside the same tab where you type banking logins, recovery codes, and email passwords. Because store descriptions are written by marketing teams rather than auditors, checking the manifest and running a quick DevTools inspection gives you direct proof of what an add-on can actually read or transmit.

## Why permission hygiene matters for password tools

A standalone password generator has one job: draw cryptographic randomness locally and hand you a fresh secret inside a signup form. Unlike a cloud-synced vault, it has no reason to contact an external API, read cookies on other origins, or expose static bundle files to every web page you visit.

Chrome's extension documentation advises developers to request the narrowest set of permissions needed and to prefer explicit user-invoked access such as `activeTab` over broad host access ([Chrome for Developers](https://developer.chrome.com/docs/extensions/develop/concepts/declare-permissions)). When a simple generator asks for sweeping permissions anyway, you inherit extra risk every time that extension updates or changes ownership.

## What `host_permissions` and `web_accessible_resources` expose

Two keys inside `manifest.json` reveal most of an extension's real footprint before you even run it.

### `host_permissions`

Declaring `host_permissions` (such as `<all_urls>` or `https://*/*`) gives an extension's background service worker privileged cross-origin network access and can unlock access to cookies or request headers on matching sites ([Chrome for Developers](https://developer.chrome.com/docs/extensions/develop/concepts/declare-permissions)). For a local generator, background network requests serve no functional purpose.

### `web_accessible_resources`

Listing icons, stylesheets, or HTML files under `web_accessible_resources` allows regular websites to load assets from `chrome-extension://<id>/...` or `moz-extension://<uuid>/...` ([Chrome for Developers](https://developer.chrome.com/docs/extensions/reference/manifest/web-accessible-resources)). Trackers and anti-bot scripts routinely probe those paths to detect which privacy or security extensions you have installed, turning an asset list into a browser fingerprint vector.

Inlining SVG icons and CSS directly inside a closed Shadow DOM eliminates `web_accessible_resources` altogether while keeping the in-field button styled cleanly across sites.

| Manifest or runtime check | Low-risk local generator | Warning sign to question |
| --- | --- | --- |
| `host_permissions` | Omitted (`0` entries) | `<all_urls>` or external API endpoints |
| `web_accessible_resources` | Omitted (`0` entries) | Exposed icons, fonts, or iframes accessible to every origin |
| `permissions` array | Narrow local scopes (`storage`, `clipboardWrite`, `activeTab`) | `cookies`, `webRequest`, `history`, or `tabs` without a clear feature |
| Outbound network traffic | Zero requests during generation and popup use | Analytics pings, remote wordlists, or telemetry beacons |
| `storage.local` contents | Hostname-scoped UI presets only | Stored passwords, full URLs, query strings, or user identifiers |

## How to audit an extension in 60 seconds with DevTools

You do not need to read thousands of lines of source code to catch an over-reaching password generator. Install the extension in a fresh test browser profile and run four quick checks.

### 1. Inspect `manifest.json`

In Chromium browsers, open `chrome://extensions`, enable Developer mode, copy the extension ID, or download the source/zip package (Keymoji publishes both signed packages and `SHA256SUMS.txt` on the [Keymoji Browser Extension](/extension/) page). Open `manifest.json` and check `permissions`, `host_permissions`, and `web_accessible_resources`.

### 2. Watch the Network tab during generation

Open the extension popup, right-click inside it, and select **Inspect**. Switch to the **Network** tab, check **Preserve log**, and generate five passwords in a row. Then test the in-field button on a dummy signup form with DevTools open on that page. A strictly local generator produces zero outbound requests.

### 3. Dump `storage.local` from the extension console

Inside the popup's DevTools **Console**, run:

```js
chrome.storage.local.get(null, data => console.log(data));
```

(In Firefox, open `about:debugging#/runtime/this-firefox`, click **Inspect** on the add-on, and run `await browser.storage.local.get(null)`.)

Look at every key and value returned. A true "no-store" generator saves only lightweight preferences such as language, default length, separator, or per-hostname presets. If you see generated passwords, full page URLs, query parameters, or tracking IDs in storage, uninstall the tool immediately.

### 4. Verify offline generation

Turn off Wi-Fi or toggle **Offline** in the DevTools Network panel and generate a new password. Client-side generators built on `crypto.getRandomValues()` work identically offline because every calculation happens inside your browser.

## What Firefox `data_collection_permissions: none` means

Starting with Firefox 140 on desktop (and Firefox 142 on Android), Mozilla introduced built-in data collection consent declared directly in `manifest.json` under `browser_specific_settings.gecko.data_collection_permissions` ([Mozilla Extension Workshop](https://extensionworkshop.com/documentation/develop/firefox-builtin-data-consent/)).

When an extension declares:

```json
"data_collection_permissions": {
    "required": ["none"]
}
```

the author is making a structured, enforceable declaration to Mozilla and to users during installation that the add-on transmits zero personal or technical telemetry data off the device ([Mozilla Extension Workshop](https://extensionworkshop.com/documentation/develop/firefox-builtin-data-consent/)).

The [Keymoji Browser Extension](/extension/) (v0.2.1) pairs that Firefox declaration with a strict key-allowlisted `domainRules` storage layer (capped at 200 normalized hostnames, storing only generation parameters such as `mode`, `length`, `separator`, `policyPreset`, and `disableInFieldIcon`) and omits `host_permissions` and `web_accessible_resources`. Full privacy details are documented in the [Keymoji Privacy Policy](/privacy/).

## Putting extension hygiene into your password routine

Auditing your generator takes one minute up front and pays off on every new signup afterward. Pair a verified local generator with long, unique credentials per account as recommended by [NIST SP 800-63B-4 (2025)](https://pages.nist.gov/800-63-4/sp800-63b.html) and two-factor authentication on sensitive accounts.

For broader credential habits, read [Password Security: Habits That Actually Stick](/blog/password-security/), explore visual sequences in [Emoji Passwords](/blog/emoji-passwords/), or [generate a memorable emoji password](/) directly in the web app without installing anything first. This checklist was written by [Christopher Matt](/author/christopher-matt/).

## FAQ

### What permissions does a local password generator extension actually need?

A strictly local generator needs only narrow capabilities such as `storage` for non-secret settings, `clipboardWrite` for explicit copy actions, and `activeTab` for reading the active tab's hostname when you open the popup. It does not need `host_permissions` or `web_accessible_resources`.

### How can I verify an extension stores zero passwords locally?

Inspect the extension popup in DevTools and run `chrome.storage.local.get(null, console.log)` (or `await browser.storage.local.get(null)` in Firefox). A no-store generator will contain only small preference keys such as mode, length, and separator keyed by hostname, with zero password strings or full URLs.

### Does `data_collection_permissions: ["none"]` work in Chrome too?

No. `data_collection_permissions` is a Mozilla manifest key for Firefox 140+ (and Firefox for Android 142+). On Chromium browsers, verify the equivalent behavior via the Chrome Web Store Privacy Practices tab alongside a quick DevTools Network and `storage.local` check.

### Why should a password generator avoid `web_accessible_resources`?

Files listed in `web_accessible_resources` can be probed by websites to fingerprint installed extensions. Inlining icons and styles inside a closed Shadow DOM avoids exposing any extension URLs to host pages.
