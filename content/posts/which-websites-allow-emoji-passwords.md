---
title: "Which Websites Allow Emoji Passwords? Tested Providers"
slug: "which-websites-allow-emoji-passwords"
description: "See which websites accept emoji passwords in 2025-2026 tests, what special characters are allowed, and when to switch to an ASCII passphrase."
status: draft
author: christopher-matt
datePublished: "2026-12-31"
dateModified: "2026-12-31"
category: "emoji-passwords"
cluster: "emoji-passwords"
type: "article"
tags: ["privacy", "password-manager"]
keywords: ["what special characters are allowed in passwords", "special characters in passwords", "which websites allow emoji passwords", "allowed characters in password"]
sources: [{"title": "How to use emoji in passwords", "url": "https://www.kaspersky.com/blog/how-to-use-emoji-in-passwords/49437/", "publisher": "Kaspersky Daily", "accessed": "2026-12-31"}, {"title": "Can You Use Emojis in Passwords?", "url": "https://www.gadgethacks.com/how-to/emoji-in-passwords/", "publisher": "Gadget Hacks", "accessed": "2026-12-31"}, {"title": "NIST SP 800-63B-4 Section 3.1.1.2", "url": "https://pages.nist.gov/800-63-4/sp800-63b.html", "publisher": "NIST", "accessed": "2026-12-31"}, {"title": "Unicode FAQ: UTF-8, UTF-16, UTF-32", "url": "https://unicode.org/faq/utf_bom.html", "publisher": "Unicode Consortium", "accessed": "2026-12-31"}]
image: {"src":"images/which-websites-allow-emoji-passwords/emoji-password-supported-providers-routing.webp","alt":"Glowing smiling emoji coin routing along golden dotted tracks into four glowing checked website windows while two darker windows branch into a hyphenated passphrase pill","width":1344,"height":756}
---

## TL;DR

Modern UTF-8 services including Dropbox, OpenAI (ChatGPT), Canva, eBay, Facebook, Quora, Reddit, Spotify, Stack Overflow, and X accepted emoji passwords in published 2025 tests. Legacy banks, payment portals, and several major ecosystems still limit passwords to 7-bit ASCII characters, so switching to a hyphenated ASCII passphrase avoids signup lockouts.

Before setting an emoji password on an important account, you want to know two things: which major platforms actually accept Unicode characters today, and what happens if a login form quietly rejects or truncates them. Password policies shift without notice, so relying on recent published tests and local form checks beats guessing from decade-old blog lists.

## Which websites accept emoji passwords in recent tests?

The providers shown in the compatibility slider on the Keymoji homepage and the [Keymoji Browser Extension](/extension/) page are curated strictly from tests published in 2025 onward (reviewed December 28, 2026). Older 2015-2019 lists are excluded because authentication backends change frequently.

