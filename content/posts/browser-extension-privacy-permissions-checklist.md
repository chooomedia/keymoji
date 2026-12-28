---
title: "Browser Extension Privacy Permissions: Password Tool Checklist"
slug: "browser-extension-privacy-permissions-checklist"
description: "Audit password generator extensions before installing: host_permissions, web_accessible_resources, storage.local hygiene, and Firefox AMO declarations."
status: draft
author: christopher-matt
datePublished: "2026-12-26"
dateModified: "2026-12-26"
category: "password-security"
cluster: "password-security"
type: "article"
tags: ["privacy", "password-manager"]
keywords: ["safe password generator extension", "firefox data_collection_permissions none", "browser extension privacy audit"]
sources: [{"title": "Firefox Built-in Data Collection Consent", "url": "https://extensionworkshop.com/documentation/develop/firefox-builtin-data-consent/", "publisher": "Mozilla Extension Workshop", "accessed": "2026-12-26"}, {"title": "Chrome Extensions Declare Permissions", "url": "https://developer.chrome.com/docs/extensions/develop/concepts/declare-permissions", "publisher": "Chrome for Developers", "accessed": "2026-12-26"}]
image: {"src": "", "alt": ""}
---

## TL;DR

Before installing any password generator extension, inspect four manifest and runtime signals: zero `host_permissions`, zero `web_accessible_resources`, zero passwords written to `storage.local`, and zero outbound network requests. The [Keymoji Browser Extension](/extension/) enforces all four and declares `data_collection_permissions: none` on Firefox.

## What `host_permissions` and `web_accessible_resources` actually expose

Outline:
- Explain why broad `host_permissions` grant network/cookie access across origins and how `web_accessible_resources` enables extension fingerprinting.
- Reference Chrome MV3 permission guidelines and link to [Keymoji Privacy Policy](/privacy/).

## Auditing `storage.local` and network silence yourself

Outline:
- Practical 60-second DevTools check (`chrome.storage.local.get` / `browser.storage.local.get` + Network tab) verifying only hostname-scoped generation presets are saved — never passwords, full URLs, or query strings.

## Firefox AMO `data_collection_permissions: none`

Outline:
- Explain Mozilla's manifest declaration for Firefox 140+ extensions that collect zero user data.
- Link to [Keymoji Browser Extension](/extension/) and [Password Security: Habits That Actually Stick](/blog/password-security/).

## FAQ

### What permissions does a local password generator extension actually need?

Only minimal local capabilities such as `storage` for non-secret preferences, `clipboardWrite` for explicit copy actions, and `activeTab` for reading the active hostname — with zero `host_permissions`.

### How can I verify an extension stores zero passwords locally?

Open the extension's DevTools console and inspect `storage.local`. A no-store generator will contain only small preset keys (mode, length, separator) keyed by hostname and zero password strings.
