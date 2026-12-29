---
title: "1Password Breach: What Should You Do Now?"
slug: "1password-breach-what-should-i-do"
description: "What the 1Password breach exposed, what it did not, and a calm checklist for which passwords to change first."
status: "draft"
author: "christopher-matt"
datePublished: "2026-12-29"
dateModified: "2026-12-29"
category: "data-breaches"
cluster: "data-breaches"
type: "article"
tags: ["1password","data-breach","password-security","phishing","password-manager"]
keywords: ["1password breach what should i do"]
sources: [{"title":"Michael Tsai - Blog - 1Password Breach","url":"https://mjtsai.com/blog/2026/12/28/1password-breach/","publisher":"Michael Tsai","accessed":"2026-12-29"},{"title":"Use strong passwords | CISA","url":"https://www.cisa.gov/secure-our-world/use-strong-passwords","publisher":"CISA","accessed":"2026-12-29"},{"title":"Data Breach Response: A Guide for Business | Federal Trade Commission","url":"https://www.ftc.gov/business-guidance/resources/data-breach-response-guide-business","publisher":"FTC","accessed":"2026-12-29"},{"title":"Have I Been Pwned: Check if your email address has been exposed in a data breach","url":"https://haveibeenpwned.com/","publisher":"Have I Been Pwned","accessed":"2026-12-29"}]
image: {"src":"","alt":"Illustration of a laptop with a password vault, a shield, a checklist, and a phishing warning symbol.","width":null,"height":null}
---

## TL;DR

The 1Password breach exposed customer names, email addresses, and non-secret account metadata, but 1Password says vault contents were not accessed. Most private users should verify the vendor advisory, watch for targeted phishing, and rotate only weak or reused credentials first.

The 1Password breach described in December 2026 reporting exposed customer names, email addresses, and non-secret account metadata after an attacker gained access to an employee's corporate GitHub account ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)). 1Password says customer vault contents were not accessed or available to the attacker, so the first practical step for most private users is to verify the vendor's advisory and watch for phishing that uses the leaked account details ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)).

## What happened in the 1Password breach?

On November 19, 2026, 1Password began investigating indications that an attacker gained access to an employee's corporate GitHub account ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)). The actor used that account to access source code and push malicious code to backend services, which downloaded administrative data about customers ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)). That data included customer names and email addresses, plus non-secret internal metadata about the account ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)). 1Password states that customer vault contents were not accessed by, or available to, the attacker ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)).

The attacker also copied source code from private repositories and gained access to 1Password's CI/CD system ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)). 1Password says its source code is not customer data and contains no user secrets, while CI/CD contains infrastructure-related secrets needed for the product to work ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)).

1Password says it disabled the compromised GitHub account, revoked the stolen token, removed the access the threat actor had created, and engaged CrowdStrike for an independent investigation ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)). The company also says it tightened release controls and restricted access to publishing credentials ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)).

The source describes how the initial compromise happened. In early November 2026, a recruiter approached a 1Password developer on LinkedIn about a backend role at a large European fintech company ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)). The developer agreed to a live coding challenge, downloaded a repository onto a personal computer on November 14, and that download included the threat actor's malicious code ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)). The investigation indicates the threat actor used an established SSH connection to pivot to the developer's 1Password Linux device, which had only partial security tooling deployed, and then stole a GitHub CLI OAuth token for the internal GitHub organization ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)).

One reported gap was in the release process. 1Password required code changes to be reviewed before they could be merged, but its release process allowed code to be tagged for deployment without going through those same checks ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)).

## Did the 1Password breach expose my vault?

1Password says its design means a breach of its systems cannot expose vault contents, because vault secrets are encrypted with keys that only the user holds ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)). A commenter quoted in the source says an attacker would need the encrypted vault files, the account password, and the secret key to steal vault contents ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)). The account password should only ever be available on a client device, and the secret key should only ever be stored on client devices ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)). If both are never shared outside the local system, the commenter argues it is impossible for an attacker to access vault contents without breaking AES-256 or running code on the local system ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)).

That does not make the incident irrelevant. Adam Engst, quoted in the source, notes that if an attacker can push code, they could potentially alter the website or apps, which have access to both the master password and vault data ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)). Another commenter says a backend compromise can still be serious even when vault data was not exfiltrated in unencrypted form, because an attacker could try to sabotage the client ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)).

## What should I do first after the 1Password breach?

Start with the vendor's own advisory and any updates it links to ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)). Read what 1Password says about the data involved, whether vault contents were accessed, and what containment steps it took ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)). Treat screenshots and forwarded summaries as secondary until you have checked the source.

Then watch for phishing that uses the leaked details. Jamieson O'Reilly, quoted in the source, points out that an attacker now knows you are a customer, which email you use, and when you last logged in ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)). A message like 'Hi Pieter, we noticed a new sign-in on your 1Password account' can look convincing ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)). Go to the site directly instead of clicking a link in an unexpected email.

