---
title: "How Do Password Generators Work? CSPRNG Guide"
slug: "how-do-password-generators-work"
description: "How password generators create unpredictable credentials using OS CSPRNGs, crypto.getRandomValues(), rejection sampling, and Fisher-Yates shuffles."
status: published
author: christopher-matt
datePublished: "2026-12-31"
dateModified: "2026-12-31"
category: "password-security"
cluster: "password-security"
type: "article"
tags: ["csprng", "web-crypto", "privacy"]
keywords: ["how do password generators work", "what is a password generator", "crypto getrandomvalues", "rejection sampling"]
sources: [{"title": "MDN Crypto.getRandomValues()", "url": "https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues", "publisher": "MDN Web Docs", "accessed": "2026-12-31"}, {"title": "W3C Web Cryptography API", "url": "https://www.w3.org/TR/WebCryptoAPI/", "publisher": "W3C", "accessed": "2026-12-31"}, {"title": "NIST SP 800-90A Rev. 1: Random Number Generation Using Deterministic Random Bit Generators", "url": "https://csrc.nist.gov/pubs/sp/800/90/a/r1/final", "publisher": "NIST", "accessed": "2026-12-31"}, {"title": "NIST SP 800-63B-4 Section 3.1.1.2", "url": "https://pages.nist.gov/800-63-4/sp800-63b.html", "publisher": "NIST", "accessed": "2026-12-31"}]
image: {"src":"images/how-do-password-generators-work/csprng-rejection-sampling-browser.webp","alt":"Geometric browser-local cryptographic engine showing golden dice and uniform light dots passing through a precision filter lattice into a capsule of emoji pictograms","width":1344,"height":756}
---

## TL;DR

A secure password generator draws unpredictable random bytes from your operating system's **CSPRNG** (via `crypto.getRandomValues()` in browsers), removes mathematical skew with **rejection sampling**, and maps each unbiased integer to an entry in a character, word, or emoji pool. Unlike `Math.random()`, a cryptographic generator prevents attackers from reconstructing past or future outputs even if they observe earlier values.

At a glance, clicking "Generate" looks simple. Under the hood, three engineering choices separate a trustworthy generator from a fragile toy: **where the randomness comes from**, **how random integers are mapped onto a symbol pool**, and **whether generation happens locally on your device or on someone else's server**.

## Step 1: OS entropy and CSPRNG vs. `Math.random()`

Every password generator needs a stream of random numbers. In JavaScript and web browsers, two APIs exist, and only one belongs anywhere near passwords:

