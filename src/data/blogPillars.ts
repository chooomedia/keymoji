// src/data/blogPillars.ts
// Pillar-Seiten (Themen-Cluster-Hubs) für den Blog. ENTWURF: Die Inhalte sind
// Redaktions-Entwürfe und werden vor der Veröffentlichung von Christopher Matt
// freigegeben (Paket C der Blog-Neuaufstellung, 21.12.2026).
//
// Regeln (siehe docs/CONTENT-GUIDELINES.md, Paket E):
// - Keine erfundenen Fakten oder Zahlen. Stellen, die eine Quelle brauchen,
//   tragen einen [SOURCE: ...]-Platzhalter und werden erst mit echter Quelle
//   freigegeben.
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
            'Keymoji generates emoji-based passwords that are long, unique per account, and easy to remember. The principles below apply whether you use Keymoji, a password manager, or plain text.'
        ],
        sections: [
            {
                heading: 'What makes a password strong',
                paragraphs: [
                    'Length and uniqueness matter more than character variety. A long password that you use on exactly one service beats a short password mixed with symbols and digits. Reusing one password across services turns a single breach into a chain reaction.',
                    '[SOURCE: NIST SP 800-63B - current guidance on memorized secrets, including length requirements and the deprecation of forced composition rules]'
                ],
                sources: ['NIST SP 800-63B']
            },
            {
                heading: 'Why the classic rules fail',
                paragraphs: [
                    'Rules like "one capital letter, one digit, one symbol" push people toward predictable patterns. Substituting letters with lookalike characters (a for @, e for 3) is the first thing password-cracking dictionaries try. Predictable substitution is not security.',
                    '[SOURCE: NIST SP 800-63B on composition rules]'
                ],
                sources: ['NIST SP 800-63B']
            },
            {
                heading: 'Memorable passwords without the weakness',
                paragraphs: [
                    'Memorability and strength are not opposites. A passphrase or an emoji sequence can be long enough to resist brute force while still fitting in your head. The catch: the pattern has to be unique per account. The same emoji sequence on fifty services is one breach away from fifty compromised accounts.',
                    'Keymoji generates emoji sequences with a story attached, which gives you a personal mnemonic instead of a generic pattern. Story Mode is optional and runs on Swiss Apertus AI or your own API key. [Produkt-Hinweis: Formulierung vor Freigabe mit dem App-Stand abgleichen]'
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
                    'An emoji password maps a sequence of emoji characters to a password string. You remember the pictures and their order; the generator produces the underlying character sequence. Keymoji supports emoji passwords in 15+ languages, so the same concept works across locales.',
                    '[SOURCE: Keymoji-Produktfacts - Anzahl unterstützter Sprachen und generierte Länge vor Freigabe gegen die App prüfen]'
                ]
            },
            {
                heading: 'Why memorable does not mean weak',
                paragraphs: [
                    'Security depends on length, uniqueness, and unpredictability - not on whether a human can remember the password. A long emoji sequence has more effective length than a short random string with symbols, because you can actually recall and type it correctly on every service.',
                    '[SOURCE: NIST SP 800-63B on length as the dominant factor]'
                ],
                sources: ['NIST SP 800-63B']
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
                    'Keymoji can attach a short AI-generated story to each emoji sequence. The story is a memory aid, not a secret channel: it never changes the underlying password and stays in your browser unless you explicitly enable a provider.',
                    '[PRODUKT-HINWEIS: Story-Mode-Details (Apertus, eigener API-Key) vor Veröffentlichung mit dem aktuellen Stand der App abgleichen]'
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
                    'A passkey is a key pair: the private key stays on your device (or in a synced keychain), the public key is registered with the service. During login, the service sends a challenge that only your private key can solve. Nothing shared travels that an attacker could reuse.',
                    '[SOURCE: W3C WebAuthn-Spezifikation (Level 1/2); BSI-Einstufung zu FIDO2/WebAuthn vor Freigabe prüfen]'
                ],
                sources: ['W3C WebAuthn', 'BSI (Prüfung ausstehend)']
            },
            {
                heading: 'Why passkeys beat passwords',
                paragraphs: [
                    'Because no secret is typed or stored server-side in a reusable form, passkeys resist phishing (there is no password to type on a fake site) and credential stuffing (leaked databases contain no usable passkey material).',
                    '[SOURCE: BSI oder FIDO Alliance zur Phishing-Resistenz - exakte Formulierung vor Freigabe prüfen]'
                ]
            },
            {
                heading: 'When 2FA still matters',
                paragraphs: [
                    'Not every service supports passkeys. Where it does not, two-factor authentication adds a second factor: something you have (a time-based code or a hardware key) on top of something you know. Keymoji uses a 7-digit OTP code sent by email as its passwordless login - no password to phish.',
                    '[PRODUKT-HINWEIS: OTP-Flow (7-stellig, E-Mail-Versand) mit dem aktuellen Stand der App abgleichen]'
                ]
            },
            {
                heading: 'Practical guidance',
                paragraphs: [
                    'Prefer passkeys where offered. Where only passwords and 2FA exist, enable 2FA and use a unique, memorable password. Hardware keys are the strongest option for high-risk accounts.',
                    '[SOURCE: BSI-Grundschutz oder Aktuelle Posts zu 2FA-Hierarchie vor Freigabe prüfen]'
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
                    'Change the password on the affected service immediately, if you have not already. Use a password you have not used anywhere else. If the breach exposed your email address, change that password too and enable 2FA on the mail account.',
                    '[SOURCE: BSI-Hinweise zu Handlungsempfehlungen nach Datenlecks vor Freigabe prüfen]'
                ],
                sources: ['BSI (Prüfung ausstehend)']
            },
            {
                heading: 'First day: change and verify',
                paragraphs: [
                    'List every service where you reused the exposed password. Change each one, oldest and most sensitive first (email, banking, social). Check account activity for logins you do not recognize, and enable 2FA wherever it is offered.',
                    '[SOURCE: BSI oder etablierte Sicherheitsanbieter zu Reuse-Ketten - Formulierung vor Freigabe prüfen]'
                ]
            },
            {
                heading: 'Protect your identity',
                paragraphs: [
                    'If personal data (not just credentials) leaked, watch for follow-up signals: unexpected verification codes, password reset emails you did not request, or new accounts in your name. Consider a credit freeze or equivalent where your country offers one.',
                    '[SOURCE: länderabhängige Angebote (CH/DE/US) vor Freigabe prüfen - keine konkrete Empfehlung ohne Quelle]'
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