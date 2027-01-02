---
title: "1Password Breach: What Should You Do Now?"
slug: "1password-breach-what-should-i-do"
description: "What the November 2026 1Password breach exposed, what it did not, and a calm checklist for which passwords to change first."
status: "published"
author: "christopher-matt"
datePublished: "2026-12-29"
dateModified: "2026-12-30"
category: "data-breaches"
cluster: "data-breaches"
type: "article"
tags: ["1password","data-breach","password-security","phishing","password-manager"]
keywords: ["1password breach what should i do"]
sources: [{"title":"November 2026 security incident: Root cause and remediation","url":"https://1password.com/blog/security-incident-root-cause-remediation-nov-2026","publisher":"1Password","accessed":"2026-12-30"},{"title":"Michael Tsai - Blog - 1Password Breach","url":"https://mjtsai.com/blog/2026/12/28/1password-breach/","publisher":"Michael Tsai","accessed":"2026-12-29"},{"title":"Use strong passwords | CISA","url":"https://www.cisa.gov/audiences/individuals-and-families/use-strong-passwords","publisher":"CISA","accessed":"2027-01-02"},{"title":"Credential Stuffing Prevention - OWASP Cheat Sheet Series","url":"https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html","publisher":"OWASP","accessed":"2027-01-02"},{"title":"Have I Been Pwned: Check if your email address has been exposed in a data breach","url":"https://haveibeenpwned.com/","publisher":"Have I Been Pwned","accessed":"2026-12-29"}]
image: {"src":"images/1password-breach-what-should-i-do/breach-response-vault-phishing-checklist.webp","alt":"Closed safe with a glowing yellow dial behind a shield that deflects two fishing hooks, account cards on the left and a checklist with three ticks on the right","width":2688,"height":1512}
---

## TL;DR

In November 2026 an attacker downloaded account records for a subset of U.S. 1Password.com users: names, email addresses and non-secret account data. 1Password reports no evidence that vault data was accessed. Most users should read the vendor's report, watch for targeted phishing and change weak or reused passwords first.

