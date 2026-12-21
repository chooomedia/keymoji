// src/data/blogPillars.ts
// Pillar-Seiten (Themen-Cluster-Hubs) für den Blog. Die Inhalte sind
// Redaktions-Entwürfe mit echten Quellen (Stand 21.12.2026) und werden vor der
// Veröffentlichung von Christopher Matt freigegeben (Paket C der Blog-
// Neuaufstellung).
//
// Regeln (siehe docs/CONTENT-GUIDELINES.md, Paket E):
// - Keine erfundenen Fakten oder Zahlen. Sicherheits- und Zahlenbehauptungen
//   zitieren eine echte Quelle (NIST SP 800-63B-4, W3C WebAuthn, FIDO Alliance,
//   OWASP, Experian) mit Stand und URL in den sources-Arrays.
// - Produkt-Fakten (Sprachzahl, OTP-Länge, Story-Mode-Provider) sind gegen den
//   Code verifiziert: src/utils/languages.ts (15 Einträge),
//   keymoji-backend/api/magic-link/send.js (7-stelliges OTP),
//   src/utils/storyModeAI.ts (Provider: apertus/custom mit eigenem API-Key).
// - Englisch, da der Blog Englisch-only ist.
// - Das Objekt-Literal unten wird vom Build-Skript
//   (scripts/generate-static-routes.js) per Klammer-Extraktion gelesen und muss
//   deshalb frei von TypeScript-Syntax innerhalb des Literals bleiben.
//   Typen stehen außerhalb.

export interface BlogPillarSection {
    /** Überschrift der Sektion (wird als <h2> gerendert). */
    heading: string;
    /** Absätze als Fließtext. */
    paragraphs: string[];
    /**optionale Quellenangaben für die Sektion (z. B. "NIST SP 800-63B"). */
    sources?: string[];
}

export interface BlogPillar {
    /** Cluster-Slug, gleichbedeutend mit der Kategorie (blogCategories.ts). */
    slug: string;
    /** SEO-Titel der Pillar-Seite ( Ziellänge unter 60 Zeichen). */
    title: string;
    /** Meta-Description (unter 155 Zeichen). */
    description: string;
    /** Kategorie-Slug, auf den diese Pillar-Seite zeigt. */
    category: string;
    /** Einleitung (2-3 Sätze), direkt unter der H1. */
    intro: string[];
    /** Hauptsektionen der Seite. */
    sections: BlogPillarSection[];
}

