---
title: "How Long Should a Password Be? NIST 2027 Guide"
slug: "how-long-should-a-password-be"
description: "How long should a password be under NIST SP 800-63B-4? Compare 15-char minimums, CISA 16-char targets, passphrases, emojis, and UTF-16 or bcrypt caps."
status: published
author: christopher-matt
datePublished: "2026-12-31"
dateModified: "2026-12-31"
category: "password-security"
cluster: "password-security"
type: "article"
tags: ["nist", "entropy", "passphrases"]
keywords: ["how long should a password be", "nist password length", "minimum password length", "password entropy"]
sources: [{"title": "NIST SP 800-63B-4 Section 3.1.1.2", "url": "https://pages.nist.gov/800-63-4/sp800-63b.html", "publisher": "NIST", "accessed": "2026-12-31"}, {"title": "Use Strong Passwords", "url": "https://www.cisa.gov/audiences/individuals-and-families/use-strong-passwords", "publisher": "CISA", "accessed": "2026-12-31"}, {"title": "OWASP Authentication Cheat Sheet", "url": "https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html", "publisher": "OWASP", "accessed": "2026-12-31"}, {"title": "OWASP Password Storage Cheat Sheet", "url": "https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html", "publisher": "OWASP", "accessed": "2026-12-31"}]
image: {"src":"images/how-long-should-a-password-be/password-length-nist-entropy-scale.webp","alt":"Geometric measurement scale comparing short password blocks, long hyphenated word tiles, and glowing golden emoji capsules beneath a layered shield prism","width":1344,"height":756}
---

## TL;DR

For standalone accounts without MFA, **NIST SP 800-63B-4 (July 2025)** mandates a minimum length of **15 characters** (or **8 characters minimum** when paired with MFA), while **CISA** recommends at least **16 characters** for every account. In practical terms, aim for **16+ random ASCII characters**, **5+ random Diceware words**, or **6 to 9 random emojis** (~65 to ~98 bits of entropy), always unique to one service.

Length beats forced symbol tricks because every extra random character multiplies the attacker's search space exponentially. Adding one random character from a 94-character printable ASCII set increases possible combinations by 94×, whereas replacing `a` with `@` inside an 8-character word barely slows modern offline cracking rigs.

## What NIST SP 800-63B-4 and CISA require right now

Modern standards have moved decisively away from short, complex passwords toward longer, unique secrets paired with breach screening (verified as of December 31, 2026):