1Password published its root cause report on December 17, 2026 ([1Password, 2026](https://1password.com/blog/security-incident-root-cause-remediation-nov-2026)). It says an attacker downloaded records for a subset of U.S. (1Password.com) users and found no evidence that vault data was accessed or downloaded ([1Password, 2026](https://1password.com/blog/security-incident-root-cause-remediation-nov-2026)). The first practical step for most private users is to read that report and watch for phishing that uses the leaked account details.

## What happened in the 1Password breach?

According to 1Password, a developer was contacted on November 14, 2026 by someone posing as a recruiter and ran a "live coding challenge" on a personal computer that contained malicious code ([1Password, 2026](https://1password.com/blog/security-incident-root-cause-remediation-nov-2026)). Between November 14 and 17 the attacker used an SSH connection to pivot to the developer's 1Password Linux device and stole a GitHub CLI OAuth token ([1Password, 2026](https://1password.com/blog/security-incident-root-cause-remediation-nov-2026)). On November 17 the attacker downloaded 1Password's repositories with that token ([1Password, 2026](https://1password.com/blog/security-incident-root-cause-remediation-nov-2026)).

On November 19 the attacker pushed malicious code and tagged it as a release, which deployed it to production; account records were downloaded the same day, and the service was rolled back 24 minutes after going live ([1Password, 2026](https://1password.com/blog/security-incident-root-cause-remediation-nov-2026)). The last evidence of unauthorized access is dated November 26 ([1Password, 2026](https://1password.com/blog/security-incident-root-cause-remediation-nov-2026)).

The records came from two database tables and include names, email addresses and language settings, account and user IDs, timestamps, user status and permissions, SRP verifiers, public keys, the non-secret format and identifier of the Secret Key, and some invitation and recovery verification tokens ([1Password, 2026](https://1password.com/blog/security-incident-root-cause-remediation-nov-2026)). 1Password says those tokens alone cannot complete a recovery, because a confirmation code sent by email is also required ([1Password, 2026](https://1password.com/blog/security-incident-root-cause-remediation-nov-2026)). The attacker also obtained private source code repositories ([1Password, 2026](https://1password.com/blog/security-incident-root-cause-remediation-nov-2026)).

The reported gap was in the release process: code could be tagged for release without pull-request review, which triggered automated deployment, and workflows on the unreviewed branch could reach repository-level secrets ([1Password, 2026](https://1password.com/blog/security-incident-root-cause-remediation-nov-2026)).

1Password says it rolled back the service, disabled the compromised GitHub account, revoked the stolen token, rotated exposed secrets and removed the access the attacker had created ([1Password, 2026](https://1password.com/blog/security-incident-root-cause-remediation-nov-2026)). It now lets only approved release automation create release tags, requires maintainer approval for every change, issues publishing credentials per job, expanded recovery and provisioning codes from six digits to ten alphanumeric characters, and engaged CrowdStrike to validate the investigation ([1Password, 2026](https://1password.com/blog/security-incident-root-cause-remediation-nov-2026)).

## Did the 1Password breach expose my vault?

1Password says vault encryption keys are derived from the account password and Secret Key, which its servers never hold, and that encrypted vaults were not taken ([1Password, 2026](https://1password.com/blog/security-incident-root-cause-remediation-nov-2026)). A commenter quoted in the source says an attacker would need the encrypted vault files, the account password, and the secret key to steal vault contents ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)). The account password should only ever be available on a client device, and the secret key should only ever be stored on client devices ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)). If both are never shared outside the local system, the commenter argues it is impossible for an attacker to access vault contents without breaking AES-256 or running code on the local system ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)).

That does not make the incident irrelevant. Adam Engst, quoted in the source, notes that if an attacker can push code, they could potentially alter the website or apps, which have access to both the master password and vault data ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)). Another commenter says a backend compromise can still be serious even when vault data was not exfiltrated in unencrypted form, because an attacker could try to sabotage the client ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)).

## What should I do first after the 1Password breach?

Start with the vendor's own report and the updates it links to ([1Password, 2026](https://1password.com/blog/security-incident-root-cause-remediation-nov-2026)). Read what 1Password says about the data involved, whether vault data was accessed, and what it changed afterwards ([1Password, 2026](https://1password.com/blog/security-incident-root-cause-remediation-nov-2026)). 1Password says customers whose data was included have been notified ([1Password, 2026](https://1password.com/blog/security-incident-root-cause-remediation-nov-2026)). Treat screenshots and forwarded summaries as secondary until you have checked the source.

Then watch for phishing that uses the leaked details. Jamieson O'Reilly, quoted in the source, points out that an attacker now knows you are a customer, which email you use, and when you last logged in ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)). A message like 'Hi Pieter, we noticed a new sign-in on your 1Password account' can look convincing ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)). Go to the site directly instead of clicking a link in an unexpected email.

Check whether your email address appears in known breach data. Have I Been Pwned lets you check if an email address has been exposed in a data breach and offers notifications for future breaches ([Have I Been Pwned](https://haveibeenpwned.com/)). If your email appears in a breach, change any password you reused on that account ([CISA](https://www.cisa.gov/audiences/individuals-and-families/use-strong-passwords)).

Rotate credentials that are weak or reused. CISA recommends a different, randomly generated password of at least 16 characters for every account ([CISA](https://www.cisa.gov/audiences/individuals-and-families/use-strong-passwords)). OWASP's credential stuffing guide explains why any reused password remains exposed across unrelated logins until rotated ([OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html); see [what is credential stuffing](/blog/what-is-credential-stuffing/)).

Enable multi-factor authentication where it is available. CISA says MFA adds an extra layer of security beyond passwords ([CISA](https://www.cisa.gov/audiences/individuals-and-families/use-strong-passwords)). Keep your devices and apps up to date as well ([CISA](https://www.cisa.gov/audiences/individuals-and-families/use-strong-passwords)).

## Which passwords should I change first?

Use this order if you want a calm, practical response.

1. Reused passwords on email, banking, social media, and work accounts. If one of those passwords appears in another breach, attackers can try it on other sites. CISA recommends a unique password for each account ([CISA](https://www.cisa.gov/audiences/individuals-and-families/use-strong-passwords)).
2. Passwords that are short, guessable, or based on personal information. CISA says weak passwords such as 12345 or common identifying information like birthdays and pet names are not safe for important accounts ([CISA](https://www.cisa.gov/audiences/individuals-and-families/use-strong-passwords)).
3. Accounts that do not have MFA enabled. Add MFA where the service offers it ([CISA](https://www.cisa.gov/audiences/individuals-and-families/use-strong-passwords)).
4. Your 1Password account password if you reused it elsewhere, if you entered it into a page you reached from an email link, or if 1Password's advisory tells you to change it. 1Password reports no evidence that vault data was accessed, so a master password change is not the first automatic step for everyone ([1Password, 2026](https://1password.com/blog/security-incident-root-cause-remediation-nov-2026)).

Leave alone any password that is long, random, unique, and stored only in your vault. 1Password reports no evidence that vault data was accessed, so rotating a unique password that exists only in your vault does not address this incident ([1Password, 2026](https://1password.com/blog/security-incident-root-cause-remediation-nov-2026)).

| Situation | Action |
| --- | --- |
| Password reused on multiple sites | Change it first and use a unique password for each account ([CISA](https://www.cisa.gov/audiences/individuals-and-families/use-strong-passwords)) |
| Password is short or guessable | Replace it with a longer random password ([CISA](https://www.cisa.gov/audiences/individuals-and-families/use-strong-passwords)) |
| Account has no MFA | Turn on MFA where available ([CISA](https://www.cisa.gov/audiences/individuals-and-families/use-strong-passwords)) |
| Password is long, random, unique, and only in your vault | No automatic rotation based on this incident alone ([1Password, 2026](https://1password.com/blog/security-incident-root-cause-remediation-nov-2026)) |
| You clicked a link in a suspicious 1Password email | Go to the site directly, check the vendor's report, and change the password if you entered it ([1Password, 2026](https://1password.com/blog/security-incident-root-cause-remediation-nov-2026)) |

## How do I verify the 1Password advisory?

Read the report on 1Password's own blog and check the date: "November 2026 security incident: Root cause and remediation", published December 17, 2026 ([1Password, 2026](https://1password.com/blog/security-incident-root-cause-remediation-nov-2026)). It lists the timeline, the data categories and the remediation steps ([1Password, 2026](https://1password.com/blog/security-incident-root-cause-remediation-nov-2026)).

Look for specific facts rather than general reassurance. The key questions are what data was involved, whether vault data was accessed, and what the vendor changed after the incident ([1Password, 2026](https://1password.com/blog/security-incident-root-cause-remediation-nov-2026)). If an update changes those answers, adjust your response.

## Do I need to switch password managers?

Not automatically, based on this incident alone. 1Password reports no evidence that vault data was accessed or downloaded ([1Password, 2026](https://1password.com/blog/security-incident-root-cause-remediation-nov-2026)). Security commentators quoted in the source raise questions about centralisation and about what an attacker could do if they can push code to a website or app ([Michael Tsai, 2026](https://mjtsai.com/blog/2026/12/28/1password-breach/)). Those are architectural tradeoffs to weigh, and they do not justify panic.

If you want a memorable password you do not reuse, you can [generate a memorable emoji password](/). Keymoji is a generator. It does not replace a full password manager. For broader habits, see the [password security](/blog/password-security/) pillar and the [passkeys and 2FA](/blog/passkeys-2fa/) guide. You can also read about the [local browser password generator extension](/blog/local-browser-password-generator-extension/) if you want generation to happen in the browser. For more on breach response, see the [data breaches](/blog/data-breaches/) pillar. This guide was written by [Christopher Matt](/author/christopher-matt/).

## FAQ

### Did the 1Password breach expose my passwords?

1Password reports no evidence that vault data was accessed or downloaded. The records taken belonged to a subset of U.S. 1Password.com users and included names, email addresses and non-secret account data.

### Should I change my 1Password master password?

A master password change is not the first automatic step for everyone because 1Password reports no evidence that vault data was accessed. Change it if you reused it elsewhere, entered it into a page reached from an email link, or if 1Password's advisory tells you to.

### What phishing risk comes from the 1Password breach?

An attacker who has customer names, email addresses, and login metadata can craft messages that look like real 1Password notices. Go to the site directly instead of clicking links in unexpected emails.

### Which passwords should I change first after a vendor breach?

Start with reused passwords, short or guessable passwords, and accounts without MFA. CISA recommends a different, randomly generated password of at least 16 characters for every account.

### How can I check if my email was in a breach?

Have I Been Pwned lets you check whether an email address has been exposed in a data breach and offers notifications for future breaches.