- **`Math.random()` (unsafe for passwords):** A fast pseudo-random number generator (PRNG) designed for animations, layouts, and games. Its internal state is small and non-cryptographic; observing enough outputs lets an attacker predict future values.
- **`crypto.getRandomValues()` (cryptographically secure):** Part of the [W3C Web Cryptography API](https://www.w3.org/TR/WebCryptoAPI/) and documented on [MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues). It fills a typed array with cryptographically strong random bytes seeded from your operating system's entropy pool (following deterministic random bit generator principles such as [NIST SP 800-90A Rev. 1](https://csrc.nist.gov/pubs/sp/800/90/a/r1/final)).

> **Warning:** Any web generator that builds passwords using `Math.random()`, timestamps (`Date.now()`), or weak custom hashes weakens the real search space regardless of how long the output looks.

## Step 2: Avoiding modulo bias with rejection sampling

Even with a real CSPRNG, a subtle math bug appears when converting a random 32-bit unsigned integer (`0` to `4,294,967,295`) into an index inside a symbol pool of size `max` (for example, `94` printable ASCII characters or `1,910` emojis).

The naive shortcut is `randomUint32 % max`. Because `2^32` (`4,294,967,296`) is rarely an exact multiple of `max`, the remainder leaves the lowest indices slightly more likely to appear than the highest indices. That skew is called **modulo bias**.

To guarantee a perfectly uniform distribution, secure generators use **rejection sampling**:

1. Calculate `limit = 2^32 - (2^32 % max)` (the largest multiple of `max` that fits inside a 32-bit unsigned integer).
2. Draw a fresh 32-bit integer from `crypto.getRandomValues(new Uint32Array(1))`.
3. If `value >= limit`, discard it and draw again.
4. Otherwise, return `value % max`.

This is the exact production implementation Keymoji runs in `src/utils/secureRandom.ts`:

```ts
export function secureRandomInt(max: number): number {
  const RANGE = 2 ** 32;
  const limit = RANGE - (RANGE % max);
  const buffer = new Uint32Array(1);
  let value: number;
  do {
    crypto.getRandomValues(buffer);
    value = buffer[0] ?? 0;
  } while (value >= limit);
  return value % max;
}
```

For pools of a few hundred or few thousand symbols, rejection happens less than once in a million draws, so performance stays instantaneous while every symbol receives the exact same probability.

## Step 3: Mapping integers to characters, words, or emojis

Once `secureRandomInt(max)` returns an unbiased index, the generator picks symbols from its pool in one of two ways:

- **Sampling with replacement:** Each position draws independently from the full pool (standard for random ASCII strings and Diceware passphrases). Total entropy equals `length × log2(poolSize)`.
- **Sampling without replacement (Fisher-Yates shuffle):** Used when a format avoids immediate duplicate symbols, such as Keymoji's emoji picker in `src/components/Core/EmojiDisplay.svelte`, which shuffles indices via `secureRandomInt(i + 1)` so each drawn emoji is distinct. Total entropy is `sum(log2(poolSize - i))`, which for 6 to 9 emojis out of 1,910 yields ~65.4 to ~98.1 bits.

You can inspect how pool size and sampling mode affect bit strength directly in the offline [Password Entropy Calculator](/entropy/).

## Local client-side vs. server-side password generators

The third architectural boundary is **where the generator executes**:

| Property | Local browser / app generator | Server-side web API generator |
| --- | --- | --- |
| **Where random bytes are created** | Your device OS CSPRNG (`crypto.getRandomValues()`) | Remote provider's web server |
| **Network exposure** | Zero outbound requests during generation | Generated password travels over HTTPS response |
| **Auditability** | Inspectable in browser DevTools Network tab (0 bytes sent) | Requires trusting server logs and proxy hygiene |
| **Works offline** | Yes (web PWA & browser extension) | No |

Whenever you create credentials for real personal or business accounts, prefer a local generator. If you are comparing tools like DinoPass against local browser generators, read our [DinoPass Alternative comparison](/blog/dinopass-alternative/) or see how zero-network in-field generation works inside the [Local Browser Password Generator Extension](/blog/local-browser-password-generator-extension/).

## How to verify a browser password generator in 15 seconds

You do not have to trust marketing badges to check whether a web generator runs locally:

1. Open your browser's **DevTools -> Network** tab.
2. Click the generator button several times (or turn on Airplane Mode / Offline throttling in DevTools).
3. Confirm that **zero network requests** fire during generation and that generation continues to work completely offline.

Paired with unique credentials per site and NIST SP 800-63B-4 length baselines ([NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html)), local CSPRNG generation removes both human predictability and third-party transmission risk. Explore the broader habits in [Password Security: Habits That Actually Stick](/blog/password-security/), or [generate a memorable emoji password](/) locally right now.

## FAQ

### Can a website see passwords generated by a local JavaScript generator?

A pure client-side generator using `crypto.getRandomValues()` never sends the generated password to any server during creation. You can confirm this directly in browser DevTools by checking that zero network requests occur when you click Generate.

### Why is `Math.random()` unsafe for generating passwords?

`Math.random()` is a non-cryptographic pseudo-random number generator built for speed rather than unpredictability. Its internal state can be reconstructed from observed outputs, making it unsuitable for passwords, tokens, or keys.

### Does Fisher-Yates shuffling reduce password entropy?

Slightly, and measurably: drawing 6 distinct emojis without replacement from 1,910 items gives ~65.40 bits versus ~65.41 bits with replacement (a difference of roughly 0.01 bits) while keeping every emoji in the visual sequence distinct and easier to recall.