- **Single-factor minimum (15 characters):** Under **NIST SP 800-63B-4 Section 3.1.1.2**, verifiers SHALL require a minimum of **15 characters** whenever a password is the sole authentication factor ([NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html)).
- **MFA-paired minimum (8 characters):** When a password is used strictly alongside a second factor (such as a FIDO2 passkey or TOTP authenticator), NIST sets the verifier floor at **8 characters** ([NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html)).
- **Maximum length support (at least 64 characters):** Both NIST and OWASP instruct services to allow passwords of at least **64 characters** so users can enter passphrases and password-manager secrets without truncation ([OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)).
- **Zero forced composition rules:** NIST prohibits mandatory character-class rules (such as forcing one uppercase letter, one digit, and one symbol) because they push humans toward predictable patterns like `Summer2026!`.
- **Consumer baseline (16+ characters):** CISA advises individuals to use unique, randomly generated passwords of **at least 16 characters** across personal and work accounts ([CISA](https://www.cisa.gov/audiences/individuals-and-families/use-strong-passwords)).

> **Note:** Meeting a site's minimum length floor is the starting line, not the ceiling. Whenever a form permits longer credentials and you use a generator or manager, stepping up to 16-20 ASCII characters, 5-6 random words, or 6-9 emojis costs zero extra effort and adds decades of offline-guessing margin.

## How password length translates to real bit entropy

Character count alone does not tell the whole story, because the size of the random symbol pool determines how many bits of entropy each unit adds (`bits = length × log2(poolSize)` when drawn independently).

| Format | Pool size | Practical length | Approximate entropy | UTF-16 code units | Best fit |
| --- | --- | --- | --- | --- | --- |
| Printable ASCII (`A-Z, a-z, 0-9, symbols`) | 94 | 8 chars | ~52.4 bits | 8 | Too short standalone; MFA-only legacy minimum |
| Printable ASCII | 94 | 15 chars | ~98.3 bits | 15 | Strong NIST single-factor baseline |
| Printable ASCII | 94 | 16 chars | ~104.9 bits | 16 | CISA baseline for password managers |
| EFF Large Wordlist (Diceware) | 7,776 words | 5 words + hyphens | ~64.6 bits | ~34 | Memorable ASCII passphrases & device unlocks |
| EFF Large Wordlist (Diceware) | 7,776 words | 6 words + hyphens | ~77.5 bits | ~41 | High-value master passwords |
| Keymoji Emoji Sequence | 1,910 emojis | 6 emojis (no repeat) | ~65.4 bits | 12-18+ | Everyday modern UTF-8 websites |
| Keymoji Emoji Sequence | 1,910 emojis | 9 emojis (no repeat) | ~98.1 bits | 18-27+ | High-margin visual passwords on UTF-8 sites |

You can test your own length, pool size, and byte footprint locally without sending a single character over the network in the [Password Entropy Calculator](/entropy/).

## Hidden length traps: UTF-16 `maxlength` and `bcrypt` 72 bytes

Longer is stronger, right up until a website quietly truncates your input. Two technical limits catch users off guard:

1. **HTML `maxlength` counts UTF-16 code units, not visual symbols:** Most single-codepoint emojis take **2 UTF-16 code units**, and compound ZWJ emojis (like family or profession icons) can consume **4 to 11 code units**. A form with `maxlength="20"` holds 20 ASCII characters, yet may silently clip a 9-emoji password halfway through.
2. **Legacy `bcrypt` hashes truncate at 72 UTF-8 bytes:** As documented in the [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html), standard `bcrypt` implementations ignore every byte past byte 72. Because a single emoji typically occupies **4 UTF-8 bytes** (or more for compound sequences), 18+ emojis or a very long non-ASCII passphrase can pass the 72-byte mark on older backends.

> **Warning:** Never shorten a password to 8 characters just to fit a legacy form. If a form rejects Unicode or caps `maxlength` below 20, switch to a hyphenated ASCII passphrase or random ASCII string that maximizes the allowed length, and enable MFA.

To see which major platforms support Unicode and how `bcrypt` interacts with emoji logins in practice, check [Which Websites Allow Emoji Passwords](/blog/which-websites-allow-emoji-passwords/).

## Choosing the right length for each account tier

Instead of guessing per signup, match your length baseline to the account's blast radius:

- **Primary email, password manager vault, and cloud root accounts:** Use **16 to 20 random ASCII characters**, **6 random Diceware words**, or **8 to 9 random emojis** (where UTF-8 is supported), backed by a passkey or hardware/app MFA.
- **Everyday logins (shopping, forums, SaaS tools):** Use **15 to 16 random ASCII characters**, **5 random words**, or **6 to 7 random emojis**, strictly unique per site.
- **Legacy portals with short `maxlength` (e.g., 12-16 chars, ASCII-only):** Maximize the allowed length with full printable ASCII randomness, never reuse that string elsewhere, and turn on MFA immediately.

For the full creation workflow, read [How to Generate a Strong Password](/blog/how-to-generate-a-password/) and the [Password Security Pillar](/blog/password-security/), or [generate a memorable emoji password](/) locally in your browser now.

## FAQ

### Is an 8-character password still safe in 2026 and 2027?

Only when the service enforces multi-factor authentication and online rate limiting, and the 8 characters are genuinely random and unique. Under NIST SP 800-63B-4, standalone single-factor passwords require at least 15 characters, and CISA recommends 16+ characters across the board.

### Are 6 emojis as strong as a 16-character password?

Six random emojis drawn from Keymoji's 1,910-emoji pool provide ~65.4 bits of entropy, roughly matching a 5-word EFF Diceware passphrase (~64.6 bits). Nine random emojis reach ~98.1 bits, matching a 15-character random printable-ASCII password (~98.3 bits).

### Can a password ever be too long?

In cryptographic terms, no, but practical software caps exist. Forms with HTML `maxlength` limits or backends running un-prehashed `bcrypt` (72 UTF-8 bytes) can silently reject or truncate oversized inputs. Staying between 15 and 64 ASCII characters (or 6 to 9 single-codepoint emojis) avoids truncation while keeping high entropy.
