---
title: "How to Generate a Strong Password That Sticks"
slug: "how-to-generate-a-password"
description: "Learn how to generate a password using length, true randomness, and per-account uniqueness, plus when to pick random strings, passphrases, or emojis."
status: published
author: christopher-matt
datePublished: "2026-12-31"
dateModified: "2026-12-31"
category: "password-security"
cluster: "password-security"
type: "article"
tags: ["password-manager", "privacy", "2fa"]
keywords: ["how to generate a password", "how to generate password", "how to generate a strong password", "how long should a password be"]
sources: [{"title": "NIST SP 800-63B-4 Section 3.1.1.2", "url": "https://pages.nist.gov/800-63-4/sp800-63b.html", "publisher": "NIST", "accessed": "2026-12-31"}, {"title": "Use Strong Passwords", "url": "https://www.cisa.gov/audiences/individuals-and-families/use-strong-passwords", "publisher": "CISA", "accessed": "2026-12-31"}, {"title": "OWASP Authentication Cheat Sheet", "url": "https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html", "publisher": "OWASP", "accessed": "2026-12-31"}, {"title": "MDN Crypto.getRandomValues()", "url": "https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues", "publisher": "MDN Web Docs", "accessed": "2026-12-31"}]
image: {"src":"images/how-to-generate-a-password/cryptographic-password-generator-dice-shield.webp","alt":"Three glowing golden dice emitting circuit trails into a six-dot password capsule protected by a layered golden shield emblem","width":1344,"height":756}
---

## TL;DR

To generate a strong password, use a cryptographic random generator (such as `crypto.getRandomValues()` in your browser or password manager) to create a unique credential of at least 16 characters, 5 random words, or 6 to 9 random emojis per account. Never invent passwords in your head or reuse them across websites.

Most weak passwords come from human habits rather than missing symbols. When you try to invent a password manually at a signup screen, you naturally fall back on familiar words, keyboard walks, or small edits to an older password. Generating the secret with a real random source removes human predictability in a single step.

## How to generate a password step by step

Follow these four steps whenever you create a new account or rotate an exposed login:

1. **Pick a format that fits how you will sign in.** Choose a 16-to-20-character random ASCII string if a password manager will autofill it, a hyphenated passphrase if you have to type it on legacy forms or devices, or a 6-to-9-emoji sequence on modern UTF-8 sites when you want a visual memory aid.
2. **Use a local cryptographic generator.** Generate the credential with a password manager, your operating system keychain, or a browser-local tool powered by Web Crypto (`crypto.getRandomValues()`), which draws from the operating system's cryptographic random source ([MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues)). Avoid online tools that send generated passwords back from a remote server.
3. **Check the site's input rules before saving.** Watch for `maxlength` caps or ASCII-only restrictions so the form does not silently cut off the end of your password. If a legacy form rejects emojis or symbols, switch immediately to a hyphenated ASCII passphrase rather than shortening your password.
4. **Keep it unique and add a second factor.** Use that generated password on exactly one site. On email, banking, work, and cloud accounts, turn on passkeys or an authenticator app right after signup so a stolen password alone cannot open the account (see [Passkeys & 2FA](/blog/passkeys-2fa/)).

## How long should a password be in 2026?