Check whether your email address appears in known breach data. Have I Been Pwned lets you check if an email address has been exposed in a data breach and offers notifications for future breaches ([Have I Been Pwned](https://haveibeenpwned.com/)). If your email appears in a breach, change any password you reused on that account ([CISA](https://www.cisa.gov/secure-our-world/use-strong-passwords)).

Rotate credentials that are weak or reused. CISA recommends a different, randomly generated password of at least 16 characters for every account ([CISA](https://www.cisa.gov/secure-our-world/use-strong-passwords)). The FTC's breach response guide also says to update credentials and passwords of authorized users, because a system remains vulnerable if stolen credentials are not changed ([FTC](https://www.ftc.gov/business-guidance/resources/data-breach-response-guide-business)).

Enable multi-factor authentication where it is available. CISA says MFA adds an extra layer of security beyond passwords ([CISA](https://www.cisa.gov/secure-our-world/use-strong-passwords)). Keep your devices and apps up to date as well ([CISA](https://www.cisa.gov/secure-our-world/use-strong-passwords)).

## Which passwords should I change first?

Use this order if you want a calm, practical response.

1. Reused passwords on email, banking, social media, and work accounts. If one of those passwords appears in another breach, attackers can try it on other sites. CISA recommends a unique password for each account ([CISA](https://www.cisa.gov/secure-our-world/use-strong-passwords)).
2. Passwords that are short, guessable, or based on personal information. CISA says weak passwords such as 12345 or common identifying information like birthdays and pet names are not safe for important accounts ([CISA](https://www.cisa.gov/secure-our-world/use-strong-passwords)).
3. Accounts that do not have MFA enabled. Add MFA where the service offers it ([CISA](https://www.cisa.gov/secure-our-world/use-strong-passwords)).
4. Your 1Password account password if you reused it elsewhere, if you entered it into a page you reached from an email link, or if 1Password's advisory tells you to change it. 1Password says vault contents were not accessed, so a master password change is not the first automatic step for everyone ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)).

Leave alone any password that is long, random, unique, and stored only in your vault. The source says vault contents were not accessed, so rotating a unique password that exists only in your vault does not address this incident ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)).

| Situation | Action |
| --- | --- |
| Password reused on multiple sites | Change it first and use a unique password for each account ([CISA](https://www.cisa.gov/secure-our-world/use-strong-passwords)) |
| Password is short or guessable | Replace it with a longer random password ([CISA](https://www.cisa.gov/secure-our-world/use-strong-passwords)) |
| Account has no MFA | Turn on MFA where available ([CISA](https://www.cisa.gov/secure-our-world/use-strong-passwords)) |
| Password is long, random, unique, and only in your vault | No automatic rotation based on this incident alone ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)) |
| You clicked a link in a suspicious 1Password email | Go to the site directly, check the advisory, and change the password if you entered it ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)) |

## How do I verify the 1Password advisory?

Read the statement from 1Password and check the date. The source quotes 1Password saying it took immediate action, disabled the compromised GitHub account, revoked the stolen token, removed the access the threat actor had created, and engaged CrowdStrike ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)). It also quotes 1Password saying it tightened release controls and restricted access to publishing credentials ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)).

Look for specific facts rather than general reassurance. The key questions are what data was involved, whether vault contents were accessed, and what the vendor changed after the incident ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)). If an update changes those answers, adjust your response.

## Do I need to switch password managers?

Not automatically, based on this incident alone. The source says customer vault contents were not accessed or available to the attacker ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)). Security commentators quoted in the source raise questions about centralisation and about what an attacker could do if they can push code to a website or app ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)). Those are architectural tradeoffs to weigh, and they do not justify panic.

If you want a memorable password you do not reuse, you can [generate a memorable emoji password](/). Keymoji is a generator. It does not replace a full password manager. For broader habits, see the [password security](/blog/password-security/) pillar and the [passkeys and 2FA](/blog/passkeys-2fa/) guide. You can also read about the [local browser password generator extension](/blog/local-browser-password-generator-extension/) if you want generation to happen in the browser. For more on breach response, see the [data breaches](/blog/data-breaches/) pillar. This guide was written by [Christopher Matt](/author/christopher-matt/).

## FAQ

### Did the 1Password breach expose my passwords?

1Password says customer vault contents were not accessed by, or available to, the attacker. The data involved included customer names, email addresses, and non-secret internal metadata about the account.

### Should I change my 1Password master password?

A master password change is not the first automatic step for everyone because 1Password says vault contents were not accessed. Change it if you reused it elsewhere, entered it into a page reached from an email link, or if 1Password's advisory tells you to.

### What phishing risk comes from the 1Password breach?

An attacker who has customer names, email addresses, and login metadata can craft messages that look like real 1Password notices. Go to the site directly instead of clicking links in unexpected emails.

### Which passwords should I change first after a vendor breach?

Start with reused passwords, short or guessable passwords, and accounts without MFA. CISA recommends a different, randomly generated password of at least 16 characters for every account.

### How can I check if my email was in a breach?

Have I Been Pwned lets you check whether an email address has been exposed in a data breach and offers notifications for future breaches.
