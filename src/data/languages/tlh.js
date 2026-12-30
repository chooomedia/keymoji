// src/data/languages/tlh.js
// Klingon language content

import { formatVersion } from '../../utils/version';

export default {
    _meta: {
        language: 'tlh',
        name: 'Klingon',
        nativeName: 'tlhIngan Hol',
        direction: 'ltr',
        created: new Date().toISOString()
    },
    header: {
        pageTitle: 'Keymoji',
        pageVersion: formatVersion(),
        openMainMenu: 'QIn qun leQ yIpoSmoH',
        closeMainMenu: 'QIn qun leQ yISoQmoH'
    },
    index: {
        pageTitle: "emoji mu'ghom chenwI'",
        pageDescription:
            "🔑 mu'ghommey qaw'laH, Qatlhbe'. 🎯 emoji mu'ghommey HoSghaj. 🌍 15 HolmeyDaq law'. 🔒 GDPR.",
        pageKeywords:
            "Keymoji, emoji mu'ghom, mu'ghom chenwI', Qan, De' Qanbogh, De' Qan chu'", // Doppelte Anführungszeichen für gültige Syntax
        pageInstruction: [
            "QIn SaghwI' lIj yI'ang, 'ej Keymoji lutlIj yI'ang",
            "Random QIjbe'lu' – Qapchu' 😜.",
            "DachenmoHDI', De' QInlIjDaq pollu'! 📋"
        ],
        levelHint: "Level'e' emoji mI' DIngu' — emoji law' 'e' QaQ.",
        setupStoryMode: 'QIn yuDmoH',
        setupStoryModeShort: 'QIn yuDmoH',
        setupStoryModeSwiss: "Swiss AI yIlo'",
        setupStoryModeSwissShort: 'Swiss AI',
        setupStoryModeOr: "ghap",
        setupStoryModeBannerCta: "— Keymoji Lut lIj DachenmoH",
        setupStoryModeBannerText: "😊 QInlIj: tlhIngan bom'e' lIj",
        setupStoryModeChip: "Story Mode yIchu'",
        extensionBannerText: "🔥 BrowserDaq Keymoji yIlo'",
        extensionBannerChip: "Extension yIlegh",
        setupStoryModeDescription:
            "QIn SaghwI' lIjDaq Yu' Daghaj QIn mu'ghommey HevmoHmeH",
        setupStoryModeSwissDescription:
            'Swiss-made AI for privacy-focused users. Data stays in Switzerland, GDPR-compliant, enterprise security. Perfect for individuals and businesses who value data sovereignty.',
        setupStoryModeSwissTooltip:
            'Swiss AI (Apertus) - Privacy-first AI hosted in Switzerland. Your data stays in Switzerland, protected by Swiss data protection laws. GDPR-compliant, enterprise-grade security. Ideal for privacy-conscious users and businesses requiring data sovereignty.',
        storyModeReady:
            "QIn wIvchu' 'echadmo'chu' emoji mu'ghommey wI'meH tuHmaH 🤖",
        backToMainText: "bIruchqa'meH, bIngDaq yI'nga' 👇",
        backToMainButtonText: 'juH wIchegh',
        contactText: "Dap yIghaj'a'? pagh QIn QaQ Daghaj'a'?",
        contactButtonText: 'QIn yIngeH! 💌'
    },
    emojiDisplay: {
        clickToCopy:
            "QIn yInga' pagh Enter yI'uy, emoji mu'ghom chenbogh QInlIjDaq yIlan",
        successMessage: "Qapla'! QInlIjDaq lanlu' 💾",
        errorMessage: "Qagh! vay' Qapbe' 🤖",
        dailyLimitReachedMessage:
            "bItlhutlhta'! jaj HochDaq poQ Qav chavlu' 😔",
        successStoryMessage: "Qapla'! emoji lut chenmoHlu' 🤖",
        errorStoryMessage: "Qagh! QIn QaywI' jangbe' 🌀",
        emojiDisplayTitle: "emoji mu'ghom chenwI'",
        dataPrivacyProcessingInfo:
            "🚀 emoji 'IDnar QulwI' De' QaywI' je! ✨ De' rur puH nagh – ratlhbe'.",
        clearButton: "✖️ QIjHa'",
        storyButton: '✨ lut',
        storyButtonClicked: '✨ lut yIngeH',
        randomButton: "🎲 SuvwI'",
        placeholderText: "lut yIja', vaj emoji mu'ghommey vIchenmoH",
        clipboardError: "Qagh! QInlIjDaq lanlaHbe'"
    },
    donateButton: {
        text: "HIq HIje'", // "Buy me a drink" (Klingonen trinken lieber Blutwein oder Schnaps)
        openText: "meQwI' Qorwagh yISoQmoH", // "Schließe dieses Fenster" (wörtlich: Schließe das heiße Fenster)
        textMobile: '🍶' // Sake-Flasche als Anspielung auf Alkohol
    },
    // Contact form (optimized for Klingon)
    contactForm: {
        pageTitle: 'nuqneH, jIH Christopher', // "Hallo, ich bin Christopher"
        pageDescription:
            "De'wI' QulwI' jIH 'ej jIQuch QIn QulwI' De' QulwI' je vIchenmoH. bIHeghbe'chugh QIn yIngeH.",
        nameLabel: '🧑🏻 ponglIj',
        emailLabel: "QI'yaH",
        messageLabel: '✍🏻 QInlIj',
        regenerateCaptchaButton: '🔄',
        sendButton: '🚀 QIn yIngeH',
        sendingButton: "📨 QIn Qanglu'",
        successMessage: "Qapla'! QIn Qanglu' - jang: < 24 rep 🚀",
        errorMessage: "Qagh! vay' Qapbe' 😟",
        requestErrorMessage: "Qagh! QIn QanglaHbe', yIqaSqa' 🙁",
        smirkingFaceImageAlt: "keymoji emoji QuchHa' 1f60f",
        introductionTitle: "Dap yIghaj'a'? pagh QIn QaQ Daghaj'a'?",
        introductionText: 'QIn yIngeH!',
        privacyNotice:
            "yIvoqQo', De'lIj Qanlu'! De'lIj latlhpu'vaD Qangbe'lu'. 🔒",
        newsletterLabel: "HIja', jIH nuqneH newsletter yIlan",
        newsletterOptIn: 'Newsletter yIlan',
        newsletterText: "Qanglu' 'ej newsletter yIlan. {privacyPolicy}",
        privacyPolicyLink: "De' polchu'ghach yIlan",
        privacyPolicyUrl: '/privacy',
        backToMainButton: 'juH wIchegh',
        footerText: "parmaqmo' QulwI' Qun",
        validationErrorMessage: "Qagh! QIn QulwI' Qaghmey yIbachqa' 🔍",
        sendingMessage: "QInlIj Qanglu'... 📨",
        emailText: {
            greeting: "yI'el",
            confirmationText:
                "QInlIj yI'ach, vaj Christopher Sovbe' QInwI' SuvwI' SoHbe'. QInlIj De'vam DangeH:",
            doubleCheck: "QInlIj De'vam wIHevpu':",
            button: "QI'yaH yI'ach",
            subject: "QInlIj Keymoji Hevpu'",
            privacy: "De'lIj Qanlu'."
        },
        validation: {
            nameRequired: "ponglIj poQlu'",
            nameLength: "cha' DeghHomHom poQlu'",
            emailRequired: "QI'yaH poQlu'",
            emailInvalid: "QI'yaH vItlhutlhbe'",
            messageRequired: "QIn poQlu'",
            messageLength: "{min} DeghHomHom poQlu'"
        },
        autoFilledLabel: "QInlIj De' QulwI'vo'"
    },
    serviceWorker: {
        updateAvailable: "chu' De' QulwI' poQlu'!",
        manualRefreshNeeded:
            "chu' De' QulwI' QulmoHlu'. chu' De' QulwI' HevmeH yI'uy.",
        updateSuccess: "QulwI' QulmoHlu'! 🎉",
        reloadButton: "chu'qa'",
        dismissButton: 'SoQmoH'
    },
    notFound: {
        pageTitle: "404 - De' QulwI' Qagh",
        pageDescription: "De' QulwI' SoHvaD Qagh pagh QulwI' chu'lu'.",
        oopsTitle: "Qagh! De' QulwI' Qagh",
        oopsDescription: "De' QulwI' SoHvaD QulwI' chu'lu' pagh Qaghlu' pagh Qaghbe'lu'.",
        quickNavTitle: "QulwI' QulwI'",
        recentEmojisTitle: "emoji Qaghbe' Keymoji",
        backToHome: 'juH wIchegh',
        prevEmoji: "emoji Qaghbe'",
        nextEmoji: "emoji chu'",
        message: "Qagh! De' QulwI' Qagh 🚫",
        suggestion: "De' QulwI' SoHvaD QulwI' chu'lu' pagh Qaghlu' pagh Qaghbe'lu'.",
        backButton: 'juH wIchegh',
        contactButton: 'QIn yIngeH',
        navigationTitle: "De' QulwI' poQlu'",
        recentEmojis: "emoji Qaghbe'"
    },
    blog: {
        readMore: 'vaj yIlan',
        backToBlog: 'blog wIchegh',
        publishedOn: "QulmoHlu'",
        author: "QulwI'",
        tags: 'Qagh',
        readTime: 'rep lan',
        likes: 'Quch',
        share: 'Qang'
    },
    account: {
        create: 'Huch Qan chenmoH',
        manage: "Huch Qan QulwI'",
        login: "QIn yI'ang",
        logout: "QIn yIchu'",
        profile: "QulwI'",
        settings: "QulwI'",
        guest: "QInwI'",
        free: 'HUTLH',
        pro: 'PRO'
    },
    accessibility: {
        skipToMain: "QIn QulwI' wIchegh",
        closeModal: "meQwI' yISoQmoH",
        openMenu: 'QIn qun yIpoSmoH',
        closeMenu: 'QIn qun yISoQmoH',
        loading: "Qanglu'...",
        error: 'Qagh Qap',
        success: "Qapla'",
        warning: 'Qagh',
        info: "De'",
        copyToClipboard: 'QInlIjDaq yIlan',
        copiedToClipboard: "QInlIjDaq lanlu'",
        generatePassword: "mu'ghom yIchenmoH",
        clearForm: "QIn QulwI' yIQIjHa'",
        sendMessage: 'QIn yIngeH',
        toggleDarkMode: "Qagh QulwI' yIpoSmoH",
        toggleLanguage: 'Hol yIpoSmoH'
    },
    validation: {
        required: "De' QulwI' poQlu'",
        email: "QI'yaH vItlhutlh yI'ang",
        minLength: "{min} DeghHomHom poQlu'",
        maxLength: "{max} DeghHomHom Qaw'laHbe'",
        invalidFormat: "Qagh QulwI'",
        serverError: "QaywI' Qagh, yIqaSqa'",
        networkError: "De' Qagh, QInlIj yIlan"
    },
    versions: {
        pageTitle: "De' QulwI' lut",
        pageDescription:
            "Keymoji De' QulwI' lut 'ej emoji mu'ghom chenwI' De' QulwI' lut.",
        currentLabel: "DaH (Current)",
        backToTop: "qet (Scroll up)"
    },

    // UserSettings translations
    userSettings: {
        // Basic settings
        basicSettings: {
            title: "QulwI' QulwI'",
            description: "Hol, QulwI' 'ej QIn",
            language: {
                label: 'Hol',
                description: "Hol SoHvaD QulwI' yI'ang",
                options: {
                    en: '🇺🇸 English',
                    de: '🇩🇪 German',
                    fr: '🇫🇷 French',
                    es: '🇪🇸 Spanish'
                }
            },
            theme: {
                label: "QulwI'",
                description: "QulwI' SoHvaD QulwI' yI'ang",
                options: {
                    auto: '🔄 Auto',
                    light: '☀️ Light',
                    dark: '🌙 Dark'
                }
            },
            notifications: {
                label: 'QIn',
                description: "QIn poQlu' Hev"
            }
        },

        // Security settings
        securitySettings: {
            title: "Qan QulwI'",
            description: "mu'ghom Qan 'ej DeghHomHom QulwI'",
            passwordLength: {
                label: "mu'ghom DeghHomHom",
                description: "mu'ghom Qan yI'ang",
                min: 'Qagh (6)',
                max: 'Qan (20)'
            },
            includeNumbers: {
                label: "mI' yIlan",
                description: "mI' DeghHomHom yIlan (0-9)"
            },
            includeSymbols: {
                label: 'Qagh yIlan',
                description: 'Qagh DeghHomHom yIlan (!@#$%^&*)'
            },
            includeSpecialChars: {
                label: 'Qagh DeghHomHom yIlan',
                description: 'Qagh DeghHomHom yIlan'
            },
            excludeSimilarChars: {
                label: "Qagh Qagh yIlanbe'",
                description: "Qagh Qagh yIlanbe' (l, 1, I)"
            },
            requireUniqueChars: {
                label: 'Qagh Qagh yIlan',
                description: "mu'ghomDaq Qagh Qagh yIlanbe'"
            }
        },

        // Emoji settings
        emojiSettings: {
            title: "emoji QulwI'",
            description: "emoji mI', QulwI' 'ej QulwI'",
            emojiCount: {
                label: "emoji mI'",
                description: "emoji mI' mu'ghomDaq",
                min: 'Qagh (3)',
                max: 'Qan (10)'
            },
            emojiPattern: {
                label: "emoji QulwI'",
                description: "emoji QulwI' yI'ang",
                options: {
                    random: "SuvwI'",
                    sequential: "QulwI'",
                    alternating: "QulwI'"
                }
            },
            emojiTheme: {
                label: "emoji QulwI'",
                description: "emoji QulwI' yI'ang",
                options: {
                    mixed: 'Qagh',
                    cute: 'Quch',
                    professional: "QulwI'",
                    fantasy: "QulwI'"
                }
            }
        },

        // Generation settings
        generationSettings: {
            title: "chenmoH QulwI'",
            description: "chenmoH QulwI' 'ej QIn QulwI'",
            autoGenerate: {
                label: 'chenmoH',
                description: "mu'ghommey chenmoH"
            },
            copyToClipboard: {
                label: 'QInlIjDaq yIlan',
                description: "mu'ghommey chenbogh QInlIjDaq yIlan"
            },
            showStrength: {
                label: 'Qan yIlan',
                description: "mu'ghom Qan yIlan"
            },
            strengthThreshold: {
                label: "Qan QulwI'",
                description: "mu'ghom Qan poQlu'",
                options: {
                    low: 'Qagh',
                    medium: "QulwI'",
                    high: 'Qan'
                }
            },
            autoRefresh: {
                label: "QulwI'",
                description: "mu'ghommey Qagh chenmoH"
            }
        },

        // Privacy settings
        privacySettings: {
            title: "Qan QulwI'",
            description: "De' QulwI' 'ej Qang QulwI'",
            saveHistory: {
                label: 'lut yIlan',
                description: "mu'ghommey chenbogh lut yIlan"
            },
            analytics: {
                label: "De'",
                description: "De' QulwI'"
            },
            shareUsage: {
                label: 'Qang',
                description: "De' QulwI' Qang"
            },
            exportHistory: {
                label: 'lut yIlan',
                description: "mu'ghommey chenbogh lut yIlan"
            },
            backupSettings: {
                label: "QulwI' yIlan",
                description: "QulwI' yIlan"
            }
        },

        // Pro features
        proFeatures: {
            title: "PRO QulwI'",
            description: "QulwI' QulwI' 'ej QulwI' QulwI'",
            securityAudit: {
                label: "Qan QulwI'",
                description: "Qan QulwI'",
                buttonText: "Qan QulwI' yI'ang"
            },
            breachCheck: {
                label: "Qagh QulwI'",
                description: "mu'ghommey Qagh QulwI'"
            },
            strengthAnalytics: {
                label: "Qan De'",
                description: "mu'ghom Qan De'"
            }
        }
    },

    // Accounting and security
    accounting: {
        // Login and authentication
        login: {
            title: "QIn yI'ang",
            emailPlaceholder: "QI'yaH yI'ang",
            magicLinkSent: "maH 'IDnar Qanglu'!",
            magicLinkError: "maH 'IDnar QanglaHbe'",
            verificationSuccess: "QI'yaH QulmoHlu'!",
            verificationError: "QI'yaH QulmoHlaHbe'",
            rateLimitExceeded: "QIn QanglaHbe'. yIvoqQo'.",
            sessionExpired: "QIn Qagh. yI'ang."
        },

        // Account management
        account: {
            title: "Huch Qan QulwI'",
            profile: "QulwI'",
            settings: "QulwI'",
            logout: "QIn yIchu'",
            logoutSuccess: "QIn chu'lu'!",
            accountCreated: "Huch Qan chenmoHlu'!",
            accountUpdated: "Huch Qan QulmoHlu'!",
            accountError: 'Huch Qan Qagh'
        },

        // Security events
        security: {
            loginAttempt: "QIn yI'ang",
            loginSuccess: "QIn yI'anglu'",
            loginFailed: "QIn yI'anglaHbe'",
            logout: "QIn yIchu'",
            sessionExpired: 'QIn Qagh',
            suspiciousActivity: "Qagh QulwI'",
            verificationSuccess: "QulmoHlu'",
            verificationFailed: "QulmoHlaHbe'",
            accountCreated: "Huch Qan chenmoHlu'",
            accountUpdated: "Huch Qan QulmoHlu'",
            securityAudit: "Qan QulwI' QulmoHlu'"
        },

        // Validation
        validation: {
            required: "De' QulwI' poQlu'",
            emailInvalid: "QI'yaH vItlhutlh yI'ang",
            urlInvalid: "URL vItlhutlh yI'ang",
            phoneInvalid: "QIn QulwI' vItlhutlh yI'ang",
            passwordWeak: "mu'ghom cha' DeghHomHom poQlu' mI' 'ej DeghHomHom",
            minLength: "DeghHomHom poQlu' {min}",
            maxLength: "DeghHomHom Qaw'laHbe' {max}",
            minValue: "mI' poQlu' {min}",
            maxValue: "mI' Qaw'laHbe' {max}",
            validInput: "QulwI' QulwI'"
        },

        // Context menu
        contextMenu: {
            exportSettings: "QulwI' yIlan",
            importSettings: "QulwI' yIlan",
            resetToDefault: "QulwI' yIlan",
            proMessage: "💎 PRO QInwI' QulwI' yIlan 'ej yIlan"
        }
    },

    // Modals and notifications
    modals: {
        success: "Qapla'",
        error: 'Qagh',
        warning: 'Qagh',
        info: "De'",
        confirm: "yI'ach",
        cancel: "yIchu'",
        close: 'yISoQmoH',
        loading: "Qanglu'...",
        saving: "lanlu'...",
        exporting: "lanlu'...",
        importing: "lanlu'...",
        resetting: "lanlu'...",
        closeModal: "meQwI' yISoQmoH",
        modalClosesIn: "meQwI' {seconds} tlha' yISoQmoH",
        modalClosesInSingular: "meQwI' {seconds} tlha' yISoQmoH",
        modalPaused: 'Countdown mev'
    },

    // AccountManager translations
    accountManager: {
        // Page titles and descriptions
        pageTitle: "Huch Qan QulwI'",
        pageDescription: "Huch Qan QulwI' 'ej QulwI' QulwI'",
        welcomeBack: "yI'elqa', {name}! 👋",
        welcomeBackNoName: "👋 yI'elqa'!",
        welcomeDescription:
            "emoji mu'ghommey chenmoHmeH DujlIj SuvwI' SoH? HuchlIj Qanlu'pu', bIghoSlaH.",
        returnUserTitle: "👋 yI'elqa'!",
        returnUserDescription: "QI'yaHlIj wIlanpu'. QIn yI'ang.",
        verificationTitle: "📧 QI'yaHlIj yIlan 'ej yI'ach",
        verificationDescription:
            "QI'yaHlIj {email} yIlan 'ej maH 'IDnar yI'ang",
        verifyingTitle: "🔗 maH 'IDnar QulmoHlu'...",
        verifyingDescription: "HuchlIj QulmoHmeH yIvoqQo'.",
        verificationErrorTitle: "❌ QulmoHlaHbe'",
        verificationErrorDescription: 'Qagh Qap.',

        // Buttons and actions
        buttons: {
            createMagicLink: "tlhIngan HolDaq De' yIlI'",
            loginToAccount: "Huch Qan yI'ang",
            checkAccountExists: "Huch Qan Qanglu'...",
            sendingMagicLink: "De' lI'lu'...",
            accountExists: "Huch Qan lanpu' - QIn yI'anglu'...",
            accountNotFound: "Huch Qan lanbe' - chenmoHlu'...",
            sessionExpired: "QIn Qagh - yI'ang",
            loginAgain: "🔐 yI'ang",
            createNewAccount: "Huch Qan chu' chenmoH",
            resendMagicLink: "🔄 maH 'IDnar yIngeH",
            backToAccountOptions: "← Huch Qan QulwI' wIchegh",
            addProfile: 'yIlan',
            hideProfile: "yIlanbe'",
            profileData: "QulwI' De'",
            showFullForm: "QIn QulwI' Qan yIlan",
            compactView: "QIn QulwI' Qagh",
            addName: "ponglIj yIlan"
        },

        // Form labels
        emailLabel: "QI'yaH",
        nameLabel: 'ponglIj',

        // Actions
        actions: {
            saveSettings: "💾 QulwI' yIlan",
            backToHome: '← juH wIchegh',
            skipAccount: "❌ {type} yIlanbe'",
            createAccount: '🚀 {type} Huch Qan chenmoH',
            settingsSaved: "QulwI' lanlu'!"
        },

        // Statistics
        statistics: {
            storiesGenerated: "lut chenmoHlu'",
            remainingGenerations: 'chenmoHlaH',
            noDataTitle: "De' Qagh",
            noDataMessage: "emoji DachenmoH, De' QulwI' DaHevmeH.",
            refreshButton: "yIchu'",
            loading: "De' yIlan..."
        },

        // Post-login background sync
        postLoginSync: {
            loading: "De' yIlan...",
            error: "Some account details could not be loaded.",
            retry: "Retry"
        },

        // Daily generations
        dailyGenerations: 'jaj HochDaq chenmoH',

        // Remaining generations display
        remainingDisplay: '{remaining} / {limit}',

        // Benefits
        benefits: {
            free: {
                dailyGenerations: 'jaj HochDaq 10 chenmoH',
                dailyGenerationsDesc:
                    "QIn Qaw'laHbe'bogh De' - Qan QulwI' HevmeH",
                decentralizedData: "QIn QulwI' QulwI'",
                decentralizedDataDesc:
                    "Apertus, ChatGPT, Gemini, Claude, Mistral & QulwI' - QIn QulwI' QulwI'",
                webApp: "De' QulwI' poQlu'",
                webAppDesc: "QulwI' QulwI' - QIn QulwI' poQlu'"
            },
            pro: {
                unlimitedGenerations: "chenmoHlaHbe'",
                unlimitedGenerationsDesc: "chenmoHlaHbe' - QIn Qaw'laHbe'",
                browserExtension: "Browser QulwI' (Q3 2026)",
                browserExtensionDesc: "QIn QulwI' QulwI' - QIn QulwI' QulwI' QulwI'",
                apiIntegration: "API QulwI' (Q3 2026)",
                apiIntegrationDesc: "Qan QIn QulwI' - QIn QulwI' QulwI'vaD"
            }
        },

        // Verification section
        verification: {
            titleNew: "Huch Qan ngeH",
            titleReturn: "QIn ngeH",
            sentTo: "QIn ngeH",
            codeLabel: "7-QIn",
            codePlaceholder: '1234567',
            submitCode: "✅ QIn yI'ach",
            verifying: "yIlaDtaH...",
            codeError: "7-QIn yI'ang.",
            codeInvalid: "QIn Qagh pagh Qaw'lu'. chu' yIngeH.",
            codeExpiry: "• QIn 15 rep Qaw'laH",
            noLink: "• QIn yI'ang - maH 'IDnar yIlo'Qo'",
        
            codeExpired: 'This code has expired. Please request a new one.',
            serviceUnavailable: 'Verification service unavailable. Please try again later.'
        },

        // Login error messages (mapped from server errorCode)
        login: {
            rateLimitExceeded: 'Too many attempts. Please wait 10 minutes.',
            invalidEmail: 'Please enter a valid email address.',
            emailServiceError:
                'Email service is currently unavailable. Please try again later.'
        },

        // Privacy link in account footer
        privacyLink: 'Privacy Policy & Data Rights',

        // Help section
        help: {
            title: "💡 QIn yIghaj'a'?",
            spamFolder: "• QIn QulwI' yIlan",
            magicLinkExpiry: "• maH 'IDnar 15 rep Qaw'laH",
            requestNewLink: "• maH 'IDnar chu' yIngeH",
            noPassword: "• mu'ghom poQbe' - maH 'IDnar yI'ang",
        
            codeExpiry: '• The code is valid for 15 minutes',
            noLink: '• No link click needed — just enter the code',
        },

        // Footer
        footer: {
            magicLink: 'Easy Login',
            instantSetup: "QulwI' QulwI'",
            noSpam: "QIn QulwI' Qaw'laHbe'",
            text: "maH 'IDnar QI'yaH Qanglu' 'ej 15 rep Qaw'laH.",
            privacy: "De'lIj Qanlu'.",
            legal: "Rechtlich",
            versionHistory: "mIwmey ngaSbogh"
        },

        // Limits and messages
        canStillGenerate: 'emoji DachenmoHlaHtaH!',
        limitReached: "jaj HochDaq Qav. PRO Dalo'chugh, chenmoHlaHbe'.",

        // Account age
        accountAge: {
            today: '✨ FREE: DaHjaj!',
            yesterday: "🚀 FREE: wa'Hu'!",
            days: '🔥 FREE: jaj {days}!',
            weeks: '⚡ FREE: jaj {weeks}!',
            months: '💪 FREE: jar {months}!',
            years: '🏆 FREE: DIS {years}!',
            accountSince: 'Huch Qan {days} {unit}',
            since: '{days} {unit}',
            day: 'jaj',
            daysLabel: 'jaj',
            accountCreated: "Huch Qan chenmoHlu'",
            createdTodayFree: "✨ FREE Huch Qan chu' QapmeH!",
            createdTodayPro: "💎 PRO club - DaHjaj!",
            createdRecentlyFree: "✨ FREE Huch Qan - chu'!",
            createdRecentlyPro: "💎 PRO Huch Qan - chu'!"
        },

        // Validation
        validation: {
            emailInvalid: "QI'yaH vItlhutlh yI'ang",
            nameInvalid: "ponglIj yI'ang (cha' DeghHomHom poQlu')"
        },

        // Messages
        messages: {
            newAccountCreatedNoName: "Huch Qan chenmoHlu'! 🎉",
            settingsReset: "QulwI' lanlu'",
            exportFailed: "QulwI' lanlaHbe'",
            settingsExported: "QulwI' lanlu'!",
            settingsImported: "QulwI' ngeHlu'!",
            importFailed: "QulwI' ngeHlaHbe'",
            freeAccountActivated: "Hutlh Huch Qan QulmoHlu'!",
            chartLoadFailed: "De' QulwI' lanlaHbe'",
            accountFoundSendingCode: "Huch Qan lanpu'! QIn ngeH.",
            accountFoundSendingLink: "Huch Qan lanpu'! QIn ngeH.",
            creatingNewAccount: "Huch Qan chu' chenmoH - QI'yaH lIj yIlan.",
            magicLinkSendFailed: "QIn ngeHlaHbe'. yIngaH.",
            otpVerified: "QIn 'ach - bI'ang!",
            magicLinkVerified: "QIn Qaplu'!",
            magicLinkVerificationFailed: "QIn 'achlaHbe'",
            chartDataRefreshed: "De' QulwI' chu'moHlu'!",
            refreshFailed: "De' chu'moHlaHbe'",
            noNewData: "De' chu' Qagh",
        
            logoutSuccess: 'Successfully logged out',
            magicLinkSent: 'Code sent! Enter the 7-digit code from your email.',
            accountFound: 'Account found',
            newAccountCreated: 'Account created! Welcome, {name}! 🎉',
        },

        // Demo Chart
        demoChart: {
            title: "De' Qagh",
            description: "emoji DachenmoH, De' QulwI' DaHevmeH.",
            cta: 'Keymoji yIHev'
        },

        // Apertus Info
        apertusInfo:
            "Keymoji'Daq Qap: Apertus – SuIS LLM. wa'DIch UservaD QulmoHlu'. HuggingFaceDaq ghoS, n8n workflow vItlheghmoH.",
        apiKeyLabel: "API QIn",
        apiKeyLabelApertus: "Hugging Face Token",
        apiKeyLabelCustom: "API QIn chu'",
        optional: "poQbe'",
        verified: "Qaplu'",
        testBtn: "yIlaD",
        apertusBuiltIn: "Token roplu' - QIn poQbe'.",
        apertusOwnToken: "poQbe': Hugging Face token lIj (hf_…) yI'ang.",
        apertusGetToken: "HF token Hevchu'",
        openaiHint: "OpenAI API QIn (sk-…) poQlu'.",
        geminiHint: "Hutlh QulwI' Qap. Google AI Studio QIn yIHev.",
        claudeHint: "Anthropic API QIn (sk-ant-…) poQlu'.",
        mistralHint: "Europe AI. console.mistral.ai QIn yIHev.",
        customHint: "OpenAI endpoint. URL 'ej API QIn yI'ang.",
        getApiKey: "API QIn yIHev",
        savedKeys: "pollu'",

        // Upgrade section
        upgrade: {
            upgradeToPro: "PRO Dalo'",
            upgradeToProForFeatures: "PRO QulwI' HevmeH PRO Dalo'",
            unlimitedGenerations: "chenmoHlaHbe' 'ej Qan QulwI'"
        },

        // Context menu
        contextMenu: {
            exportSettings: "QulwI' yIlan",
            importSettings: "QulwI' yIlan",
            resetToDefault: "QulwI' yIlan",
            logout: "QIn yIchu'",
            settingsMenu: "QulwI' qun"
        },

        // Features
        features: {
            proFeature: "PRO QulwI'"
        },

        // Pro Feature Modal
        proFeatureModal: {
            title: "PRO QulwI'",
            proBenefits: "PRO QulwI':",
            unlimitedGenerations: "emoji chenmoHlaHbe'",
            advancedSecurity: "Qan QulwI'",
            prioritySupport: "QIn QulwI'",
            earlyAccess: "QulwI' QulwI'",
            maybeLater: 'Qagh',
            upgradeToPro: "PRO Dalo'",
            // Pro Upgrade specific
            proUpgrade: "PRO Dalo'",
            unlockAdvancedFeatures: "QulwI' QulwI' 'ej QulwI' QulwI'",
            upgradeProNow: "💎 PRO Dalo'"
        },

        // Account tiers
        tiers: {
            free: 'HUTLH',
            pro: 'PRO',
            freeAccount: 'Hutlh Huch Qan',
            proAccount: 'PRO Huch Qan'
        },

        // Badges
        freeBadge: '✨ HUTLH',
        proBadge: '💎 PRO',

        // Descriptions
        freeDescription: '✨ Hutlh Qan',
        proDescription: "💎 Qan QulwI'"
    },

    // General UI texts

    consent: {
        title: 'pegh De cher',
        description: 'We use minimal data to improve your experience.',
        analytics: 'Anonymous usage analytics',
        analyticsHint: 'Helps improve the app — no personal data',
        saveHistory: 'Save local usage history',
        saveHistoryHint: 'Stored only in your browser',
        accept: 'choq',
        acceptAll: 'Accept all',
        decline: 'ghobe',
        moreInfo: 'Privacy Policy',
        legalInfo: 'Legal Notice',
        privacy: 'Privacy & Legal',
        necessaryTitle: 'wa necessary',
        necessaryHint: 'Required — always active',
        necessaryStorage: 'Settings & theme (localStorage)',
        necessarySession: 'Login session (browser memory only)',
        necessaryOtp: 'OTP code (email, once)',
        historyDetail: 'Usage chart data (per day)',
        historyScope: 'Never sent to server',
        analyticsDetail: 'Anonymised page counts (IP x.x.x.0)',
        analyticsProcessor: 'n8n on DigitalOcean (EU)'
    },

    ui: {
        save: 'yIlan',
        cancel: "yIchu'",
        reset: 'yIlan',
        export: 'yIlan',
        import: 'yIlan',
        delete: "yIQIjHa'",
        edit: 'yIlan',
        add: 'yIlan',
        remove: "yIQIjHa'",
        search: 'yIlan',
        filter: 'yIlan',
        sort: 'yIlan',
        refresh: 'yIlan',
        back: 'wIchegh',
        next: 'yIlan',
        previous: 'wIchegh',
        submit: 'yIlan',
        loading: "Qanglu'...",
        error: 'Qagh',
        success: "Qapla'",
        warning: 'Qagh',
        info: "De'"
    }
};
