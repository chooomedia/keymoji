---
title: "Data Breaches: What To Do After a Leak"
slug: "data-breaches"
description: "A calm checklist for after a data breach: changing passwords, enabling 2FA, and protecting your identity."
status: published
author: christopher-matt
datePublished: 2026-12-21
dateModified: 2026-12-31
category: "data-breaches"
cluster: "data-breaches"
type: pillar
tags: []
keywords: []
sources: ["OWASP Authentication Cheat Sheet - https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html", "Experian, Security Freeze - https://www.experian.com/help/credit-freeze/"]
image:
  src: "images/data-breaches/data-breaches-identity-protection-recovery.webp"
  alt: "Scattered identity documents flowing back into a sealed vault with a rosette"
---
A breach notification is stressful, but the response is mechanical: contain, change, verify. This page walks through the order that works, without panic and without overreaction.

Prevention lives in the other clusters: strong unique passwords, 2FA, and breach-aware habits.

## TL;DR

After a breach the response is mechanical: change the affected password, then every service where it was reused, oldest and most sensitive first. Enable 2FA, watch for follow-up signals, and use a security freeze if personal data leaked.

## First hour: contain

Change the password on the affected service immediately, if you have not already. Use a password you have not used anywhere else. If the breach exposed your email address, change that password too and enable 2FA on the mail account: OWASP recommends re-authentication for sensitive account changes such as email addresses, which is why the mailbox deserves the same treatment as the breached account.

Reused passwords are the amplification factor. OWASP defines credential stuffing as testing username and password pairs obtained from the breach of another site; that is exactly the chain a single leak starts.

**Sources:** OWASP Authentication Cheat Sheet - https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html

## First day: change and verify

List every service where you reused the exposed password. Change each one, oldest and most sensitive first (email, banking, social). Check account activity for logins you do not recognize, and enable 2FA wherever it is offered. Since leaked credentials are tested against other sites, every reuse is a target until it is changed.

## Protect your identity

If personal data (not just credentials) leaked, watch for follow-up signals: unexpected verification codes, password reset emails you did not request, or new accounts in your name. In the United States, a security freeze (also called a credit freeze) limits access to your credit report and blocks credit inquiries for new accounts. It is free to place and remove, and it must be placed separately at each of the three nationwide credit bureaus (Experian, Equifax, TransUnion). Check what the credit reporting agencies in your country offer.

**Sources:** Experian, Security Freeze - https://www.experian.com/help/credit-freeze/

## Prevent the next one

The structural fix is uniqueness: one password per service, stored either in a manager or as a memorable emoji sequence. Combine that with 2FA on your most important accounts and a breach stops being a chain reaction.

Start with the [password security guide](/blog/password-security/), set up 2FA through the [passkeys and 2FA guide](/blog/passkeys-2fa/), and use the [Keymoji Browser Extension](/extension/) when rotating credentials so every updated account receives a fresh local password.

## Related breach and credential-hygiene guides

- [What is credential stuffing and why it works](/blog/what-is-credential-stuffing/) for how one leaked password list cascades across reused accounts and which accounts to rotate first.
- [Password security and data breach statistics](/blog/password-security-statistics/) for verified Verizon DBIR, FIDO Alliance, NIST, and CISA metrics.
- [Clipboard security and password masking in modern browsers](/blog/clipboard-security-and-password-masking-in-browsers/) for avoiding local exposure during screen sharing and copy-paste rotations.
- [1Password breach response checklist](/blog/1password-breach-what-should-i-do/) for a calm prioritization order after a password-manager vendor incident.

## Frequently asked questions

### Which password should I change first after a data breach?

Change the breached service password first, then your primary email account if the same password was reused there, followed by banking, cloud storage, and social accounts.

### Does changing a password stop credential stuffing on other sites?

Only if you also replace the reused password on every other service where you used it. Automated credential stuffing replays leaked email-password pairs across unrelated websites.
