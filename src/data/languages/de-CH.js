// src/data/languages/de-CH.js
// Swiss German language content

import { formatVersion } from '../../utils/version';

export default {
    _meta: {
        language: 'de-CH',
        name: 'Swiss German',
        nativeName: 'Schweizerdeutsch',
        direction: 'ltr',
        created: new Date().toISOString()
    },
    header: {
        pageTitle: 'Keymoji',
        pageVersion: formatVersion(),
        openMainMenu: 'Hauptmenü öffne',
        closeMainMenu: 'Hauptmenü schliesse'
    },
    index: {
        pageTitle: 'Emoji-Passwort-Generator Schweiz',
        pageDescription:
            '🔑 Iiprägsammi Passwörter, kei Ufwand. 🎯 Starki Emoji-Sequenze. 🌍 15+ Sprache. 🔒 DSGVO-konform.',
        pageKeywords:
            'Keymoji, emoji passwort, passwort generator, sicherheit, online sicherheit',
        pageInstruction: [
            'Wähl dini KI und erstell dini Keymoji-Gschicht',
            '"Zufällig" isch selbsterklärend 😜.',
            'Nach em Generiere wirds in dini Zwischeablage kopiert! 📋'
        ],
        levelHint:
            'Ds Level bestimmt wievil Emojis im Passwort sind — meh Emojis heisst meh Sicherheit.',
        setupStoryMode: 'Eigeni KI bruche',
        setupStoryModeShort: 'Eigeni KI bruche',
        setupStoryModeSwiss: 'Schwiizer KI bruche',
        setupStoryModeSwissShort: 'Schwiizer KI',
        setupStoryModeOr: 'oder',
        setupStoryModeBannerCta: '— Erstell dini Keymoji-Story',
        setupStoryModeBannerText: '😊 Dini Story: Smile isch dis Schlüssel',
        setupStoryModeChip: 'Story Mode aktiviere',
        extensionBannerText: '🔥 Keymoji direkt im Browser nutze',
        extensionBannerChip: 'Extension aluege',
        installBannerText: '📲 Keymoji als App uf dim Gerät',
        installBannerChip: 'App installiere',
        setupStoryModeDescription:
            'Verbind di mit dim KI für personalisiereti Emoji-Passwörter.',
        setupStoryModeSwissDescription:
            'Schwiizer KI für dateschutzbewussti Nutzer. Date bliibe i de Schwiiz, DSGVO-konform, Enterprise-Sicherheit. Perfekt für Privatpersone und Unternehme, wo Datesouveränität schätze.',
        setupStoryModeSwissTooltip:
            'Schwiizer KI (Apertus) - Dateschutzorientierti KI, ghostet i de Schwiiz. Dini Date bliibe i de Schwiiz, gschützt dur Schwiizer Dateschutzgsetz. DSGVO-konform, Enterprise-Sicherheit. Ideal für dateschutzbewussti Nutzer und Unternehme, wo Datesouveränität bruche.',
        storyModeReady: 'KI-generierti Emoji-Passwörter bereit 🤖',
        backToMainText: 'Klick unde 👇 zum zrugggah',
        backToMainButtonText: 'Zrugg zu Home',
        contactText: 'Hesch e Frog oder e coole Vorschlag?',
        contactButtonText: 'Schick mir e Nachricht! 💌'
    },
    emojiDisplay: {
        clickToCopy:
            'Klick oder drück Enter um s generierte Emoji-Passwort in d Zwischeablage z kopiere',
        successMessage: 'Erfolg, in d Zwischeablage kopiert 💾',
        errorMessage: 'Ups, öppis isch schiefgloffe 🤖',
        dailyLimitReachedMessage:
            'Entschuldigung, tägliches Limit vo Aafrage erreicht 😔',
        successStoryMessage: 'Erfolg, Emoji Gschicht generiert 🤖',
        errorStoryMessage: 'Fehler, kei Antwort vom Server 🌀',
        emojiDisplayTitle: 'Emoji Passwort Generator',
        dataPrivacyProcessingInfo:
            '🚀 Emoji-Magie über Webhooks und KI! ✨ Date sind wie Strandsand - si bliebe nöd.',
        clearButton: 'Lösche',
        storyButton: '✨ Gschicht',
        storyButtonClicked: '✨ Gschicht generiere',
        randomButton: '🎲 Zufällig',
        placeholderText:
            'Verzell mir e Gschicht und ich generiere Emoji-Passwörter basierend druf...',
        clipboardError: 'Fehler bim Kopiere in d Zwischeablage'
    },
    donateButton: {
        text: 'Kauf mir e Kaffi',
        openText: 'Das Menü schliesse',
        textMobile: '☕'
    },
    // Kontaktformular (optimiert für Schweizerdeutsch)
    contactForm: {
        pageTitle: 'Hallo, ich bi Christopher',
        pageDescription:
            'Frontend-Entwickler und ich liebe es, benutzerfreundliche Websites mit TypeScript, JavaScript, PHP und HTML zu gestalten und zu programmieren. Zögere nicht und schick mir eine Nachricht wenn du möchtest.',
        nameLabel: '🧑🏻 Din Name',
        emailLabel: 'Dini E-Mail',
        messageLabel: '✍🏻 Dini Nachricht',
        regenerateCaptchaButton: '🔄',
        sendButton: '🚀 Sende',
        sendingButton: '📨 Sende...',
        successMessage: 'Erfolg, Nachricht gsendet - Antwort: < 24 Stunde 🚀',
        errorMessage: 'E unerwartete Fehler isch uftrete 😟',
        requestErrorMessage:
            'Fehler bim Sende vo de Nachricht, bitte versuechs nomol 🙁',
        smirkingFaceImageAlt: 'keymoji emoji schmunzelnds gsicht 1f60f',
        introductionTitle: 'Hesch e Frog oder e coole Vorschlag?',
        introductionText: 'Schick mir e Nachricht!',
        privacyNotice:
            'Si versichert, dini Date sind bi uns in guete Händ 🤲. Dini Details werde nöd a Dritti wiitergäh 🔒.',
        newsletterLabel: 'Ja, ich möcht de Newsletter abonniere',
        emailVerified: 'Verifiziert',
        emailLockedHint: 'Us diim Profil',
        newsletterOptIn: 'Newsletter abonniere',
        newsletterText:
            'Bliib uf em Laufende und abonnier de Newsletter mit Vertraue. {privacyPolicy}',
        privacyPolicyLink: 'Datenschutz azeige',
        privacyPolicyUrl: '/privacy',
        backToMainButton: 'Zrugg zu Home',
        footerText: 'Mit Liebi entwicklet',
        validationErrorMessage:
            'Bitte beheb d Formularfehler vor em Absende 🔍',
        sendingMessage: 'Sende dini Nachricht... 📨',
        emailText: {
            greeting: 'Willkomme',
            confirmationText:
                'Bitte bestätig dini Aafrag damit Christopher weiss, dass du kei intelligente Bot bisch. Du hesch e Nachricht mit folgende Date gsendet:',
            doubleCheck: 'Mir hei dini Nachricht mit folgende Details erhalte:',
            button: 'Bestätig dini E-Mail',
            subject: 'Dini Nachricht a Keymoji isch acho',
            privacy: 'Dini Date werde sicher verarbeitet.'
        },
        validation: {
            nameRequired: 'Name erforderlich',
            nameLength: 'Mindestens 2 Zeiche',
            emailRequired: 'E-Mail erforderlich',
            emailInvalid: 'Ungültigi E-Mail',
            messageRequired: 'Nachricht erforderlich',
            messageLength: 'Mindestens {min} Zeiche'
        },
        autoFilledLabel: 'Automatisch usgfüllt vo dim Account'
    },
    serviceWorker: {
        updateAvailable: 'E neui Version isch verfügbar!',
        manualRefreshNeeded:
            'Neui Version aktiviert. Lade jetzt neu für di neuste Features.',
        updateSuccess: 'App erfolgreich aktualisiert! 🎉',
        reloadButton: 'Neu laden',
        dismissButton: 'Schliessen'
    },
    notFound: {
        pageTitle: '404 - Site nöd gfunde',
        pageDescription:
            'Di Site, wo du suesch, existiert nöd oder isch verschobe wore.',
        oopsTitle: 'Hoppla! Site nöd gfunde',
        oopsDescription:
            'Di Site, wo du suesch, chan verschobe, glöscht oder nie existiert ha.',
        quickNavTitle: 'Schnellnavigation',
        recentEmojisTitle: 'Letzti Keymoji',
        backToHome: 'Zrugg zur Startseite',
        prevEmoji: 'Vorherigs Emoji',
        nextEmoji: 'Nächstes Emoji',
        message: 'Hoppla! Site nöd gfunde 🚫',
        suggestion:
            'Di Site, wo du suesch, chan verschobe, glöscht oder nie existiert ha.',
        backButton: 'Zrugg zur Startseite',
        contactButton: 'Kontaktiere uns',
        navigationTitle: 'Verfügbari Site',
        recentEmojis: 'Letzti Emojis'
    },
    blog: {
        readMore: 'Wiiterlese',
        backToBlog: 'Zrugg zum Blog',
        publishedOn: 'Veröffentlicht am',
        author: 'Autor',
        tags: 'Tags',
        readTime: 'Min Lesezit',
        likes: 'Likes',
        share: 'Teile'
    },
    account: {
        create: 'Konto erstelle',
        manage: 'Konto verwalte',
        login: 'Aamelde',
        logout: 'Abmelde',
        profile: 'Profil',
        settings: 'Iistellige',
        guest: 'Gast',
        free: 'GRATIS',
        pro: 'PRO'
    },
    accessibility: {
        skipToMain: 'Zum Hauptinhalt springe',
        closeModal: 'Modal schliesse',
        openMenu: 'Menü öffne',
        closeMenu: 'Menü schliesse',
        loading: 'Lädt...',
        error: 'Fehler uftrete',
        success: 'Erfolg',
        warning: 'Warnig',
        info: 'Information',
        copyToClipboard: 'In Zwischeablage kopiere',
        copiedToClipboard: 'In Zwischeablage kopiert',
        generatePassword: 'Passwort generiere',
        clearForm: 'Formular lösche',
        sendMessage: 'Nachricht sende',
        toggleDarkMode: 'Dunkelmodus umschalte',
        toggleLanguage: 'Sprach umschalte'
    },
    validation: {
        required: 'Das Feld isch erforderlich',
        email: 'Bitte gib e gültigi E-Mail-Adress i',
        minLength: 'Muss mindestens {min} Zeiche lang si',
        maxLength: 'Darf nöd meh als {max} Zeiche ha',
        invalidFormat: 'Ungültigs Format',
        serverError: 'Serverfehler, bitte versuechs nomol',
        networkError: 'Netzwerkfehler, bitte überprüf dini Verbindig'
    },

    // UserSettings Übersetzige
    userSettings: {
        // Grundlegendi Iistellige
        basicSettings: {
            title: 'Grundlegendi Iistellige',
            description: 'Sprach, Theme und Benachrichtigunge',
            language: {
                label: 'Sprach',
                description: 'Wähl dini bevorzugti Sprach',
                options: {
                    en: '🇺🇸 Englisch',
                    de: '🇩🇪 Dütsch',
                    fr: '🇫🇷 Französisch',
                    es: '🇪🇸 Spanisch',
                    dech: '🇨🇭 Schwiizerdütsch'
                }
            },
            theme: {
                label: 'Theme',
                description: 'Wähl dis visuelli Theme',
                options: {
                    auto: '🔄 Auto',
                    light: '☀️ Hell',
                    dark: '🌙 Dunkel'
                }
            },
            notifications: {
                label: 'Benachrichtigunge',
                description: 'Wichtigi Updates erhalte'
            }
        },

        // Sicherheitsiistellige
        securitySettings: {
            title: 'Sicherheitsiistellige',
            description: 'Passwortstärki und Zeichentype',
            passwordLength: {
                label: 'Passwortlengi',
                description: 'Passwortstärki wähle',
                min: 'Schwach (6)',
                max: 'Stark (20)'
            },
            includeNumbers: {
                label: 'Zahle iischliesse',
                description: 'Numerischi Zeiche hinzufüge (0-9)'
            },
            includeSymbols: {
                label: 'Symbol iischliesse',
                description: 'Sonderzeiche hinzufüge (!@#$%^&*)'
            },
            includeSpecialChars: {
                label: 'Sonderzeiche iischliesse',
                description: 'Erweitereti Sonderzeiche hinzufüge'
            },
            excludeSimilarChars: {
                label: 'Ähnlichi Zeiche uusschliesse',
                description: 'Verwirrendi Zeiche vermiide (l, 1, I)'
            },
            requireUniqueChars: {
                label: 'Eidütigi Zeiche erforderlich',
                description: 'Kei wiederholti Zeiche im Passwort'
            }
        },

        // Emoji-Iistellige
        emojiSettings: {
            title: 'Emoji-Iistellige',
            description: 'Emoji-Aazahl, Kategorie und Muster',
            emojiCount: {
                label: 'Emoji-Aazahl',
                description: 'Aazahl vo de Emojis im Passwort',
                min: 'Min (3)',
                max: 'Max (10)'
            },
            emojiPattern: {
                label: 'Emoji-Muster',
                description: 'Emoji-Aornig wähle',
                options: {
                    random: 'Zufällig',
                    sequential: 'Sequenziell',
                    alternating: 'Wächselnd'
                }
            },
            emojiTheme: {
                label: 'Emoji-Theme',
                description: 'Emoji-Stil wähle',
                options: {
                    mixed: 'Gmischt',
                    cute: 'Süss',
                    professional: 'Professionell',
                    fantasy: 'Fantasy'
                }
            }
        },

        // Generierigsiistellige
        generationSettings: {
            title: 'Generierigsiistellige',
            description: 'Auto-Generierig und Zwischeablage-Optione',
            autoGenerate: {
                label: 'Auto-Generierig',
                description: 'Passwörter automatisch generiere'
            },
            copyToClipboard: {
                label: 'In Zwischeablage kopiere',
                description: 'Generierti Passwörter automatisch kopiere'
            },
            showStrength: {
                label: 'Stärki azeige',
                description: 'Passwortstärki-Meter azeige'
            },
            strengthThreshold: {
                label: 'Stärki-Schwelle',
                description: 'Minimali erforderlichi Passwortstärki',
                options: {
                    low: 'Niedrig',
                    medium: 'Mittel',
                    high: 'Hoch'
                }
            },
            autoRefresh: {
                label: 'Auto-Aktualisierig',
                description: 'Schwachi Passwörter automatisch neu generiere'
            }
        },

        // Datenschutz-Iistellige
        privacySettings: {
            title: 'Datenschutz-Iistellige',
            description: 'Datesammlig und Sharing-Präferenze',
            saveHistory: {
                label: 'Verlauf speichere',
                description: 'Generierti Passwörter lokal speichere'
            },
            analytics: {
                label: 'Analytics',
                description: 'Anonymi Nutzigsstatistike'
            },
            shareUsage: {
                label: 'Nutzig teile',
                description: 'Nutzigsdate für Verbesserige teile'
            },
            exportHistory: {
                label: 'Verlauf exportiere',
                description: 'Passwortverlauf in Datei exportiere'
            },
            backupSettings: {
                label: 'Iistellige sichere',
                description: 'Iistellige automatisch sichere'
            }
        },

        // Pro-Features
        proFeatures: {
            title: 'Pro-Features',
            description: 'Erweitereti Iistellige und Premium-Features',
            securityAudit: {
                label: 'Sicherheits-Audit',
                description: 'Umfassendi Sicherheitsanalys',
                buttonText: 'Audit starte'
            },
            breachCheck: {
                label: 'Dateleck-Prüfig',
                description: 'Passwörter gege bekannti Datelecks prüfe'
            },
            strengthAnalytics: {
                label: 'Stärki-Analytics',
                description: 'Erweitereti Passwortstärki-Analys'
            }
        }
    },

    // Accounting und Sicherheit
    accounting: {
        // Login und Authentifizierig
        login: {
            title: 'Aamelde',
            emailPlaceholder: 'E-Mail-Adress iigäh',
            magicLinkSent: 'OTP gsendet!',
            magicLinkError: 'Fehler bim Sende vom OTP',
            verificationSuccess: 'E-Mail erfolgreich verifiziert!',
            verificationError: 'E-Mail-Verifikation fehlgschlage',
            rateLimitExceeded: 'Zu vieli Aameldeversüech. Bitte warte.',
            sessionExpired: 'Sitzig abgloffe. Bitte meld dich nomol a.'
        },

        // Account-Management
        account: {
            title: 'Account-Verwaltig',
            profile: 'Profil',
            settings: 'Iistellige',
            logout: 'Abmelde',
            logoutSuccess: 'Erfolgreich abgmeldet',
            accountCreated: 'Account erfolgreich erstellt',
            accountUpdated: 'Account erfolgreich aktualisiert',
            accountError: 'Fehler bi de Account-Verwaltig'
        },

        // Sicherheits-Events
        security: {
            loginAttempt: 'Aameldeversüech',
            loginSuccess: 'Erfolgreichi Aameldig',
            loginFailed: 'Fehlgschlagene Aameldig',
            logout: 'Abmeldig',
            sessionExpired: 'Sitzig abgloffe',
            suspiciousActivity: 'Verdächtigi Aktivität',
            verificationSuccess: 'Verifikation erfolgreich',
            verificationFailed: 'Verifikation fehlgschlage',
            accountCreated: 'Account erstellt',
            accountUpdated: 'Account aktualisiert',
            securityAudit: 'Sicherheits-Audit durchgfüehrt'
        },

        // Validierig
        validation: {
            required: 'Das Feld isch erforderlich',
            emailInvalid: 'Bitte gib e gültigi E-Mail-Adress i',
            urlInvalid: 'Bitte gib e gültigi URL i',
            phoneInvalid: 'Bitte gib e gültigi Telefonnummer i',
            passwordWeak:
                'Passwort muss mindestens 8 Zeiche mit Gross-, Chliibuechstabe und Zahl enthalte',
            minLength: 'Mindestlengi isch {min} Zeiche',
            maxLength: 'Maximallengi isch {max} Zeiche',
            minValue: 'Mindestwert isch {min}',
            maxValue: 'Maximalwert isch {max}',
            validInput: 'Gültigi Iigab'
        },

        // Context Menu
        contextMenu: {
            exportSettings: 'Iistellige exportiere',
            importSettings: 'Iistellige importiere',
            resetToDefault: 'Uf Standard zruggsetze',
            proMessage:
                '💎 Pro-Nutzer chönd ihri Iistellige exportiere und importiere'
        }
    },

    // Modals und Benachrichtigunge
    modals: {
        success: 'Erfolg',
        error: 'Fehler',
        warning: 'Warnig',
        info: 'Information',
        confirm: 'Bestätige',
        cancel: 'Abbreche',
        close: 'Schliesse',
        loading: 'Lädt...',
        saving: 'Speichere...',
        exporting: 'Exportiere...',
        importing: 'Importiere...',
        resetting: 'Zruggsetze...',
        closeModal: 'Modal schliesse',
        modalClosesIn: 'Modal schliesst in {seconds} Sekunde',
        modalClosesInSingular: 'Modal schliesst in {seconds} Sekund',
        modalPaused: 'Countdown pausiert'
    },
    versions: {
        pageTitle: 'Versionsverlauf',
        pageDescription:
            'Überprüf d Entwickligsgschicht und de Changelog vo Keymoji, em Emoji-Passwort-Generator.',
        currentLabel: 'Aktuell',
        backToTop: 'Nach oben'
    },

    // AccountManager Übersetzungen
    accountManager: {
        // Seitentitel und Beschreibige
        pageTitle: 'Account Verwaltig',
        pageDescription:
            'Verwalte dini Sicherheitsiistellige und Account-Präferenze',
        welcomeBack: 'Willkomme zrugg, {name}! 👋',
        welcomeBackNoName: "👋 Willkomme zrugg!",
        welcomeDescription:
            'Bereit zum Erstelle vo tolli Emoji-Passwörter? Din Account isch sicher und bereit!',
        returnUserTitle: '👋 Willkomme zrugg!',
        returnUserDescription:
            'Mir hei dini E-Mail-Adress erkennt. Logg dich schnell ih.',
        verificationTitle: '📧 Überprüf dini E-Mail und bestätig',
        verificationDescription:
            'Überprüf dini E-Mail {email} und klick uf de Magic-Link zum Abschluss vo de Iistellig',
        verifyingTitle: '🔗 Magic-Link wird überprüft...',
        verifyingDescription: 'Bitte warte während mir din Account überprüfe.',
        verificationErrorTitle: '❌ Überprüfig fehlgschlage',
        verificationErrorDescription: 'E Fehler isch uftrete.',

        // Knöpfe und Aktione
        buttons: {
            createMagicLink: 'Code per E-Mail schicke',
            loginToAccount: 'I Account ihlogge',
            checkAccountExists: 'Account wird überprüft...',
            sendingMagicLink: 'Code wird gsendet...',
            accountExists: 'Account gfunde - Logge ih...',
            accountNotFound: 'Account nöd gfunde - Erstelle...',
            sessionExpired: 'Session abgloffe - Nomol ihlogge',
            loginAgain: '🔐 Nomol ihlogge',
            createNewAccount: 'Neue Account erstelle',
            resendMagicLink: '🔄 Neue Code sende',
            backToAccountOptions: '← Zrugg',
            addProfile: 'Hinzufüge',
            hideProfile: 'Verstecke',
            profileData: 'Profil-Date',
            showFullForm: 'Vollständigs Formular zeige',
            compactView: 'Kompakti Aasicht',
            addName: 'Din Name hinzufüge'
        },

        // Formular-Labels
        emailLabel: 'E-Mail',
        nameLabel: 'Name',

        // Aktione
        actions: {
            saveSettings: '💾 Iistellige speichere',
            backToHome: '← Zrugg zu Home',
            skipAccount: '❌ {type} überspringe',
            createAccount: '🚀 {type} Account erstelle',
            settingsSaved: 'Iistellige erfolgreich gspeichert!'
        },

        // Statistike
        statistics: {
            storiesGenerated: 'Generierti Gschichte',
            remainingGenerations: 'Verbleibendi Generierige',
            noDataTitle: 'Kei Date',
            noDataMessage:
                'Generier Emojis zum dini echte Nötzigsdate sammlä und da azzeige.',
            refreshButton: 'Aktualisiere',
            loading: 'Ladet...'
        },

        // Tägligi Generierige
        // Post-login background sync
        postLoginSync: {
            loading: "Ladet...",
            error: "Kontodate chönd nöd vollständig glade wärde.",
            retry: "Nomol versueche"
        },

        // Daily generations
        dailyGenerations: 'Tägligi Generierige',

        // Aazeig vo verbleibende Generierige
        remainingDisplay: '{remaining} / {limit}',

        // Vorteil
        benefits: {
            free: {
                dailyGenerations: '10 tägligi sicheri Generierige',
                dailyGenerationsDesc:
                    'KI-resistenti Technologie für maximali Sicherheit',
                decentralizedData: 'Kostenlosi Schwiizer KI',
                decentralizedDataDesc:
                    'Apertus, ChatGPT, Gemini, Claude, Mistral & meh - direkt nutzbar',
                webApp: 'Als Web-App verfüegbar',
                webAppDesc: 'Sofort verfüegbar - kei Installation nötig'
            },
            pro: {
                unlimitedGenerations: 'Unbegrenzti sicheri Generierige',
                unlimitedGenerationsDesc:
                    'Erstell so vieli Passwörter wie du bruchsch - ohni Limite',
                browserExtension: 'Browser-Erwiterig (Q3 2026)',
                browserExtensionDesc:
                    'Sicherheit direkt im Browser - automatisch und überall',
                apiIntegration: 'API-Integration (Q3 2026)',
                apiIntegrationDesc:
                    'Integrier Sicherheit nahtlos in dini eigene Anwendige'
            }
        },

        // Verifikation
        verification: {
            titleNew: 'Code zur Registrierig',
            titleReturn: 'Code zum Ilogge',
            sentTo: 'Code gschickt an',
            codeLabel: '7-stellige Bestätigungscode',
            codePlaceholder: '1234567',
            submitCode: '✅ Code bestätige',
            verifying: 'Wird überprüft...',
            codeError: 'Bitte gib de 7-stellige Code ii.',
            codeInvalid:
                'Ungültige oder abglaufene Code. Bitte neue Code aafroge.',
        
            codeExpired: 'De Code isch abglaufe. Bitte neue Code aafroge.',
            serviceUnavailable: 'Verifizierbarigsdienst nöd verfüegbar. Bitte versuech es später nomol.'
        },

        // Login error messages (mapped from server errorCode)
        login: {
            rateLimitExceeded: 'Z vil Versuech. Bitte wart 10 Minute.',
            invalidEmail: 'Bitte gib e gültigi E-Mail-Adässe ii.',
            emailServiceError:
                'E-Mail-Dienst isch derzimi nöd verfüegbar. Bitte versuech es später nomol.'
        },

        // Privacy link in account footer
        privacyLink: 'Datenschutzerklärung & Daterächt',

        // Hilf-Sektion
        help: {
            title: '💡 Bruchsch Hilf?',
            spamFolder:
                '• Überprüf din Spam-Ordner falls du d E-Mail nöd gsehsch',
            codeExpiry: '• De Code isch 15 Minute gültig',
            magicLinkExpiry: '• Codes laufe nach 15 Minute ab',
            requestNewLink: '• Du chasch jederziit e neue Code aafroge',
            noLink: '• Kein Link-Klick nötig – einfach Code iigee',
            noPassword: '• Kei Passwort nötig – einfach Code iigee'
        },

        // Footer
        footer: {
            magicLink: 'Easy Login',
            instantSetup: 'Sofortigi Iistellig',
            noSpam: 'Kei Spam',
            text: 'Magic-Links werde per E-Mail gsendet und sin 15 Minute gültig.',
            privacy: 'Dini Date werde sicher verarbeitet.',
            legal: 'Rechtlichs',
            versionHistory: 'Versionsverlauf'
        },

        // Limite und Nachrichte
        canStillGenerate: 'Du chasch immerno Emojis generiere!',
        limitReached:
            'Tägligs Limit erreicht. Upgrade uf PRO für unbegrenzti Generierige.',

        // Account-Alter
        accountAge: {
            today: '✨ FREE: Sit hüt!',
            yesterday: '🚀 FREE: Sit gester!',
            days: '🔥 FREE: Sit {days} Täg!',
            weeks: '⚡ FREE: Sit {weeks} Wuche{plural}!',
            months: '💪 FREE: Sit {months} Mönet{plural}!',
            years: '🏆 FREE: Sit {years} Jahr{plural}!',
            accountSince: 'Account sit {days} {unit}',
            since: 'sit {days} {unit}',
            day: 'Tag',
            daysLabel: 'Täg',
            accountCreated: 'Account erstellt',
            createdTodayFree: '✨ Din nagelneue FREE-Account isch bereit!',
            createdTodayPro: '💎 Willkomme im PRO-Club — exklusiv ab hüt!',
            createdRecentlyFree: '✨ FREE-Account — frisch und bereit!',
            createdRecentlyPro: '💎 PRO-Account — exklusiv und neu!'
        },

        // Validierig
        validation: {
            emailInvalid: 'Bitte gib e gültigi E-Mail-Adress ih',
            nameInvalid: 'Bitte gib din Name ih (mindestens 2 Zeiche)'
        },

        // Nachrichte
        messages: {
            settingsReset: 'Iistellige uf Standard zrugggsetzt',
            exportFailed: 'Export vo Iistellige fehlgschlage',
            settingsExported: 'Iistellige erfolgreich exportiert',
            settingsImported: 'Iistellige erfolgreich importiert',
            importFailed: 'Import fehlgschlage',
            freeAccountActivated: 'Gratis-Account aktiviert!',
            chartLoadFailed: 'Fehler beim Lade vo de Diagramm-Date',
            accountFoundSendingCode: 'Account gfunde! Code wird gsendet.',
            accountFoundSendingLink: 'Account gfunde! Code wird gsendet.',
            accountFound: 'Account gfunde',
            newAccountCreated: 'Account erstellt! Willkomme, {name}! 🎉',
            newAccountCreatedNoName: "Konto erstellt! 🎉",
            creatingNewAccount:
                'Neue Account wird erstellt — prüef dini E-Mail für de Code.',
            magicLinkSendFailed:
                'Code-Versand fehlgschlage. Bitte versuech es nomol.',
            otpVerified: 'Code bestätigt — du bisch ihgloggt!',
            magicLinkVerified: 'Code erfolgreich verifiziert!',
            magicLinkVerificationFailed: 'Code-Verifikation fehlgschlage',
            chartDataRefreshed: 'Diagramm-Date erfolgreich aktualisiert!',
            refreshFailed: 'Aktualisierig vo Date fehlgschlage',
            noNewData: 'Kei neui Date verfügbar',
        
            logoutSuccess: 'Erfolgreich abgmäldet',
            magicLinkSent: 'Code gsendet! Gib de 7-stellig Code use dimä E-Mail ii.',
        },

        // Apertus Info
        apertusInfo:
            '🇨🇭 Koschtlose Schwiizer KI, ygbaut. Apertus — Open-Source-LLM vo EPFL & ETH Züri. Dini Date bliibe id Schwiiz. Kei API-Key nötig.',
        apiKeyLabel: 'API-Schlüssel',
        apiKeyLabelApertus: 'Hugging-Face-Token',
        apiKeyLabelCustom: 'Eigener API-Schlüssel',
        optional: 'optional',
        verified: 'Verifiziert',
        testBtn: 'Teste',
        apertusBuiltIn:
            'Integrierte Token aktiv — funktioniert ohni eigene Key.',
        apertusOwnToken:
            "Optional: Eigene Hugging-Face-Token (hf_…) yygebe, zum persönlichs Kontingent z'verwende.",
        apertusGetToken: 'Koschtlosen HF-Token hole',
        openaiHint: 'Bruucht en kostenpflichtigen OpenAI API-Key (sk-…).',
        geminiHint:
            'Koschtloses Kontingent verfügbar. Key im Google AI Studio erstelle.',
        claudeHint: 'Bruucht en Anthropic API-Key (sk-ant-…).',
        mistralHint: 'Europäischi KI. Key uf console.mistral.ai erstelle.',
        customHint:
            'OpenAI-kompatibler Endpunkt. Basis-URL und API-Key unten yygebe.',
        getApiKey: 'API-Key hole',
        savedKeys: 'Gspeichert',

        // Upgrade-Sektion
        upgrade: {
            upgradeToPro: 'Uf Pro upgraden',
            upgradeToProForFeatures:
                'Uf Pro upgraden für erweitereti Funktione',
            unlimitedGenerations:
                'Unbegrenzti Generierige und erweitereti Sicherheitsfunktione'
        },

        // Kontext-Menü
        contextMenu: {
            exportSettings: 'Iistellige exportiere',
            importSettings: 'Iistellige importiere',
            resetToDefault: 'Uf Standard zruggsetze',
            logout: 'Uslogge',
            settingsMenu: 'Iistellige-Menü'
        },

        // Funktione
        features: {
            proFeature: 'Pro-Funktion'
        },

        // Pro-Funktion Modal
        proFeatureModal: {
            title: 'Pro-Funktion',
            proBenefits: 'Pro-Vorteil:',
            unlimitedGenerations: 'Unbegrenzti Emoji-Generierige',
            advancedSecurity: 'Erweitereti Sicherheitsfunktione',
            prioritySupport: 'Prioritäts-Support',
            earlyAccess: 'Früeher Zugang zu neue Funktione',
            maybeLater: 'Vielleicht spöter',
            upgradeToPro: 'Uf Pro upgraden',
            // Pro-Upgrade spezifisch
            proUpgrade: 'Pro-Upgrade',
            unlockAdvancedFeatures:
                'Alli erweitereti Funktione und Iistellige freischalte',
            upgradeProNow: '💎 Jetzt uf Pro upgraden'
        },

        // Account-Stufe
        tiers: {
            free: 'GRATIS',
            pro: 'PRO',
            freeAccount: 'Gratis-Account',
            proAccount: 'Pro-Account'
        },

        // Badges
        freeBadge: '✨ GRATIS',
        proBadge: '💎 PRO',

        // Demo-Grafik (wenn kein Datä vorhanden)
        demoChart: {
            title: 'Kein Datä',
            description:
                'Generier Emojis zum Sammle vo dinä echten Nutzigsdatä und zum Azeige da.',
            cta: 'Keymoji erstelle'
        },

        // Beschreibige
        freeDescription: '✨ Gratis-Sicherheit',
        proDescription: '💎 Enterprise-Sicherheit'
    },

    // Allgemeini UI-Texte

    consent: {
        title: 'Dateschutz-Iistellige',
        description:
            "Mir verwände minimali Date für d'Verbesserig vo Ihrer Erfahrig.",
        analytics: 'Anonymi Nutziganalytik',
        analyticsHint: "Hilft öis d'App z'verbessere — kei persönlichi Date",
        saveHistory: 'Lokali Nutzigschichte speichere',
        saveHistoryHint: 'Nur in Ihrem Browser gspeichert',
        accept: 'Mini Uswahl speichere',
        acceptAll: 'Alles akzeptiere',
        decline: 'Optionali ablehne',
        moreInfo: 'Dateschutzerklärig',
        legalInfo: 'Impressum',
        privacy: 'Dateschutz & Impressum',
        necessaryTitle: 'Technisch nötig',
        necessaryHint: 'Für de Betrieb erforderlich — immer aktiv',
        necessaryStorage: 'Iistellige & Design-Präferenz (localStorage)',
        necessarySession: 'Login-Session (nur im Browser-Speicher)',
        necessaryOtp: 'OTP-Code zur Aathentifizierig (einmalig per E-Mail)',
        historyDetail: 'Nutzigsdagramm-Date (Generieriige pro Tag)',
        historyScope: 'Nie a Server gschickt — nur in Ihrem Browser',
        analyticsDetail:
            'Anonymisierti Syyteufruef-Zähler (IP uf x.x.x.0 anonymisiert)',
        analyticsProcessor:
            'Verarbaitet über üsi eigeni n8n-Instanz uf DigitalOcean (EU)'
    },

    ui: {
        save: 'Speichere',
        cancel: 'Abbreche',
        reset: 'Zruggsetze',
        export: 'Exportiere',
        import: 'Importiere',
        delete: 'Lösche',
        edit: 'Bearbeite',
        add: 'Hinzufüge',
        remove: 'Entferne',
        search: 'Suche',
        filter: 'Filtere',
        sort: 'Sortiere',
        refresh: 'Aktualisiere',
        back: 'Zrugg',
        next: 'Wiiter',
        previous: 'Zurück',
        submit: 'Absende',
        loading: 'Lädt...',
        error: 'Fehler',
        success: 'Erfolg',
        warning: 'Warnig',
        info: 'Info'
    },
    // Turnstile-Hinweise (unter den Eingabefeldern)
    turnstileNotice: {
        story: 'Die Verifizierung wurde nicht abgeschlossen. Stories werden erst nach der Verifizierung erstellt.',
        contact: 'Die Verifizierung wurde nicht abgeschlossen, es wurde nichts gesendet. Drücke auf Senden, um es erneut zu versuchen.',
        account: 'Die Verifizierung wurde nicht abgeschlossen, es wurde kein Login-Code gesendet. Drücke den Button, um es erneut zu versuchen.'
    }
};