export const blogPillarData: Record<string, BlogPillar> = {
    'password-security': {
        slug: 'password-security',
        title: 'Password Security: Habits That Actually Stick',
        description:
            'Why most password rules fail, what actually makes a password strong, and how memorable passwords fit in.',
        category: 'password-security',
        intro: [
            'Most people know they should use stronger passwords. Fewer people can explain what makes a password strong, because the common rules of thumb have changed. This guide covers the habits that hold up in practice.',
            'Keymoji generates emoji-based passwords that are unique per account and easy to remember. The principles below apply whether you use Keymoji, a password manager, or plain text.'
        ],
        sections: [
            {
                heading: 'What makes a password strong',
                paragraphs: [
                    'Length and uniqueness matter more than character variety. A long password that you use on exactly one service beats a short password mixed with symbols and digits. Reusing one password across services turns a single breach into a chain reaction.',
                    'The current NIST guidance backs this up: verifiers SHALL NOT impose composition rules (character-type requirements), SHOULD permit passwords of at least 64 characters, and SHALL screen new passwords against lists of commonly used or breached passwords.'
                ],
                sources: [
                    'NIST SP 800-63B-4 (July 2025), Section 3.1.1.2 - https://pages.nist.gov/800-63-4/sp800-63b.html'
                ]
            },
            {
                heading: 'Why the classic rules fail',
                paragraphs: [
                    'Rules like "one capital letter, one digit, one symbol" push people toward predictable patterns. NIST research shows that users respond to composition rules in very predictable ways: someone who would pick "password" tends to pick "Password1" or "Password1!" when a rule demands an uppercase letter and a digit. Predictable adaptations are not security.'
                ],
                sources: [
                    'NIST SP 800-63B-4 (July 2025), Appendix A - https://pages.nist.gov/800-63-4/sp800-63b.html'
                ]
            },
            {
                heading: 'Memorable passwords without the weakness',
                paragraphs: [
                    'Memorability and strength are not opposites. A passphrase or an emoji sequence can be long enough to resist brute force while still fitting in your head. The catch: the pattern has to be unique per account. The same emoji sequence on fifty services is one breach away from fifty compromised accounts.',
                    'Keymoji generates emoji sequences with a story attached, which gives you a personal mnemonic instead of a generic pattern. Story Mode is optional and runs on Swiss Apertus AI or your own API key.'
                ]
            },
            {
                heading: 'Password managers as an alternative',
                paragraphs: [
                    'A password manager solves uniqueness by storing a random password per service and remembering one master secret for you. It is a solid choice if you want zero memorization. If you prefer not to adopt a full manager, memorable unique passwords are the middle path.',
                    'Both approaches fail in the same way if you reuse the master credential or fall back to old habits after a breach. See the data breaches cluster for what to do when something leaks.'
                ]
            }
        ]
    },
    'emoji-passwords': {
        slug: 'emoji-passwords',
        title: 'Emoji Passwords: Memorable Security Explained',
        description:
            'How emoji passwords work, why they can be both memorable and strong, and where the pitfalls are.',
        category: 'emoji-passwords',
        intro: [
            'Emoji passwords turn a password into a short visual sequence you can actually picture. Done well, that sequence is long, unique per account, and recallable without a manager. Done poorly, it is a pattern attackers can guess.',
            'This pillar page explains the approach and links to the deeper guides in this cluster.'
        ],
        sections: [
            {
                heading: 'How emoji passwords work',
                paragraphs: [
                    'An emoji password maps a sequence of emoji characters to a password string. You remember the pictures and their order; the generator produces the underlying character sequence. Keymoji supports emoji passwords in 15 languages, so the same concept works across locales.'
                ]
            },
            {
                heading: 'Why memorable does not mean weak',
                paragraphs: [
                    'Security depends on length, uniqueness, and unpredictability - not on whether a human can remember the password. A long emoji sequence has more effective length than a short random string with symbols, because you can actually recall and type it correctly on every service. NIST guidance reflects this: no composition rules, a minimum length that favours long secrets, and blocklists that remove the guessable ones.'
                ],
                sources: [
                    'NIST SP 800-63B-4 (July 2025), Section 3.1.1.2 - https://pages.nist.gov/800-63-4/sp800-63b.html'
                ]
            },
            {
                heading: 'The pitfalls',
                paragraphs: [
                    'Predictable emoji choices (sunshine and flowers on every password) recreate the classic substitution problem in a new costume. The sequence must differ per account, and it should not encode personal information (birthday, pet name) that an attacker can research.',
                    'If you reuse the same emoji sequence anywhere, treat it like a reused password: change it everywhere after a breach.'
                ]
            },
            {
                heading: 'Story mode as a mnemonic',
                paragraphs: [
                    'Keymoji can attach a short AI-generated story to each emoji sequence. The story is a memory aid, not a secret channel: it never changes the underlying password and stays in your browser unless you explicitly enable a provider.'
                ]
            }
        ]
    },
    'passkeys-2fa': {
        slug: 'passkeys-2fa',
        title: 'Passkeys and Two-Factor Authentication',
        description:
            'What passkeys are, how they differ from passwords, and when two-factor authentication still matters.',
        category: 'passkeys-2fa',
        intro: [
            'Passkeys replace the shared secret of a password with a cryptographic key pair. That makes phishing and server-side leaks much harder to exploit. Two-factor authentication remains the pragmatic fallback for services that do not support passkeys yet.',
            'This cluster explains both approaches and how they fit together.'
        ],
        sections: [
            {
                heading: 'What a passkey is',
                paragraphs: [
                    'A passkey is a key pair: the private key stays on your device (or in a synced keychain), the public key is registered with the service. During login, the service sends a challenge that only your private key can solve. Nothing shared travels that an attacker could reuse. This is the WebAuthn model: public-key credentials scoped to one service, proven by a signed challenge.'
                ],
                sources: [
                    'W3C WebAuthn Level 2 (W3C Recommendation, 8 April 2021) - https://www.w3.org/TR/webauthn-2/'
                ]
            },
            {
                heading: 'Why passkeys beat passwords',
                paragraphs: [
                    'Because no secret is typed or stored server-side in a reusable form, passkeys resist phishing (there is no password to type on a fake site) and credential stuffing (leaked databases contain no usable passkey material). The FIDO Alliance describes passkeys as phishing-resistant by design: there are no shared secrets and no passwords to steal.'
                ],
                sources: [
                    'FIDO Alliance, Passkeys - https://fidoalliance.org/passkeys/'
                ]
            },
            {
                heading: 'When 2FA still matters',
                paragraphs: [
                    'Not every service supports passkeys. Where it does not, two-factor authentication adds a second factor: something you have (a time-based code or a hardware key) on top of something you know. Keymoji uses a 7-digit OTP code sent by email as its passwordless login - no password to phish.'
                ]
            },
            {
                heading: 'Practical guidance',
                paragraphs: [
                    'Prefer passkeys where offered. Where only passwords and 2FA exist, enable 2FA and use a unique, memorable password. Hardware keys are the strongest option for high-risk accounts: OWASP calls multi-factor authentication the best defense against password-related attacks, and the FIDO Alliance notes that device-bound, hardware-backed passkeys offer the highest security assurance.'
                ],
                sources: [
                    'OWASP Authentication Cheat Sheet - https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html',
                    'FIDO Alliance, Passkeys - https://fidoalliance.org/passkeys/'
                ]
            }
        ]
    },
    'data-breaches': {
        slug: 'data-breaches',
        title: 'Data Breaches: What To Do After a Leak',
        description:
            'A calm checklist for after a data breach: changing passwords, enabling 2FA, and protecting your identity.',
        category: 'data-breaches',
        intro: [
            'A breach notification is stressful, but the response is mechanical: contain, change, verify. This page walks through the order that works, without panic and without overreaction.',
            'Prevention lives in the other clusters: strong unique passwords, 2FA, and breach-aware habits.'
        ],
        sections: [
            {
                heading: 'First hour: contain',
                paragraphs: [
                    'Change the password on the affected service immediately, if you have not already. Use a password you have not used anywhere else. If the breach exposed your email address, change that password too and enable 2FA on the mail account: OWASP recommends re-authentication for sensitive account changes such as email addresses, which is why the mailbox deserves the same treatment as the breached account.',
                    'Reused passwords are the amplification factor. OWASP defines credential stuffing as testing username and password pairs obtained from the breach of another site; that is exactly the chain a single leak starts.'
                ],
                sources: [
                    'OWASP Authentication Cheat Sheet - https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html'
                ]
            },
            {
                heading: 'First day: change and verify',
                paragraphs: [
                    'List every service where you reused the exposed password. Change each one, oldest and most sensitive first (email, banking, social). Check account activity for logins you do not recognize, and enable 2FA wherever it is offered. Since leaked credentials are tested against other sites, every reuse is a target until it is changed.'
                ]
            },
            {
                heading: 'Protect your identity',
                paragraphs: [
                    'If personal data (not just credentials) leaked, watch for follow-up signals: unexpected verification codes, password reset emails you did not request, or new accounts in your name. In the United States, a security freeze (also called a credit freeze) limits access to your credit report and blocks credit inquiries for new accounts. It is free to place and remove, and it must be placed separately at each of the three nationwide credit bureaus (Experian, Equifax, TransUnion). Check what the credit reporting agencies in your country offer.'
                ],
                sources: [
                    'Experian, Security Freeze - https://www.experian.com/freeze/center.html'
                ]
            },
            {
                heading: 'Prevent the next one',
                paragraphs: [
                    'The structural fix is uniqueness: one password per service, stored either in a manager or as a memorable emoji sequence. Combine that with 2FA on your most important accounts and a breach stops being a chain reaction.',
                    'Start with the password security cluster, then set up 2FA through the passkeys and 2FA cluster.'
                ]
            }
        ]
    }
};