| Provider | Domain | Emoji password status (2025 tests) | Published test source |
| --- | --- | --- | --- |
| Dropbox | `dropbox.com` | Accepted | [Kaspersky Daily (2025)](https://www.kaspersky.com/blog/how-to-use-emoji-in-passwords/49437/), [Gadget Hacks (2025-03-07)](https://www.gadgethacks.com/how-to/emoji-in-passwords/) |
| OpenAI (ChatGPT) | `openai.com` | Accepted | [Kaspersky Daily (2025)](https://www.kaspersky.com/blog/how-to-use-emoji-in-passwords/49437/), [Gadget Hacks (2025-03-07)](https://www.gadgethacks.com/how-to/emoji-in-passwords/) |
| Canva | `canva.com` | Accepted | [Gadget Hacks (2025-03-07)](https://www.gadgethacks.com/how-to/emoji-in-passwords/) |
| eBay | `ebay.com` | Accepted | [Gadget Hacks (2025-03-07)](https://www.gadgethacks.com/how-to/emoji-in-passwords/) |
| Facebook | `facebook.com` | Accepted | [Gadget Hacks (2025-03-07)](https://www.gadgethacks.com/how-to/emoji-in-passwords/) |
| Quora | `quora.com` | Accepted | [Gadget Hacks (2025-03-07)](https://www.gadgethacks.com/how-to/emoji-in-passwords/) |
| Reddit | `reddit.com` | Accepted | [Gadget Hacks (2025-03-07)](https://www.gadgethacks.com/how-to/emoji-in-passwords/) |
| Spotify | `spotify.com` | Accepted | [Gadget Hacks (2025-03-07)](https://www.gadgethacks.com/how-to/emoji-in-passwords/) |
| Stack Overflow | `stackoverflow.com` | Accepted | [Gadget Hacks (2025-03-07)](https://www.gadgethacks.com/how-to/emoji-in-passwords/) |
| X | `x.com` | Accepted | [Gadget Hacks (2025-03-07)](https://www.gadgethacks.com/how-to/emoji-in-passwords/) |

Two practical caveats apply to every provider table, including this one:

1. **Policies change without announcement.** A service can accept Unicode on web signups while an older iOS, Android, or desktop companion app applies stricter validation. Always test login on every device you use right after changing a password.
2. **Contradictory cases stay off the slider.** For example, Amazon appeared as accepting in Gadget Hacks' March 2025 test, while Keymoji's local extension fallback list (`providerRules.json`) routes `amazon.com` and `amazon.de` to hyphenated ASCII passphrases because regional storefronts and legacy login flows behave inconsistently. Because those signals conflict, Amazon is intentionally excluded from the verified slider until behavior is consistent.

## What special characters are allowed in passwords under current standards?

When people search what special characters are allowed in passwords, they usually hit a confusing gap between official security standards and what an individual website actually validates.

Under **NIST SP 800-63B-4 Section 3.1.1.2 (July 2025)**, verifiers should accept **all printing ASCII characters** (letters, digits, spaces, and punctuation such as `! @ # $ % ^ & * ( ) - _ = + [ ] { } ; : , . / ?`) as well as **Unicode characters**, including emojis and non-Latin scripts ([NIST SP 800-63B-4, 2025](https://pages.nist.gov/800-63-4/sp800-63b.html)). The same section states that services should allow passwords of at least 64 characters and shall not enforce mandatory character-type rules.

In reality, websites fall into three character-policy tiers:

| Policy tier | Characters accepted | Typical examples | Recommended credential format |
| --- | --- | --- | --- |
| Full Unicode / UTF-8 | Printable ASCII, spaces, accented letters, and emojis | Modern web platforms (Dropbox, OpenAI, Reddit, Spotify, Stack Overflow) | 6 to 9 random emojis or a long random passphrase |
| Printable 7-bit ASCII | `A-Z`, `a-z`, `0-9`, and standard ASCII punctuation | Enterprise identity portals, payment providers, cloud billing panels | Hyphenated ASCII passphrase (4 to 6 words) or 16+ random ASCII chars |
| Restricted legacy ASCII | Letters, numbers, and a short subset of symbols; often `maxlength` 16-20 | Older retail banking portals, telecom logins, government forms | Compact hyphenated ASCII passphrase sized to `maxlength` |

## Why do major providers still reject emojis or certain symbols?

Even large technology companies often keep legacy authentication layers running underneath a modern front end. Three concrete technical limits explain why emojis or unusual special characters fail on those sites.

### 1. Strict 7-bit ASCII regex allowlists

Front-end HTML `pattern` attributes and backend validators frequently match against fixed character classes such as `[A-Za-z0-9!@#$%^&*-_]`. Any character outside 7-bit ASCII fails validation immediately, even when the database could store UTF-8 text.

### 2. UTF-16 code units vs. visible emojis (`maxlength`)

HTML `input[maxlength]` and JavaScript `.length` count **UTF-16 code units**, not visible glyphs. Because emojis live above `U+FFFF`, a single standard emoji consumes 2 UTF-16 code units (a surrogate pair), and compound ZWJ emojis can consume 4 to 7 code units ([Unicode Consortium](https://unicode.org/faq/utf_bom.html)).

On a form with `maxlength="20"`, nine emojis require at least 18 UTF-16 code units and frequently exceed 20, causing silent truncation at the end of the password.

### 3. UTF-8 byte length and 72-byte `bcrypt` caps

Under UTF-8, a standard ASCII letter uses 1 byte, while a basic emoji uses 4 bytes and multi-codepoint emoji sequences can use 8 to 20 bytes ([Unicode Consortium](https://unicode.org/faq/utf_bom.html)). Backends that feed raw UTF-8 strings directly into `bcrypt` without pre-hashing truncate inputs past 72 bytes, so some sites block multi-byte Unicode outright rather than risk silent byte truncation.

Because of these constraints, Keymoji's bundled local `providerRules.json` switches straight to hyphenated ASCII passphrases on known strict or capped domains including `apple.com`, `icloud.com`, `paypal.com` (20-character cap), `adobe.com`, `live.com`, `microsoftonline.com`, `postfinance.ch`, `ubs.com`, `raiffeisen.ch`, `sbb.ch`, `swisscom.ch`, and `chase.com`.

## How to check compatibility and entropy safely before changing a password

No open third-party API exists that reports real-time emoji password support across arbitrary websites. Instead of discovering a lockout halfway through a password reset, follow a quick three-step check:

1. **Inspect byte and UTF-16 length locally first.** Open the offline [Password Entropy & Compatibility Calculator](/entropy/) to compare how many bits of entropy, UTF-16 `maxlength` units, and UTF-8 bytes a 6-to-9-emoji sequence uses versus a hyphenated ASCII passphrase or random ASCII string.
2. **Let local form detection switch formats automatically.** Inside signup and reset forms, the zero-network [Keymoji Browser Extension](/extension/) inspects local `pattern` attributes, UTF-16 `maxlength` limits, nearby policy hints, and `providerRules.json` before insertion. When a form blocks Unicode, it switches locally to a hyphenated ASCII passphrase with one-click Undo and zero external requests.
3. **Keep a recovery method ready before rotating.** Confirm that your backup email or two-factor recovery codes are accessible (see [Passkeys & 2FA](/blog/passkeys-2fa/)) before updating a high-value login, then sign out and sign back in immediately to verify acceptance.

If you want to experiment with visual sequences right now, you can [generate a memorable emoji password](/) locally in your browser. For the full background on how visual sequences hold up against guessing, read the [Emoji Passwords: Memorable Security Explained](/blog/emoji-passwords/) pillar and [Password Security: Habits That Actually Stick](/blog/password-security/). This compatibility guide was written by [Christopher Matt](/author/christopher-matt/).

## FAQ

### Which websites allow emoji passwords?

Published 2025 tests from Kaspersky Daily and Gadget Hacks confirmed emoji password acceptance on Dropbox, OpenAI (ChatGPT), Canva, eBay, Facebook, Quora, Reddit, Spotify, Stack Overflow, and X. Because provider policies can change at any time, always verify login on your devices after updating a password.

### What special characters are allowed in most passwords?

Almost all modern websites accept standard printable ASCII symbols such as `! @ # $ % ^ & * - _ + = ?`, and NIST SP 800-63B-4 recommends accepting all printable ASCII characters, spaces, and Unicode characters including emojis. Legacy banking and enterprise portals may restrict passwords to a smaller subset of 7-bit ASCII symbols.

### Why is Amazon not listed in Keymoji's supported provider slider?

Although Gadget Hacks listed Amazon in its 2025 test, real-world regional login flows behave inconsistently and Keymoji's local `providerRules.json` defaults `amazon.com` and `amazon.de` to the hyphenated ASCII passphrase fallback. Keymoji excludes providers with contradictory signals from the verified slider.

### How can I tell if my emoji password will hit a website's character limit?

Count UTF-16 code units (for HTML `maxlength`) and UTF-8 bytes (for 72-byte `bcrypt` limits) rather than visible icons alone. You can check both numbers offline with the [Password Entropy & Compatibility Calculator](/entropy/) or rely on local pre-insert checks in the [Keymoji Browser Extension](/extension/).
