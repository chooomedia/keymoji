---
title: "What Is Credential Stuffing and Why It Works"
slug: "what-is-credential-stuffing"
description: "Credential stuffing turns one leaked password list into many break-ins. See how the reuse chain works and which accounts to fix first."
status: "published"
author: "christopher-matt"
datePublished: "2027-01-01"
dateModified: "2027-01-02"
category: "data-breaches"
cluster: "data-breaches"
type: "article"
tags: ["credential-stuffing","password-reuse","mfa","account-security"]
keywords: ["what is credential stuffing"]
sources: [{"title":"Credential Stuffing Prevention - OWASP Cheat Sheet Series","url":"https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html","publisher":"OWASP","accessed":"2027-01-02"},{"title":"NIST Special Publication 800-63B","url":"https://pages.nist.gov/800-63-4/sp800-63b.html","publisher":"NIST","accessed":"2027-01-02"},{"title":"Have I Been Pwned: Check if your email address has been exposed in a data breach","url":"https://haveibeenpwned.com/","publisher":"Have I Been Pwned","accessed":"2027-01-02"},{"title":"Protect your accounts with MFA | CISA","url":"https://www.cisa.gov/audiences/individuals-and-families/mfa","publisher":"CISA","accessed":"2027-01-02"}]
image: {"src":"images/what-is-credential-stuffing/credential-stuffing-reuse-chain-mfa.webp","alt":"Broken golden key and cracked card sending amber login rays toward four glass account doors, three protected by golden MFA shields and one unlocked door ajar","width":1344,"height":756}
---

## TL;DR

Credential stuffing is an attack that tests username and password pairs stolen from one breached site against logins on other sites. It works because password reuse lets a single leaked list reach many accounts.

