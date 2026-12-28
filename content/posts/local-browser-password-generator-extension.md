---
title: "Local Browser Password Generator Extension: Zero-Network MV3"
slug: "local-browser-password-generator-extension"
description: "How a local Manifest V3 password generator works inside password fields with zero host_permissions, zero network calls, and closed Shadow DOM."
status: draft
author: christopher-matt
datePublished: "2026-12-26"
dateModified: "2026-12-26"
category: "password-security"
cluster: "password-security"
type: "article"
tags: ["password-manager", "privacy"]
keywords: ["password generator chrome extension", "local browser password generator extension", "manifest v3 password generator"]
sources: [{"title": "Chrome Extensions Manifest V3 Overview", "url": "https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3", "publisher": "Chrome for Developers", "accessed": "2026-12-26"}, {"title": "MDN Crypto.getRandomValues()", "url": "https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues", "publisher": "MDN Web Docs", "accessed": "2026-12-26"}]
image: {"src": "", "alt": ""}
---

## TL;DR

A local browser password generator creates high-entropy passwords directly inside password fields using the Web Crypto API (`crypto.getRandomValues`) without syncing secrets to a cloud vault or requesting `host_permissions`. The [Keymoji Browser Extension](/extension/) pairs zero network calls with closed Shadow DOM isolation and masked-by-default fields.

## Why local generation beats cloud autofill for fresh signups

Outline:
- Compare generating unique credentials locally at signup vs. reusing a memorable pattern or syncing to third-party servers.
- Link to core password hygiene in [Password Security: Habits That Actually Stick](/blog/password-security/).

## Zero-network Manifest V3 architecture

Outline:
- Explain why `0 host_permissions` and `0 web_accessible_resources` reduce fingerprinting and attack surface under Chrome MV3 and Firefox 140+.
- Explain unbiased rejection sampling on `crypto.getRandomValues()` (MDN Web Crypto).

## In-field UX without page interference

Outline:
- Closed Shadow DOM `30x30` trigger with one-shot checkmark-to-logo mount blend and clearance for native browser reveal-eye buttons.
- Masked dots by default with click-to-reveal and auto-revert on blur, form reset, undo, or popover close.
- Link to [Keymoji Browser Extension](/extension/) for Chrome, Edge, Brave, and Firefox packages.

## FAQ

### Does a local password generator extension send my password to a server?

No. Local generators compute every character inside your browser via `crypto.getRandomValues()` and keep zero network calls, zero analytics, and zero password storage.

### Why does closed Shadow DOM matter for an in-field password icon?

Closed Shadow DOM prevents page scripts from reading generated preview text or styling over the trigger, and avoids exposing `web_accessible_resources` URLs for extension fingerprinting.
