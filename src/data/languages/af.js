// src/data/languages/af.js
// Afrikaans language content

import { formatVersion } from '../../utils/version';

export default {
    _meta: {
        language: 'af',
        name: 'Afrikaans',
        nativeName: 'Afrikaans',
        direction: 'ltr',
        created: new Date().toISOString()
    },
    header: {
        pageTitle: 'Keymoji',
        pageVersion: formatVersion(),
        openMainMenu: 'Open hoofmenu',
        closeMainMenu: 'Sluit hoofmenu'
    },
    index: {
        pageTitle: 'Emoji Wagwoord Generator',
        pageDescription:
            '🔑 Gedenkwaardige wagwoorde, geen moeite. 🎯 Sterk emoji-reekse. 🌍 15+ tale. 🔒 GDPR-voldoend.',
        pageKeywords:
            'Keymoji, emoji wagwoord, wagwoord generator, sekuriteit, aanlyn sekuriteit',
        pageInstruction: [
            'Kies jou AI en skep jou Keymoji storie',
            '"Lukraak" spreek vanself 😜.',
            'Na generering word dit na jou knipbord gekopieer! 📋'
        ],
        levelHint: 'Vlak bepaal hoeveel emojis in jou wagwoord is — meer emojis beteken meer sekuriteit.',
        setupStoryMode: 'Gebruik jou eie AI',
        setupStoryModeShort: 'Gebruik jou eie AI',
        setupStoryModeSwiss: 'Gebruik Switserse AI',
        setupStoryModeSwissShort: 'Switserse AI',
        setupStoryModeOr: 'of',
        setupStoryModeBannerCta: '— Skep jou Keymoji Storie',
        setupStoryModeBannerText: '😊 Jou storie: glimlag is jou sleutel',
        setupStoryModeChip: 'Aktiveer Story Mode',
        extensionBannerText: '🔥 Gebruik Keymoji direk in jou blaaier',
        extensionBannerChip: 'Sien uitbreiding',
        setupStoryModeDescription:
            'Koppel met jou AI vir gepersonaliseerde emoji-wagwoorde.',
        setupStoryModeSwissDescription:
            'Switserse AI vir privaatheid-gefokusde gebruikers. Data bly in Switserland, GDPR-voldoende, ondernemingsveiligheid. Perfek vir individue en besighede wat datasoewereiniteit waardeer.',
        setupStoryModeSwissTooltip:
            'Switserse AI (Apertus) - Privaatheid-eerste AI, gehuisves in Switserland. Jou data bly in Switserland, beskerm deur Switserse databeskermingswette. GDPR-voldoende, ondernemingsgraad veiligheid. Ideaal vir privaatheid-bewuste gebruikers en besighede wat datasoewereiniteit vereis.',
        storyModeReady: 'AI-gegenereerde emoji-wagwoorde gereed 🤖',
        backToMainText: 'Klik hieronder 👇 om terug te gaan',
        backToMainButtonText: 'Terug tuisblad',
        contactText: "Het jy 'n vraag of 'n cool voorstel?",
        contactButtonText: "Stuur my 'n boodskap! 💌"
    },
    emojiDisplay: {
        clickToCopy:
            'Klik of druk Enter om die gegenereerde emoji wagwoord na knipbord te kopieer',
        successMessage: 'Sukses, na knipbord gekopieer 💾',
        errorMessage: 'Oeps, iets het verkeerd geloop 🤖',
        dailyLimitReachedMessage:
            'Jammer, daaglikse limiet van versoeke bereik 😔',
        successStoryMessage: 'Sukses, emoji storie gegenereer 🤖',
        errorStoryMessage: 'Fout, geen antwoord van bediener 🌀',
        emojiDisplayTitle: 'Emoji Wagwoord Generator',
        dataPrivacyProcessingInfo:
            '🚀 Emoji magie via webhooks en AI! ✨ Data is soos strand sand - dit bly nie.',
        clearButton: 'Maak skoon',
        storyButton: '✨ Storie',
        storyButtonClicked: '✨ Stuur storie',
        randomButton: '🎲 Lukraak',
        placeholderText:
            "Vertel my 'n storie en ek sal emoji wagwoorde genereer gebaseer daarop...",
        clipboardError: 'Fout by kopiëring na knipbord'
    },
    donateButton: {
        text: "Koop my 'n koffie",
        openText: 'Sluit hierdie spyskaart',
        textMobile: '☕'
    },
    contactForm: {
        pageTitle: 'Hallo, ek is Christopher',
        pageDescription:
            "Frontend ontwikkelaar en ek hou daarvan om gebruikersvriendelike webwerwe te ontwerp en te kodeer met TypeScript, JavaScript, PHP en HTML. Moenie huiwer nie en stuur my 'n boodskap as jy wil.",
        nameLabel: '🧑🏻 Jou naam',
        emailLabel: 'Jou e-pos',
        messageLabel: '✍🏻 Jou boodskap',
        regenerateCaptchaButton: '🔄',
        sendButton: '🚀 Stuur',
        sendingButton: '📨 Stuur...',
        successMessage: 'Sukses, boodskap gestuur - Antwoord: < 24 uur 🚀',
        errorMessage: "'n Onverwagte fout het voorgekom 😟",
        requestErrorMessage:
            'Fout by die stuur van boodskap, probeer asseblief weer 🙁',
        smirkingFaceImageAlt: 'keymoji emoji grynslag gesig 1f60f',
        introductionTitle: "Het jy 'n vraag of 'n cool voorstel?",
        introductionText: "Stuur my 'n boodskap!",
        privacyNotice:
            'Wees verseker, jou data is in goeie hande by ons 🤲. Jou besonderhede sal nie aan derdes oorgedra word nie 🔒.',
        newsletterLabel: 'Ja, ek wil op die nuusbrief inteken',
        newsletterOptIn: 'Teken in op nuusbrief',
        newsletterText:
            'Bly op datum en teken met vertroue in op die nuusbrief. {privacyPolicy}',
        privacyPolicyLink: 'Bekyk privaatheidsbeleid',
        privacyPolicyUrl: '/privacy',
        backToMainButton: 'Terug tuisblad',
        footerText: 'Ontwikkel met liefde',
        validationErrorMessage:
            'Los asseblief die vorm foute op voor die stuur 🔍',
        sendingMessage: 'Stuur jou boodskap... 📨',
        emailText: {
            greeting: 'Welkom',
            confirmationText:
                "Bevestig asseblief jou versoek sodat Christopher weet dat jy nie 'n slim bot is nie. Jy het 'n boodskap gestuur met die volgende data:",
            doubleCheck:
                'Ons het jou boodskap ontvang met die volgende besonderhede:',
            button: 'Bevestig jou e-pos',
            subject: 'Jou boodskap aan Keymoji is ontvang',
            privacy: 'Jou data word veilig verwerk.'
        },
        validation: {
            nameRequired: 'Naam benodig',
            nameLength: 'Minimum 2 karakters',
            emailRequired: 'E-pos benodig',
            emailInvalid: 'Ongeldige e-pos',
            messageRequired: 'Boodskap benodig',
            messageLength: 'Minimum {min} karakters'
        },
        autoFilledLabel: 'Outomaties gevul vanuit jou rekening'
    },
    serviceWorker: {
        updateAvailable: "'n Nuwe weergawe is beskikbaar!",
        manualRefreshNeeded:
            'Nuwe weergawe geaktiveer. Herlaai nou vir die nuutste funksies.',
        updateSuccess: 'App suksesvol opgedateer! 🎉',
        reloadButton: 'Herlaai',
        dismissButton: 'Maak toe'
    },
    notFound: {
        pageTitle: '404 - Bladsy nie gevind nie',
        pageDescription: 'Die bladsy wat jy soek bestaan nie of is verskuif.',
        oopsTitle: 'Oeps! Bladsy nie gevind nie',
        oopsDescription: 'Die bladsy wat jy soek is moontlik verskuif, verwyder of het nooit bestaan nie.',
        quickNavTitle: 'Vinnige Navigasie',
        recentEmojisTitle: 'Onlangse Keymoji\'s',
        backToHome: 'Terug tuisblad',
        prevEmoji: 'Vorige emoji',
        nextEmoji: 'Volgende emoji',
        message: 'Oeps! Bladsy nie gevind nie 🚫',
        suggestion: 'Die bladsy wat jy soek is moontlik verskuif, verwyder of het nooit bestaan nie.',
        backButton: 'Terug tuisblad',
        contactButton: 'Kontak ons',
        navigationTitle: 'Beskikbare Bladsye',
        recentEmojis: 'Onlangse Emojis'
    },
    blog: {
        readMore: 'Lees meer',
        backToBlog: 'Terug na blog',
        publishedOn: 'Gepubliseer op',
        author: 'Outeur',
        tags: 'Merkers',
        readTime: 'min leestyd',
        likes: 'hou van',
        share: 'Deel'
    },
    account: {
        create: 'Skep rekening',
        manage: 'Bestuur rekening',
        login: 'Teken in',
        logout: 'Teken uit',
        profile: 'Profiel',
        settings: 'Instellings',
        guest: 'Gas',
        free: 'GRATIS',
        pro: 'PRO'
    },
    accessibility: {
        skipToMain: 'Spring na hoofinhoud',
        closeModal: 'Sluit modal',
        openMenu: 'Open spyskaart',
        closeMenu: 'Sluit spyskaart',
        loading: 'Laai...',
        error: 'Fout voorgekom',
        success: 'Sukses',
        warning: 'Waarskuwing',
        info: 'Inligting',
        copyToClipboard: 'Kopieer na knipbord',
        copiedToClipboard: 'Na knipbord gekopieer',
        generatePassword: 'Genereer wagwoord',
        clearForm: 'Maak vorm skoon',
        sendMessage: 'Stuur boodskap',
        toggleDarkMode: 'Wissel donker modus',
        toggleLanguage: 'Wissel taal'
    },
    validation: {
        required: 'Hierdie veld is benodig',
        email: "Voer asseblief 'n geldige e-pos adres in",
        minLength: 'Moet ten minste {min} karakters bevat',
        maxLength: 'Mag nie meer as {max} karakters hê nie',
        invalidFormat: 'Ongeldige formaat',
        serverError: 'Bediener fout, probeer asseblief weer',
        networkError: 'Netwerk fout, kontroleer jou verbinding'
    },

    // UserSettings vertalings
    userSettings: {
        // Basiese instellings
        basicSettings: {
            title: 'Basiese instellings',
            description: 'Taal, tema en kennisgewings',
            language: {
                label: 'Taal',
                description: 'Kies jou voorkeur taal',
                options: {
                    en: '🇺🇸 Engels',
                    de: '🇩🇪 Duits',
                    fr: '🇫🇷 Frans',
                    es: '🇪🇸 Spaans',
                    af: '🇿🇦 Afrikaans'
                }
            },
            theme: {
                label: 'Tema',
                description: 'Kies jou visuele tema',
                options: {
                    auto: '🔄 Outomaties',
                    light: '☀️ Lig',
                    dark: '🌙 Donker'
                }
            },
            notifications: {
                label: 'Kennisgewings',
                description: 'Ontvang belangrike opdaterings'
            }
        },

        // Sekuriteit instellings
        securitySettings: {
            title: 'Sekuriteit instellings',
            description: 'Wagwoord sterkte en karakter tipes',
            passwordLength: {
                label: 'Wagwoord lengte',
                description: 'Kies wagwoord sterkte',
                min: 'Swak (6)',
                max: 'Sterk (20)'
            },
            includeNumbers: {
                label: 'Sluit nommers in',
                description: 'Voeg numeriese karakters by (0-9)'
            },
            includeSymbols: {
                label: 'Sluit simbole in',
                description: 'Voeg spesiale karakters by (!@#$%^&*)'
            },
            includeSpecialChars: {
                label: 'Sluit spesiale karakters in',
                description: 'Voeg uitgebreide spesiale karakters by'
            },
            excludeSimilarChars: {
                label: 'Sluit soortgelyke karakters uit',
                description: 'Vermy verwarrende karakters (l, 1, I)'
            },
            requireUniqueChars: {
                label: 'Unieke karakters benodig',
                description: 'Geen herhaalde karakters in wagwoord nie'
            }
        },

        // Emoji instellings
        emojiSettings: {
            title: 'Emoji instellings',
            description: 'Emoji aantal, kategorieë en patrone',
            emojiCount: {
                label: 'Emoji aantal',
                description: "Aantal emoji's in wagwoord",
                min: 'Min (3)',
                max: 'Maks (10)'
            },
            emojiPattern: {
                label: 'Emoji patroon',
                description: 'Kies emoji rangskikking',
                options: {
                    random: 'Lukraak',
                    sequential: 'Opeenvolgend',
                    alternating: 'Afwisselend'
                }
            },
            emojiTheme: {
                label: 'Emoji tema',
                description: 'Kies emoji styl',
                options: {
                    mixed: 'Gemeng',
                    cute: 'Oulik',
                    professional: 'Professioneel',
                    fantasy: 'Fantasie'
                }
            }
        },

        // Generering instellings
        generationSettings: {
            title: 'Generering instellings',
            description: 'Outomatiese generering en knipbord opsies',
            autoGenerate: {
                label: 'Outomatiese generering',
                description: 'Genereer wagwoorde outomaties'
            },
            copyToClipboard: {
                label: 'Kopieer na knipbord',
                description: 'Kopieer gegenereerde wagwoorde outomaties'
            },
            showStrength: {
                label: 'Wys sterkte',
                description: 'Wys wagwoord sterkte meter'
            },
            strengthThreshold: {
                label: 'Sterkte drempel',
                description: 'Minimum benodigde wagwoord sterkte',
                options: {
                    low: 'Laag',
                    medium: 'Medium',
                    high: 'Hoog'
                }
            },
            autoRefresh: {
                label: 'Outomatiese verfris',
                description: 'Genereer swak wagwoorde outomaties weer'
            }
        },

        // Privaatheid instellings
        privacySettings: {
            title: 'Privaatheid instellings',
            description: 'Data versameling en deel voorkeure',
            saveHistory: {
                label: 'Stoor geskiedenis',
                description: 'Stoor gegenereerde wagwoorde plaaslik'
            },
            analytics: {
                label: 'Analitika',
                description: 'Anonieme gebruik statistieke'
            },
            shareUsage: {
                label: 'Deel gebruik',
                description: 'Deel gebruik data vir verbeterings'
            },
            exportHistory: {
                label: 'Eksporteer geskiedenis',
                description: 'Eksporteer wagwoord geskiedenis na lêer'
            },
            backupSettings: {
                label: 'Backup instellings',
                description: 'Backup instellings outomaties'
            }
        },

        // Pro funksies
        proFeatures: {
            title: 'Pro funksies',
            description: 'Gevorderde instellings en premium funksies',
            securityAudit: {
                label: 'Sekuriteit oudit',
                description: 'Omvattende sekuriteit analise',
                buttonText: 'Voer oudit uit'
            },
            breachCheck: {
                label: 'Oortreding kontrole',
                description: 'Kontroleer wagwoorde teen bekende oortredings'
            },
            strengthAnalytics: {
                label: 'Sterkte analitika',
                description: 'Gevorderde wagwoord sterkte analise'
            }
        }
    },

    // Rekeningkunde en sekuriteit
    accounting: {
        // Intekening en verifikasie
        login: {
            title: 'Teken in',
            emailPlaceholder: 'Voer jou e-pos adres in',
            magicLinkSent: 'Magic skakel gestuur!',
            magicLinkError: 'Fout by die stuur van magic skakel',
            verificationSuccess: 'E-pos suksesvol geverifieer!',
            verificationError: 'E-pos verifikasie het misluk',
            rateLimitExceeded: 'Te veel inteken pogings. Wag asseblief.',
            sessionExpired: 'Sessie verval. Teken asseblief weer in.'
        },

        // Rekening bestuur
        account: {
            title: 'Rekening bestuur',
            profile: 'Profiel',
            settings: 'Instellings',
            logout: 'Teken uit',
            logoutSuccess: 'Suksesvol uitgeken',
            accountCreated: 'Rekening suksesvol geskep',
            accountUpdated: 'Rekening suksesvol opgedateer',
            accountError: 'Fout by rekening bestuur'
        },

        // Sekuriteit gebeure
        security: {
            loginAttempt: 'Inteken poging',
            loginSuccess: 'Suksesvolle intekening',
            loginFailed: 'Intekening het misluk',
            logout: 'Uitkening',
            sessionExpired: 'Sessie verval',
            suspiciousActivity: 'Verdagte aktiwiteit',
            verificationSuccess: 'Verifikasie suksesvol',
            verificationFailed: 'Verifikasie het misluk',
            accountCreated: 'Rekening geskep',
            accountUpdated: 'Rekening opgedateer',
            securityAudit: 'Sekuriteit oudit uitgevoer'
        },

        // Validasie
        validation: {
            required: 'Hierdie veld is benodig',
            emailInvalid: "Voer asseblief 'n geldige e-pos adres in",
            urlInvalid: "Voer asseblief 'n geldige URL in",
            phoneInvalid: "Voer asseblief 'n geldige telefoon nommer in",
            passwordWeak:
                'Wagwoord moet ten minste 8 karakters bevat met hoofletters, kleinletters en nommers',
            minLength: 'Minimum lengte is {min} karakters',
            maxLength: 'Maksimum lengte is {max} karakters',
            minValue: 'Minimum waarde is {min}',
            maxValue: 'Maksimum waarde is {max}',
            validInput: 'Geldige inset'
        },

        // Konteks spyskaart
        contextMenu: {
            exportSettings: 'Eksporteer instellings',
            importSettings: 'Importeer instellings',
            resetToDefault: 'Herstel na verstek',
            proMessage:
                '💎 Pro gebruikers kan hul instellings eksporteer en importeer'
        }
    },

    // Modals en kennisgewings
    modals: {
        success: 'Sukses',
        error: 'Fout',
        warning: 'Waarskuwing',
        info: 'Inligting',
        confirm: 'Bevestig',
        cancel: 'Kanselleer',
        close: 'Sluit',
        loading: 'Laai...',
        saving: 'Stoor...',
        exporting: 'Eksporteer...',
        importing: 'Importeer...',
        resetting: 'Herstel...',
        closeModal: 'Sluit modal',
        modalClosesIn: 'Modal sluit in {seconds} sekondes',
        modalClosesInSingular: 'Modal sluit in {seconds} sekonde',
        modalPaused: 'Aftelling gepouseer'
    },

    versions: {
        pageTitle: 'Weergawe Geskiedenis',
        pageDescription:
            'Kyk na die ontwikkelingsgeskiedenis en verandering log van Keymoji, die emoji wagwoord generator.',
        currentLabel: 'Huidig',
        backToTop: 'Terug na bo'
    },

    // AccountManager vertalings
    accountManager: {
        // Bladsy titels en beskrywings
        pageTitle: 'Rekening Bestuurder',
        pageDescription:
            'Bestuur jou sekuriteit instellings en rekening voorkeure',
        welcomeBack: 'Welkom terug, {name}! 👋',
        welcomeBackNoName: "👋 Welkom terug!",
        welcomeDescription:
            'Gereed om wonderlike emoji wagwoorde te skep? Jou rekening is veilig en gereed!',
        returnUserTitle: '👋 Welkom terug!',
        returnUserDescription:
            'Ons het jou e-pos adres herken. Teken vinnig in.',
        verificationTitle: '📧 Kontroleer jou e-pos en verifieer',
        verificationDescription:
            'Kontroleer jou e-pos {email} en klik die magic skakel om opstelling te voltooi',
        verifyingTitle: '🔗 Magic Skakel Verifiseer...',
        verifyingDescription:
            'Wag asseblief terwyl ons jou rekening verifieer.',
        verificationErrorTitle: '❌ Verifikasie het misluk',
        verificationErrorDescription: "'n Fout het voorgekom.",

        // Knoppies en aksies
        buttons: {
            createMagicLink: 'Stuur kode per e-pos',
            loginToAccount: 'Teken in by Rekening',
            checkAccountExists: 'Kontroleer rekening...',
            sendingMagicLink: 'Kode word gestuur...',
            accountExists: 'Rekening gevind - Teken in...',
            accountNotFound: 'Rekening nie gevind nie - Skep...',
            sessionExpired: 'Sessie verval - Teken weer in',
            loginAgain: '🔐 Teken weer in',
            createNewAccount: 'Skep nuwe rekening',
            resendMagicLink: '🔄 Stuur Magic Skakel weer',
            backToAccountOptions: '← Terug na Rekening Opsies',
            addProfile: 'Voeg by',
            hideProfile: 'Versteek',
            profileData: 'Profiel Data',
            showFullForm: 'Wys volledige vorm',
            compactView: 'Kompakte aansig',
            addName: 'Voeg jou naam by'
        },

        // Vorm etikette
        emailLabel: 'E-pos',
        nameLabel: 'Naam',

        // Aksies
        actions: {
            saveSettings: '💾 Stoor Instellings',
            backToHome: '← Terug Tuisblad',
            skipAccount: '❌ Slaan {type} oor',
            createAccount: '🚀 Skep {type} Rekening',
            settingsSaved: 'Instellings suksesvol gestoor!'
        },

        // Statistieke
        statistics: {
            storiesGenerated: 'Gegenereerde Stories',
            remainingGenerations: 'Oorblywende Generasies',
            noDataTitle: 'Geen Data',
            noDataMessage: 'Genereer emojis om jou werklike gebruiksdata te versamel en hier te vertoon.',
            refreshButton: 'Verfris',
            loading: 'Laai...'
        },

        // Daaglikse generasies
        // Post-login background sync
        postLoginSync: {
            loading: "Laai...",
            error: "Sommige rekeningbesonderhede kon nie gelaai word nie.",
            retry: "Probeer weer"
        },

        // Daily generations
        dailyGenerations: 'Daaglikse Generasies',

        // Vertoon oorblywende generasies
        remainingDisplay: '{remaining} / {limit}',

        // Voordele
        benefits: {
            free: {
                dailyGenerations: '10 daaglikse veilige generasies',
                dailyGenerationsDesc:
                    'AI-weerstandige tegnologie vir maksimum sekuriteit',
                decentralizedData: 'Gratis Switserse AI',
                decentralizedDataDesc:
                    'Gebruik Apertus, ChatGPT, Gemini, Claude, Mistral & meer - direk bruikbaar',
                webApp: 'Beskikbaar as web app',
                webAppDesc: 'Oombliklik beskikbaar - geen installasie nodig nie'
            },
            pro: {
                unlimitedGenerations: 'Onbeperkte veilige generasies',
                unlimitedGenerationsDesc:
                    'Skep soveel wagwoorde as wat jy nodig het - sonder limiete',
                browserExtension: 'Blaaier uitbreiding (Q3 2026)',
                browserExtensionDesc:
                    'Sekuriteit direk in jou blaaier - outomaties en oral',
                apiIntegration: 'API integrasie (Q3 2026)',
                apiIntegrationDesc:
                    'Integreer sekuriteit naadloos in jou eie toepassings'
            }
        },

        // Verifikasie afdeling
        verification: {
            titleNew: 'Registrasiekode',
            titleReturn: 'Inskrywingskode',
            sentTo: 'Kode gestuur na',
            codeLabel: '7-syferkode',
            codePlaceholder: '1234567',
            submitCode: '✅ Bevestig Kode',
            verifying: 'Kontroleer...',
            codeError: 'Voer asseblief die 7-syferkode in.',
            codeInvalid: "Ongeldige of verouderde kode. Versoek 'n nuwe een.",
            codeExpiry: '• Die kode is 15 minute geldig',
            noLink: '• Geen skakelklik nodig nie — voer net die kode in',
        
            codeExpired: 'Hierdie code het verval. Vra asseblief een nuwe aan.',
            serviceUnavailable: 'Verifikasiediens nie beskikbaar nie. Probeer asseblief later weer.'
        },

        // Login error messages (mapped from server errorCode)
        login: {
            rateLimitExceeded: 'Te veel pogings. Wag asseblief 10 minute.',
            invalidEmail: "Voer asseblief 'n geldige e-posadres in.",
            emailServiceError:
                'E-posdiens is tans nie beskikbaar nie. Probeer asseblief later weer.'
        },

        // Privacy link in account footer
        privacyLink: 'Privaatheidsbeleid & Dataregte',

        // Hulp afdeling
        help: {
            title: '💡 Benodig jy hulp?',
            spamFolder:
                '• Kontroleer jou spam gids as jy nie die e-pos sien nie',
            magicLinkExpiry: '• Magic skakels verval na 15 minute',
            requestNewLink: "• Jy kan enige tyd 'n nuwe skakel aanvra",
            noPassword: '• Geen wagwoord benodig nie - klik net die skakel',
        
            codeExpiry: '• Die kode is 15 minute geldig',
            noLink: '• Geen linkskliek nodig nie — voer net die kode in',
        },

        // Voetstuk
        footer: {
            magicLink: 'Easy Login',
            instantSetup: 'Oombliklike opstelling',
            noSpam: 'Geen spam',
            text: 'Magic skakels word per e-pos gestuur en is 15 minute geldig.',
            privacy: 'Jou data word veilig verwerk.',
            legal: 'Wetlik',
            versionHistory: 'Weergawegeskiedenis'
        },

        // Limiete en boodskappe
        canStillGenerate: 'Jy kan steeds emojis genereer!',
        limitReached:
            'Daaglikse limiet bereik. Gradeer op na PRO vir onbeperkte generasies.',

        // Rekening ouderdom
        accountAge: {
            today: '✨ FREE: Sedert vandag!',
            yesterday: '🚀 FREE: Sedert gister!',
            days: '🔥 FREE: Sedert {days} dae!',
            weeks: '⚡ FREE: Sedert {weeks} weke{plural}!',
            months: '💪 FREE: Sedert {months} maande{plural}!',
            years: '🏆 FREE: Sedert {years} jare{plural}!',
            accountSince: 'Rekening sedert {days} {unit}',
            since: 'sedert {days} {unit}',
            day: 'dag',
            daysLabel: 'dae',
            accountCreated: 'Rekening geskep',
            createdTodayFree: '✨ Jou brandnuwe FREE rekening is gereed!',
            createdTodayPro: '💎 Welkom by die PRO klub — eksklusief sedert vandag!',
            createdRecentlyFree: '✨ FREE rekening — vars en gereed!',
            createdRecentlyPro: '💎 PRO rekening — eksklusief en nuut!'
        },

        // Validasie
        validation: {
            emailInvalid: "Voer asseblief 'n geldige e-pos adres in",
            nameInvalid: 'Voer jou naam in (minimum 2 karakters)'
        },

        // Boodskappe
        messages: {
            newAccountCreatedNoName: "Rekening geskep! 🎉",
            settingsReset: 'Instellings herstel na verstek',
            exportFailed: 'Eksport van instellings het misluk',
            settingsExported: 'Instellings suksesvol geëksporteer',
            settingsImported: 'Instellings suksesvol ingevoer',
            importFailed: 'Invoer het misluk',
            freeAccountActivated: 'Gratis rekening geaktiveer!',
            chartLoadFailed: 'Laai van grafiekdata het misluk',
            accountFoundSendingCode: 'Rekening gevind! Kode word gestuur.',
            accountFoundSendingLink: 'Rekening gevind! Kode word gestuur.',
            creatingNewAccount: 'Nuwe rekening word geskep — kontroleer jou e-pos vir die kode.',
            magicLinkSendFailed: 'Stuur van kode het misluk. Probeer asseblief weer.',
            otpVerified: 'Kode bevestig — jy is ingeteken!',
            magicLinkVerified: 'Kode suksesvol geverifieer!',
            magicLinkVerificationFailed: 'Verifikasie van kode het misluk',
            chartDataRefreshed: 'Grafiekdata suksesvol verfris!',
            refreshFailed: 'Verfris van data het misluk',
            noNewData: 'Geen nuwe data beskikbaar nie',
        
            logoutSuccess: 'Suksesvol afgemeld',
            magicLinkSent: 'Kode gestuur! Voer die 7-syfer kode uit jou e-pos in.',
            accountFound: 'Rekening gevind',
            newAccountCreated: 'Rekening geskep! Welkom, {name}! 🎉',
        },

        // Demo Chart
        demoChart: {
            title: 'Geen Data',
            description: 'Genereer emojis om jou werklike gebruiksdata te versamel en hier te vertoon.',
            cta: 'Kry Keymoji nou'
        },

        // Apertus Info
        apertusInfo:
            'Eksklusief op Keymoji: Apertus – die Switserse LLM. Eerste keer beskikbaar vir gebruikers. Gehuisves op HuggingFace, gelewer via n8n workflow.',
        apiKeyLabel: 'API-sleutel',
        apiKeyLabelApertus: 'Hugging Face Token',
        apiKeyLabelCustom: 'Gepaste API-sleutel',
        optional: 'opsioneel',
        verified: 'Geverifieer',
        testBtn: 'Toets',
        apertusBuiltIn: 'Ingeboude token aktief — werk sonder sleutel.',
        apertusOwnToken: 'Opsioneel: voer jou eie Hugging Face token (hf_…) in om jou persoonlike kwota te gebruik.',
        apertusGetToken: 'Kry gratis HF token',
        openaiHint: 'Benodig betaalde OpenAI API-sleutel (sk-…).',
        geminiHint: 'Gratis laag beskikbaar. Kry jou sleutel in Google AI Studio.',
        claudeHint: 'Benodig Anthropic API-sleutel (sk-ant-…).',
        mistralHint: 'Europese AI. Kry jou sleutel by console.mistral.ai.',
        customHint: 'OpenAI-versoenbare eindpunt. Voer basis-URL en API-sleutel hieronder in.',
        getApiKey: 'Kry API-sleutel',
        savedKeys: 'Gestoor',

        // Opgradering afdeling
        upgrade: {
            upgradeToPro: 'Gradeer op na Pro',
            upgradeToProForFeatures:
                'Gradeer op na Pro vir gevorderde funksies',
            unlimitedGenerations:
                'Onbeperkte generasies en gevorderde sekuriteit funksies'
        },

        // Konteks spyskaart
        contextMenu: {
            exportSettings: 'Eksporteer Instellings',
            importSettings: 'Importeer Instellings',
            resetToDefault: 'Herstel na Verstek',
            logout: 'Teken uit',
            settingsMenu: 'Instellings spyskaart'
        },

        // Funksies
        features: {
            proFeature: 'Pro Funksie'
        },

        // Pro Funksie Modal
        proFeatureModal: {
            title: 'Pro Funksie',
            proBenefits: 'Pro Voordele:',
            unlimitedGenerations: 'Onbeperkte emoji generasies',
            advancedSecurity: 'Gevorderde sekuriteit funksies',
            prioritySupport: 'Prioriteit ondersteuning',
            earlyAccess: 'Vroeë toegang tot nuwe funksies',
            maybeLater: 'Miskien later',
            upgradeToPro: 'Gradeer op na Pro',
            // Pro Opgradering spesifiek
            proUpgrade: 'Pro Opgradering',
            unlockAdvancedFeatures:
                'Ontsluit alle gevorderde funksies en instellings',
            upgradeProNow: '💎 Gradeer nou op na Pro'
        },

        // Rekening vlakke
        tiers: {
            free: 'GRATIS',
            pro: 'PRO',
            freeAccount: 'Gratis Rekening',
            proAccount: 'Pro Rekening'
        },

        // Kentekens
        freeBadge: '✨ GRATIS',
        proBadge: '💎 PRO',

        // Beskrywings
        freeDescription: '✨ Gratis Sekuriteit',
        proDescription: '💎 Besigheid Sekuriteit'
    },

    // Algemene UI tekste

    consent: {
        title: 'Privaatheidinstellings',
        description: 'Ons gebruik minimale data om jou ervaring te verbeter.',
        analytics: 'Anonieme gebruiksanalise',
        analyticsHint: 'Help ons om die app te verbeter — geen persoonlike data',
        saveHistory: 'Stoor plaaslike gebruiksgeskiedenis',
        saveHistoryHint: 'Slegs in jou blaaier gestoor',
        accept: 'Stoor my keuses',
        acceptAll: 'Aanvaar alles',
        decline: 'Weier opsioneel',
        moreInfo: 'Privaatheidsbeleid',
        legalInfo: 'Regskennisgeving',
        privacy: 'Privaatheid & Regs',
        necessaryTitle: 'Streng noodsaaklik',
        necessaryHint: 'Benodig vir die werking — altyd aktief',
        necessaryStorage: 'Instellings en temavorkeuer (localStorage)',
        necessarySession: 'Aanmeldingsessie (slegs blaaiergeheue)',
        necessaryOtp: 'OTP-kode vir verifikasie (een keer via e-pos gestuur)',
        historyDetail: 'Gebruiksgrafiekdata (generasies per dag)',
        historyScope: 'Nooit na enige bediener gestuur nie — slegs in jou blaaier',
        analyticsDetail: 'Geanonimiseerde bladsy-tellings (IP geanonimiseer na x.x.x.0)',
        analyticsProcessor: 'Verwerk via ons eie n8n-instansie op DigitalOcean (EU)'
    },

    ui: {
        save: 'Stoor',
        cancel: 'Kanselleer',
        reset: 'Herstel',
        export: 'Eksporteer',
        import: 'Importeer',
        delete: 'Verwyder',
        edit: 'Redigeer',
        add: 'Voeg by',
        remove: 'Verwyder',
        search: 'Soek',
        filter: 'Filtreer',
        sort: 'Sorteer',
        refresh: 'Verfris',
        back: 'Terug',
        next: 'Volgende',
        previous: 'Vorige',
        submit: 'Dien in',
        loading: 'Laai...',
        error: 'Fout',
        success: 'Sukses',
        warning: 'Waarskuwing',
        info: 'Inligting'
    }
};