Because automated tools replay leaked pairs from one breach across unrelated login forms ([OWASP's Credential Stuffing Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html)), even a minor forum leak can expose email, banking, or cloud accounts whenever credentials overlap. That is why CISA recommends a unique password for every account plus multi-factor authentication ([CISA](https://www.cisa.gov/audiences/individuals-and-families/mfa)).

## What is credential stuffing and how does it differ from brute force?

OWASP separates three common password attacks by what they test ([OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html)):

| Attack type | What it tests | What it targets |
|---|---|---|
| Brute force | Multiple passwords from a dictionary or other source | A single account |
| Credential stuffing | Username and password pairs obtained from the breach of another site | Login forms on other sites |
| Password spraying | A single weak password | A large number of different accounts |

OWASP notes that credential stuffing and password spraying are separate attacks, while many of the defenses overlap and can also help against brute force ([OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html)).

## How does password reuse turn one leak into ten accounts?

Here is a worked example with invented details to show the mechanics. A leaked list from a fictional forum contains an email address and a password, and the same person used that password or a close variation on ten services: personal email, bank, social media, work tools, shopping, streaming, cloud storage, a hobby forum, a gym portal, and a utility account.

The chain works like this:

1. The attacker takes username and password pairs from the breached forum and tests them against logins on other sites, which is the definition OWASP uses for credential stuffing ([OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html)).
2. On services where the password still matches and no second factor is required, the pair can be used as a login ([CISA](https://www.cisa.gov/audiences/individuals-and-families/mfa)).
3. On services where the person turned on MFA, the stolen password alone is not enough, because CISA says MFA requires two or more ways to verify identity ([CISA](https://www.cisa.gov/audiences/individuals-and-families/mfa)).
4. The lesson from the example is the same one CISA gives: use different passwords for accounts, so one leaked value does not cover several services ([CISA](https://www.cisa.gov/audiences/individuals-and-families/mfa)).

The example is invented for illustration. It shows why credential stuffing is a reuse problem first and a technical attack second.

## What does the attack look like from the attacker's side?

OWASP lists signals such as a large login volume from a single IP or subnet, and login attempts that look scripted or come from a bot ([OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html)). CAPTCHA can slow automated login attempts, but OWASP cautions that CAPTCHAs are not perfect and tools can break them with a reasonably high success rate ([OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html)). OWASP also says a graduated response using multiple measures is more effective than relying on IP blocking alone ([OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html)).

## What should you change first after a breach email?

Use this triage order after a breach notice or a hit on a breach checker. The goal is to break the reuse chain where it matters most.

**Change first**

- Replace the leaked password wherever it appears. CISA recommends different passwords for accounts, so a reused value should be retired on every service that still uses it ([CISA](https://www.cisa.gov/audiences/individuals-and-families/mfa)).
- Start with priority accounts such as email, banks, healthcare providers, and other important accounts. CISA points to these when asking people to check for and enable MFA ([CISA](https://www.cisa.gov/audiences/individuals-and-families/mfa)).

**Enable next**

- Turn on MFA on every account that offers it. CISA's three steps are to open settings, look for MFA or two-factor authentication, and confirm the method ([CISA](https://www.cisa.gov/audiences/individuals-and-families/mfa)).
- Choose a method that fits: CISA lists a numeric code by text or email, an authenticator app that generates a new code every 30 to 60 seconds, and biometrics ([CISA](https://www.cisa.gov/audiences/individuals-and-families/mfa)).
- OWASP says MFA is by far the best defense against the majority of password-related attacks, including credential stuffing and password spraying, with analysis by Microsoft suggesting it would have stopped 99.9% of account compromises ([OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html)).
- If MFA is unavailable, OWASP describes layered defenses such as CAPTCHA and IP intelligence, and mentions step-up MFA for logins from a new browser or device, an unusual country, or an IP that has tried multiple accounts ([OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html)).

**Stop doing**

- Stop reusing passwords across services. CISA recommends different passwords for accounts, and OWASP's credential stuffing definition depends on pairs taken from one site being tried on another ([CISA](https://www.cisa.gov/audiences/individuals-and-families/mfa); [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html)).
- Stop using security questions as an extra authentication challenge. OWASP says do not use security questions as an additional authentication challenge, and that adding another knowledge factor does not constitute MFA ([OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html)).
- Stop treating one password change as enough for every account. Generate unique values where you can, and check whether the site accepts your format before switching.

## How do you check if your password was leaked?

Have I Been Pwned lets you check whether an email address appears in a data breach and shows a timeline of breaches affecting that address ([Have I Been Pwned](https://haveibeenpwned.com/)). The site also lists paste records, which are instances where data was found in text sharing sites or public data dumps ([Have I Been Pwned](https://haveibeenpwned.com/)). At the time of writing, the Have I Been Pwned homepage reports 1,068 pwned websites and 18,155,965,327 pwned addresses ([Have I Been Pwned](https://haveibeenpwned.com/)). You can also ask HIBP to notify you when your email appears in future data breaches ([Have I Been Pwned](https://haveibeenpwned.com/)).

## What does MFA change about credential stuffing?

MFA adds an extra layer beyond the password and requires two or more ways to verify identity ([CISA](https://www.cisa.gov/audiences/individuals-and-families/mfa)). CISA says that even if an unauthorized user steals your password, they will not be able to meet the second step requirement to access your accounts ([CISA](https://www.cisa.gov/audiences/individuals-and-families/mfa)). OWASP describes MFA as by far the best defense against the majority of password-related attacks, including credential stuffing and password spraying ([OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html)). NIST SP 800-63B sets authentication assurance levels: AAL2 requires proof of possession and control of two distinct authentication factors and must offer a phishing-resistant option, while AAL3 requires a phishing-resistant authenticator with a non-exportable authentication key ([NIST SP 800-63B](https://pages.nist.gov/800-63-4/sp800-63b.html)). Passkeys are one phishing-resistant option in that direction, and [passkeys vs passwords](/blog/passkeys-vs-passwords/) explains the tradeoffs for everyday accounts.

> **Note:** OWASP says adding another knowledge factor does not constitute MFA, and that knowledge-based security questions should not be used as an additional authentication challenge ([OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html)).

> **Warning:** Client-side defenses such as device fingerprinting or JavaScript challenges can be spoofed or bypassed, so OWASP recommends layered defenses and volume metrics that include both detected and mitigated attack volume ([OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html)).

## What is a practical habit after the cleanup?

After the triage, the habit that matters is unique passwords plus MFA where it is available. For the password step, you can [generate a memorable emoji password](/) with Keymoji, compare format strength in the [local entropy calculator](/entropy/), or create unique credentials directly inside login fields with the [Keymoji Browser Extension](/extension/). Check [how to generate a password](/blog/how-to-generate-a-password/) for format advice, [which websites allow emoji passwords](/blog/which-websites-allow-emoji-passwords/) for compatibility notes, and [password security statistics](/blog/password-security-statistics/) for broader breach trends. The [data breaches](/blog/data-breaches/) pillar collects related guides, and [Christopher Matt](/author/christopher-matt/) writes the Keymoji blog.

## FAQ

### What is credential stuffing in simple terms?

It is an attack that takes username and password pairs from the breach of another site and tests them on other login forms ([OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html)). The tactic depends on people reusing credentials across services ([CISA](https://www.cisa.gov/audiences/individuals-and-families/mfa)).

### Is credential stuffing the same as brute force?

No. OWASP defines brute force as testing multiple passwords against a single account, credential stuffing as testing pairs from another site's breach, and password spraying as trying one weak password across many accounts ([OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html)).

### Does MFA help against credential stuffing?

Yes. OWASP calls MFA by far the best defense against the majority of password-related attacks, including credential stuffing, and cites analysis by Microsoft suggesting it would have stopped 99.9% of account compromises ([OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html)). CISA says a stolen password alone cannot satisfy the second step when MFA is enabled ([CISA](https://www.cisa.gov/audiences/individuals-and-families/mfa)).

### What should I do first after a breach notification?

Replace the reused password on priority accounts such as email, banks, healthcare providers, and other important accounts, then enable MFA where it is offered ([CISA](https://www.cisa.gov/audiences/individuals-and-families/mfa)). CISA recommends different passwords for accounts ([CISA](https://www.cisa.gov/audiences/individuals-and-families/mfa)).

### How can I check if my email was in a data breach?

Use Have I Been Pwned to check an email address, review the breach timeline and paste records, and optionally ask for future breach notifications ([HIBP](https://haveibeenpwned.com/)). At the time of writing, the site reports 1,068 pwned websites and 18,155,965,327 pwned addresses ([HIBP](https://haveibeenpwned.com/)).