Length does the heavy lifting in modern password security. CISA recommends using a unique, randomly generated password of **at least 16 characters** for every account ([CISA](https://www.cisa.gov/audiences/individuals-and-families/use-strong-passwords)).

Standards from NIST and OWASP align on prioritizing length over tricky symbol mixes:

- **NIST SP 800-63B-4 (July 2025)** sets a minimum length floor of 8 characters for user-chosen passwords (with at least 15 characters recommended when passwords are the sole authentication factor), instructs services to accept at least 64 characters, and explicitly prohibits mandatory composition rules such as forcing uppercase letters, digits, and special characters ([NIST SP 800-63B-4, 2025](https://pages.nist.gov/800-63-4/sp800-63b.html)).
- **OWASP** similarly recommends supporting passwords up to at least 64 characters and avoiding composition rules that nudge people toward predictable substitutions ([OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)).

In practice, aim higher than bare minimums whenever a website allows it:

- **Random ASCII password:** 16 to 20 characters.
- **Random word passphrase:** 4 to 6 independent words separated by hyphens (prefer 5+ words from a large wordlist for high-value accounts).
- **Random emoji password:** 6 to 9 emojis drawn from a large pool such as Keymoji's 1,910-emoji set (~65 to ~98 bits of entropy).

## Random string vs. passphrase vs. emoji password: which should you generate?

All three formats resist offline guessing well when they are truly random and long enough. The right choice depends on whether you rely on autofill or need to recall and type the secret yourself.

| Format | Example structure | Best use case | Main limitation |
| --- | --- | --- | --- |
| Random ASCII string | 16 to 20 mixed letters, digits, symbols | Accounts autofilled by a password manager | Hard to type accurately on TVs, consoles, or shared machines |
| Hyphenated ASCII passphrase | 4 to 6 random words + hyphen (`Cedar-Lantern-River-Spark42`) | Master passwords, device unlocks, banking, and ASCII-only portals | Can hit short `maxlength` caps on very old forms |
| Emoji password | 6 to 9 random emojis from a 1,910-emoji pool | Everyday modern UTF-8 accounts where visual recall helps | Rejected by legacy sites with strict 7-bit ASCII allowlists |

If you want to test visual sequences right away, you can [generate a memorable emoji password](/) in your browser without creating an account. For everyday signups across mixed websites, the [Keymoji Browser Extension](/extension/) inspects local field attributes (`pattern`, `maxlength`, and helper hints) plus a bundled local `providerRules.json` list and automatically switches from emojis to hyphenated ASCII passphrases whenever a site blocks Unicode.

## What mistakes weaken a generated password?

Even a good generator cannot help if the surrounding workflow reintroduces predictability or exposure.

### Editing a generated password by hand

Swapping the first random word for your birth year or replacing two emojis with your favorite icons shrinks the effective randomness. Accept the generator's full random output, or click regenerate until you get a sequence you like without manually steering the choices.

### Reusing one strong password across multiple accounts

Credential stuffing attacks take leaked email-and-password pairs from one breached store and test them automatically across banking, email, and shopping sites. A 24-character random password used on two accounts fails the moment the weaker site leaks its database. See [Data Breaches](/blog/data-breaches/) for how to prioritize changes after a leak.

### Using server-side generators or `Math.random()`

Some web pages generate passwords on a backend server or call JavaScript's `Math.random()`. Server-side generation creates an unnecessary network hop where logs or proxies could record the output, while `Math.random()` is designed for general programming rather than cryptographic unpredictability. Check that any browser tool runs client-side on top of `crypto.getRandomValues()`.

### Relying on forced periodic rotation

NIST SP 800-63B-4 states that services shall not require users to change passwords arbitrarily on a fixed calendar schedule, because frequent forced resets encourage minor number increments like `Spring2026` to `Summer2026` ([NIST SP 800-63B-4, 2025](https://pages.nist.gov/800-63-4/sp800-63b.html)). Change a password immediately if you suspect compromise, reuse, or a confirmed breach; leave unique, strong passwords alone otherwise.

## How to verify a password generator is private

Before trusting a web page or browser extension to generate credentials, check four concrete details:

1. **Client-side execution:** Generation should continue working if you disconnect from the internet after loading the page or installing the extension.
2. **Minimal permissions:** A browser generator extension does not need `host_permissions` to phone home or `web_accessible_resources` exposed to pages.
3. **Zero password storage (unless it is your chosen vault):** Standalone generators should never write generated secrets into browser sync storage or send telemetry.
4. **Transparent randomness:** Look for documented use of Web Crypto (`crypto.getRandomValues()`) rather than vague claims about "military-grade encryption".

For a complete look at building durable login habits beyond generation alone, read [Password Security: Habits That Actually Stick](/blog/password-security/) and the [Emoji Passwords](/blog/emoji-passwords/) guide. This guide was written by [Christopher Matt](/author/christopher-matt/).

## FAQ

### How do I generate a strong password quickly?

Use a local cryptographic generator inside your password manager, operating system keychain, or a zero-network tool like the [Keymoji Browser Extension](/extension/). Pick at least 16 random ASCII characters, 5 random words, or 6 to 9 random emojis and never reuse it on another site.

### How long should a password be?

CISA recommends at least 16 random characters for every account. NIST SP 800-63B-4 recommends at least 15 characters when a password is used on its own and encourages services to accept passwords of 64 characters or longer.

### Are online password generators safe to use?

Browser-based generators are safe only when generation happens entirely client-side via `crypto.getRandomValues()` with zero network requests for the generated string. Avoid tools that fetch passwords from a remote API or log form inputs.

### Should I use special characters in every password?

You only need special characters when a legacy site requires them. NIST SP 800-63B-4 explicitly advises against mandatory character-type rules because length, randomness, and uniqueness provide far stronger protection than short complex strings.
