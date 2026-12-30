// src/data/languages/tr.js
// Turkish language content

import { formatVersion } from '../../utils/version';

export default {
    _meta: {
        language: 'tr',
        name: 'Turkish',
        nativeName: 'Türkçe',
        direction: 'ltr',
        created: new Date().toISOString()
    },
    header: {
        pageTitle: 'Keymoji',
        pageVersion: formatVersion(),
        openMainMenu: 'Ana menüyü aç',
        closeMainMenu: 'Ana menüyü kapat'
    },
    index: {
        pageTitle: 'Emoji Şifre Üreticisi',
        pageDescription:
            '🔑 Akılda kalıcı şifreler, sıfır çaba. 🎯 Güçlü emoji dizileri. 🌍 15+ dil. 🔒 GDPR uyumlu.',
        pageKeywords:
            'Keymoji, emoji şifre, şifre üreticisi, güvenlik, çevrimiçi güvenlik',
        pageInstruction: [
            'AI\'nizi seçin ve Keymoji hikayenizi oluşturun',
            '"Rastgele" kendini açıklıyor 😜.',
            'Üretildikten sonra panoya kopyalanır! 📋'
        ],
        levelHint: 'Seviye, şifrenizde kaç emoji olduğunu belirler — daha fazla emoji daha fazla güvenlik demektir.',
        setupStoryMode: "Kendi AI'nızı kullanın",
        setupStoryModeShort: "Kendi AI'nızı kullanın",
        setupStoryModeSwiss: 'İsviçre AI kullan',
        setupStoryModeSwissShort: 'İsviçre AI',
        setupStoryModeOr: 'veya',
        setupStoryModeBannerCta: '— Keymoji Hikayeni Oluştur',
        setupStoryModeBannerText: '😊 Hikayen: gülümseme senin anahtarın',
        setupStoryModeChip: 'Story Mode\'u etkinleştir',
        extensionBannerText: "🔥 Keymoji'yi doğrudan tarayıcıda kullan",
        extensionBannerChip: 'Uzantıyı gör',
        setupStoryModeDescription:
            "Kişiselleştirilmiş emoji şifreleri için AI'nize bağlanın.",
        setupStoryModeSwissDescription:
            "Gizlilik odaklı kullanıcılar için İsviçre yapımı AI. Veriler İsviçre'de kalır, GDPR uyumlu, kurumsal güvenlik. Veri egemenliğini değer veren bireyler ve işletmeler için mükemmel.",
        setupStoryModeSwissTooltip:
            "İsviçre AI (Apertus) - İsviçre'de barındırılan gizlilik odaklı AI. Verileriniz İsviçre'de kalır, İsviçre veri koruma yasalarıyla korunur. GDPR uyumlu, kurumsal düzeyde güvenlik. Gizlilik bilincine sahip kullanıcılar ve veri egemenliği gerektiren işletmeler için ideal.",
        storyModeReady: 'AI tarafından oluşturulmuş emoji şifreleri hazır 🤖',
        backToMainText: 'Geri dönmek için aşağıya tıklayın 👇',
        backToMainButtonText: 'Ana sayfaya dön',
        contactText: 'Bir sorunuz veya harika bir öneriniz var mı?',
        contactButtonText: 'Bana mesaj gönderin! 💌'
    },
    emojiDisplay: {
        clickToCopy:
            "Üretilen emoji şifresini panoya kopyalamak için tıklayın veya Enter'a basın",
        successMessage: 'Başarılı, panoya kopyalandı 💾',
        errorMessage: 'Ups, bir şeyler ters gitti 🤖',
        dailyLimitReachedMessage: 'Üzgünüz, günlük istek limitine ulaşıldı 😔',
        successStoryMessage: 'Başarılı, emoji hikayesi üretildi 🤖',
        errorStoryMessage: 'Hata, sunucudan yanıt yok 🌀',
        emojiDisplayTitle: 'Emoji Şifre Üreticisi',
        dataPrivacyProcessingInfo:
            '🚀 Webhook ve AI ile emoji sihri! ✨ Veriler plaj kumu gibi - kalmaz.',
        clearButton: 'Temizle',
        storyButton: '✨ Hikaye',
        storyButtonClicked: '✨ Hikaye gönder',
        randomButton: '🎲 Rastgele',
        placeholderText:
            'Bana bir hikaye anlatın ve ona göre emoji şifreleri üreteyim...',
        clipboardError: 'Panoya kopyalama hatası'
    },
    donateButton: {
        text: 'Bana bir kahve al',
        openText: 'Bu menüyü kapat',
        textMobile: '☕'
    },
    // İletişim formu (optimize edildi)
    contactForm: {
        pageTitle: 'Merhaba, ben Christopher',
        pageDescription:
            'Frontend geliştiriciyim ve TypeScript, JavaScript, PHP, HTML ile kullanıcı dostu siteler yapmayı seviyorum. İstersen bana mesaj göndermekten çekinme!',
        nameLabel: '🧑🏻 Adınız',
        emailLabel: 'E-posta adresiniz',
        messageLabel: '✍🏻 Mesaj',
        regenerateCaptchaButton: '🔄',
        sendButton: '🚀 Gönder',
        sendingButton: '📨 Gönderiliyor...',
        successMessage: 'Başarılı, mesaj gönderildi - Yanıt: < 24 saat 🚀',
        errorMessage: 'Beklenmeyen bir hata oluştu 😟',
        requestErrorMessage: 'Mesaj gönderme hatası. Lütfen tekrar deneyin 🙁',
        smirkingFaceImageAlt: 'keymoji emoji gülümseyen yüz 1f60f',
        introductionTitle: 'Bir sorunuz veya harika bir öneriniz mi var?',
        introductionText: 'Bana mesaj göndermekten çekinmeyin!',
        privacyNotice:
            'Verileriniz bizde güvende 🤲. Bilgileriniz üçüncü kişilerle paylaşılmaz 🔒.',
        newsletterLabel: 'Evet, bülteni abone olmak istiyorum',
        emailVerified: 'Doğrulandı',
        emailLockedHint: 'Profilinden',
        newsletterOptIn: 'Bültene abone ol',
        newsletterText:
            'Güncel kalın ve güvenle bültene abone olun. {privacyPolicy}',
        privacyPolicyLink: 'Gizlilik politikasını görüntüle',
        privacyPolicyUrl: '/privacy',
        backToMainButton: 'Ana sayfaya dön',
        footerText: 'Sevgiyle geliştirildi',
        validationErrorMessage:
            'Lütfen göndermeden önce form hatalarını düzeltin 🔍',
        sendingMessage: 'Mesajınız gönderiliyor... 📨',
        emailText: {
            greeting: 'Hoş geldiniz',
            confirmationText:
                'Christopher, akıllı bir bot olmadığınızı bilsin diye lütfen isteğinizi onaylayın. Aşağıdaki bilgilerle bir mesaj gönderdiniz:',
            doubleCheck: 'Mesajınızı aşağıdaki detaylarla aldık:',
            button: 'E-postanızı onaylayın',
            subject: 'Keymoji\'ye mesajınız alındı',
            privacy: 'Verileriniz güvenli bir şekilde işlenmektedir.'
        },
        validation: {
            nameRequired: 'Ad gerekli',
            nameLength: 'En az 2 karakter',
            emailRequired: 'E-posta gerekli',
            emailInvalid: 'Geçersiz e-posta adresi',
            messageRequired: 'Mesaj gerekli',
            messageLength: 'En az {min} karakter'
        },
        autoFilledLabel: 'Hesabınızdan otomatik dolduruldu'
    },
    serviceWorker: {
        updateAvailable: 'Yeni bir sürüm mevcut!',
        manualRefreshNeeded:
            'Yeni sürüm etkinleştirildi. En son özellikler için şimdi yenileyin.',
        updateSuccess: 'Uygulama başarıyla güncellendi! 🎉',
        reloadButton: 'Yeniden yükle',
        dismissButton: 'Kapat'
    },
    notFound: {
        pageTitle: '404 - Sayfa Bulunamadı',
        pageDescription: 'Aradığınız sayfa mevcut değil veya taşınmış.',
        oopsTitle: 'Hata! Sayfa Bulunamadı',
        oopsDescription: 'Aradığınız sayfa taşınmış, silinmiş veya hiç var olmamış olabilir.',
        quickNavTitle: 'Hızlı Navigasyon',
        recentEmojisTitle: 'Son Keymoji\'ler',
        backToHome: 'Ana Sayfaya Dön',
        prevEmoji: 'Önceki emoji',
        nextEmoji: 'Sonraki emoji',
        message: 'Ups! Sayfa bulunamadı 🚫',
        suggestion: 'Aradığınız sayfa taşınmış, silinmiş veya hiç var olmamış olabilir.',
        backButton: 'Ana sayfaya dön',
        contactButton: 'Bizimle iletişime geçin',
        navigationTitle: 'Mevcut Sayfalar',
        recentEmojis: 'Son Emojiler'
    },
    blog: {
        readMore: 'Devamını oku',
        backToBlog: 'Bloga geri dön',
        publishedOn: 'Yayınlandı',
        author: 'Yazar',
        tags: 'Etiketler',
        readTime: 'dakika okuma',
        likes: 'beğeni',
        share: 'Paylaş'
    },
    account: {
        create: 'Hesap oluştur',
        manage: 'Hesabı yönet',
        login: 'Giriş yap',
        logout: 'Çıkış yap',
        profile: 'Profil',
        settings: 'Ayarlar',
        guest: 'Misafir',
        free: 'ÜCRETSİZ',
        pro: 'PRO'
    },
    accessibility: {
        skipToMain: 'Ana içeriğe geç',
        closeModal: 'Modalı kapat',
        openMenu: 'Menüyü aç',
        closeMenu: 'Menüyü kapat',
        loading: 'Yükleniyor...',
        error: 'Hata oluştu',
        success: 'Başarılı',
        warning: 'Uyarı',
        info: 'Bilgi',
        copyToClipboard: 'Panoya kopyala',
        copiedToClipboard: 'Panoya kopyalandı',
        generatePassword: 'Şifre üret',
        clearForm: 'Formu temizle',
        sendMessage: 'Mesaj gönder',
        toggleDarkMode: 'Karanlık modu değiştir',
        toggleLanguage: 'Dili değiştir'
    },
    validation: {
        required: 'Bu alan gerekli',
        email: 'Lütfen geçerli bir e-posta adresi girin',
        minLength: 'En az {min} karakter içermeli',
        maxLength: '{max} karakterden fazla olamaz',
        invalidFormat: 'Geçersiz format',
        serverError: 'Sunucu hatası, lütfen tekrar deneyin',
        networkError: 'Ağ hatası, bağlantınızı kontrol edin'
    },

    // UserSettings çevirileri
    userSettings: {
        // Temel ayarlar
        basicSettings: {
            title: 'Temel ayarlar',
            description: 'Dil, tema ve bildirimler',
            language: {
                label: 'Dil',
                description: 'Tercih ettiğiniz dili seçin',
                options: {
                    en: '🇺🇸 İngilizce',
                    de: '🇩🇪 Almanca',
                    fr: '🇫🇷 Fransızca',
                    es: '🇪🇸 İspanyolca',
                    tr: '🇹🇷 Türkçe'
                }
            },
            theme: {
                label: 'Tema',
                description: 'Görsel temanızı seçin',
                options: {
                    auto: '🔄 Otomatik',
                    light: '☀️ Açık',
                    dark: '🌙 Koyu'
                }
            },
            notifications: {
                label: 'Bildirimler',
                description: 'Önemli güncellemeleri alın'
            }
        },

        // Güvenlik ayarları
        securitySettings: {
            title: 'Güvenlik ayarları',
            description: 'Şifre gücü ve karakter türleri',
            passwordLength: {
                label: 'Şifre uzunluğu',
                description: 'Şifre gücünü seçin',
                min: 'Zayıf (6)',
                max: 'Güçlü (20)'
            },
            includeNumbers: {
                label: 'Sayıları dahil et',
                description: 'Sayısal karakterler ekle (0-9)'
            },
            includeSymbols: {
                label: 'Sembolleri dahil et',
                description: 'Özel karakterler ekle (!@#$%^&*)'
            },
            includeSpecialChars: {
                label: 'Özel karakterleri dahil et',
                description: 'Genişletilmiş özel karakterler ekle'
            },
            excludeSimilarChars: {
                label: 'Benzer karakterleri hariç tut',
                description: 'Karıştırıcı karakterlerden kaçın (l, 1, I)'
            },
            requireUniqueChars: {
                label: 'Benzersiz karakterler gerekli',
                description: 'Şifrede tekrarlanan karakter yok'
            }
        },

        // Emoji ayarları
        emojiSettings: {
            title: 'Emoji ayarları',
            description: 'Emoji sayısı, kategoriler ve desenler',
            emojiCount: {
                label: 'Emoji sayısı',
                description: 'Şifredeki emoji sayısı',
                min: 'Min (3)',
                max: 'Max (10)'
            },
            emojiPattern: {
                label: 'Emoji deseni',
                description: 'Emoji düzenini seçin',
                options: {
                    random: 'Rastgele',
                    sequential: 'Sıralı',
                    alternating: 'Değişken'
                }
            },
            emojiTheme: {
                label: 'Emoji teması',
                description: 'Emoji stilini seçin',
                options: {
                    mixed: 'Karışık',
                    cute: 'Sevimli',
                    professional: 'Profesyonel',
                    fantasy: 'Fantezi'
                }
            }
        },

        // Üretim ayarları
        generationSettings: {
            title: 'Üretim ayarları',
            description: 'Otomatik üretim ve pano seçenekleri',
            autoGenerate: {
                label: 'Otomatik üretim',
                description: 'Şifreleri otomatik olarak üret'
            },
            copyToClipboard: {
                label: 'Panoya kopyala',
                description: 'Üretilen şifreleri otomatik kopyala'
            },
            showStrength: {
                label: 'Gücü göster',
                description: 'Şifre gücü göstergesini göster'
            },
            strengthThreshold: {
                label: 'Güç eşiği',
                description: 'Gerekli minimum şifre gücü',
                options: {
                    low: 'Düşük',
                    medium: 'Orta',
                    high: 'Yüksek'
                }
            },
            autoRefresh: {
                label: 'Otomatik yenileme',
                description: 'Zayıf şifreleri otomatik yeniden üret'
            }
        },

        // Gizlilik ayarları
        privacySettings: {
            title: 'Gizlilik ayarları',
            description: 'Veri toplama ve paylaşım tercihleri',
            saveHistory: {
                label: 'Geçmişi kaydet',
                description: 'Üretilen şifreleri yerel olarak kaydet'
            },
            analytics: {
                label: 'Analitik',
                description: 'Anonim kullanım istatistikleri'
            },
            shareUsage: {
                label: 'Kullanımı paylaş',
                description: 'İyileştirmeler için kullanım verilerini paylaş'
            },
            exportHistory: {
                label: 'Geçmişi dışa aktar',
                description: 'Şifre geçmişini dosyaya dışa aktar'
            },
            backupSettings: {
                label: 'Ayarları yedekle',
                description: 'Ayarları otomatik yedekle'
            }
        },

        // Pro özellikler
        proFeatures: {
            title: 'Pro özellikler',
            description: 'Gelişmiş ayarlar ve premium özellikler',
            securityAudit: {
                label: 'Güvenlik denetimi',
                description: 'Kapsamlı güvenlik analizi',
                buttonText: 'Denetim yap'
            },
            breachCheck: {
                label: 'Veri sızıntısı kontrolü',
                description: 'Şifreleri bilinen sızıntılara karşı kontrol et'
            },
            strengthAnalytics: {
                label: 'Güç analitiği',
                description: 'Gelişmiş şifre gücü analizi'
            }
        }
    },

    // Muhasebe ve güvenlik
    accounting: {
        // Giriş ve kimlik doğrulama
        login: {
            title: 'Giriş yap',
            emailPlaceholder: 'E-posta adresinizi girin',
            magicLinkSent: 'Sihirli bağlantı gönderildi!',
            magicLinkError: 'Sihirli bağlantı gönderme hatası',
            verificationSuccess: 'E-posta başarıyla doğrulandı!',
            verificationError: 'E-posta doğrulaması başarısız',
            rateLimitExceeded: 'Çok fazla giriş denemesi. Bekleyin.',
            sessionExpired: 'Oturum süresi doldu. Tekrar giriş yapın.'
        },

        // Hesap yönetimi
        account: {
            title: 'Hesap yönetimi',
            profile: 'Profil',
            settings: 'Ayarlar',
            logout: 'Çıkış yap',
            logoutSuccess: 'Başarıyla çıkış yapıldı',
            accountCreated: 'Hesap başarıyla oluşturuldu',
            accountUpdated: 'Hesap başarıyla güncellendi',
            accountError: 'Hesap yönetimi hatası'
        },

        // Güvenlik olayları
        security: {
            loginAttempt: 'Giriş denemesi',
            loginSuccess: 'Başarılı giriş',
            loginFailed: 'Giriş başarısız',
            logout: 'Çıkış',
            sessionExpired: 'Oturum süresi doldu',
            suspiciousActivity: 'Şüpheli aktivite',
            verificationSuccess: 'Doğrulama başarılı',
            verificationFailed: 'Doğrulama başarısız',
            accountCreated: 'Hesap oluşturuldu',
            accountUpdated: 'Hesap güncellendi',
            securityAudit: 'Güvenlik denetimi yapıldı'
        },

        // Doğrulama
        validation: {
            required: 'Bu alan gerekli',
            emailInvalid: 'Geçerli bir e-posta adresi girin',
            urlInvalid: 'Geçerli bir URL girin',
            phoneInvalid: 'Geçerli bir telefon numarası girin',
            passwordWeak:
                'Şifre en az 8 karakter olmalı ve büyük, küçük harf ve rakam içermeli',
            minLength: 'Minimum uzunluk {min} karakter',
            maxLength: 'Maksimum uzunluk {max} karakter',
            minValue: 'Minimum değer {min}',
            maxValue: 'Maksimum değer {max}',
            validInput: 'Geçerli giriş'
        },

        // Bağlam menüsü
        contextMenu: {
            exportSettings: 'Ayarları dışa aktar',
            importSettings: 'Ayarları içe aktar',
            resetToDefault: 'Varsayılana sıfırla',
            proMessage:
                '💎 Pro kullanıcılar ayarlarını dışa aktarabilir ve içe aktarabilir'
        }
    },

    // Modaller ve bildirimler
    modals: {
        success: 'Başarılı',
        error: 'Hata',
        warning: 'Uyarı',
        info: 'Bilgi',
        confirm: 'Onayla',
        cancel: 'İptal',
        close: 'Kapat',
        loading: 'Yükleniyor...',
        saving: 'Kaydediliyor...',
        exporting: 'Dışa aktarılıyor...',
        importing: 'İçe aktarılıyor...',
        resetting: 'Sıfırlanıyor...',
        closeModal: 'Modalı kapat',
        modalClosesIn: 'Modal {seconds} saniye sonra kapanacak',
        modalClosesInSingular: 'Modal {seconds} saniye sonra kapanacak',
        modalPaused: 'Geri sayım duraklatıldı'
    },

    versions: {
        pageTitle: 'Sürüm Geçmişi',
        pageDescription:
            'Keymoji, emoji şifre üreticisinin geliştirme geçmişini ve değişiklik kayıtlarını inceleyin.',
        currentLabel: 'Güncel',
        backToTop: 'Başa dön'
    },

    // AccountManager çevirileri
    accountManager: {
        // Sayfa başlıkları ve açıklamaları
        pageTitle: 'Hesap Yöneticisi',
        pageDescription:
            'Güvenlik ayarlarınızı ve hesap tercihlerinizi yönetin',
        welcomeBack: 'Tekrar hoş geldiniz, {name}! 👋',
        welcomeBackNoName: "👋 Tekrar hoş geldiniz!",
        welcomeDescription:
            'Harika emoji şifreleri oluşturmaya hazır mısınız? Hesabınız güvenli ve hazır!',
        returnUserTitle: '👋 Tekrar hoş geldiniz!',
        returnUserDescription:
            'E-posta adresinizi tanıdık. Hızlıca giriş yapın.',
        verificationTitle: '📧 E-postanızı kontrol edin ve doğrulayın',
        verificationDescription:
            'E-postanızı {email} kontrol edin ve kurulumu tamamlamak için sihirli bağlantıya tıklayın',
        verifyingTitle: '🔗 Sihirli Bağlantı Doğrulanıyor...',
        verifyingDescription: 'Hesabınızı doğrularken lütfen bekleyin.',
        verificationErrorTitle: '❌ Doğrulama Başarısız',
        verificationErrorDescription: 'Bir hata oluştu.',

        // Düğmeler ve eylemler
        buttons: {
            createMagicLink: 'Kodu e-posta ile gönder',
            loginToAccount: 'Hesaba Giriş Yap',
            checkAccountExists: 'Hesap kontrol ediliyor...',
            sendingMagicLink: 'Kod gönderiliyor...',
            accountExists: 'Hesap bulundu - Giriş yapılıyor...',
            accountNotFound: 'Hesap bulunamadı - Oluşturuluyor...',
            sessionExpired: 'Oturum süresi doldu - Tekrar giriş yapın',
            loginAgain: '🔐 Tekrar giriş yapın',
            createNewAccount: 'Yeni hesap oluştur',
            resendMagicLink: '🔄 Yeni Kod Gönder',
            backToAccountOptions: '← Geri',
            addProfile: 'Ekle',
            hideProfile: 'Gizle',
            profileData: 'Profil Verileri',
            showFullForm: 'Tam formu göster',
            compactView: 'Kompakt görünüm',
            addName: 'Adınızı ekleyin'
        },

        // Form etiketleri
        emailLabel: 'E-posta',
        nameLabel: 'Ad',

        // Eylemler
        actions: {
            saveSettings: '💾 Ayarları Kaydet',
            backToHome: '← Ana Sayfaya Dön',
            skipAccount: '❌ {type} Atla',
            createAccount: '🚀 {type} Hesabı Oluştur',
            settingsSaved: 'Ayarlar başarıyla kaydedildi!'
        },

        // İstatistikler
        statistics: {
            storiesGenerated: 'Oluşturulan Hikayeler',
            remainingGenerations: 'Kalan Üretimler',
            noDataTitle: 'Veri Yok',
            noDataMessage: 'Gerçek kullanım verilerinizi toplamak ve burada görüntülemek için emoji oluşturun.',
            refreshButton: 'Yenile',
            loading: 'Yükleniyor...'
        },

        // Günlük üretimler
        // Post-login background sync
        postLoginSync: {
            loading: "Yükleniyor...",
            error: "Hesap bilgilerinin bir kısmı yüklenemedi.",
            retry: "Tekrar dene"
        },

        // Daily generations
        dailyGenerations: 'Günlük Üretimler',

        // Kalan üretim görüntüleme
        remainingDisplay: '{remaining} / {limit}',

        // Faydalar
        benefits: {
            free: {
                dailyGenerations: '10 günlük güvenli üretim',
                dailyGenerationsDesc:
                    'Maksimum güvenlik için AI dirençli teknoloji',
                decentralizedData: 'Ücretsiz İsviçre AI',
                decentralizedDataDesc:
                    'Apertus, ChatGPT, Gemini, Claude, Mistral ve daha fazlasını kullanın - doğrudan kullanılabilir',
                webApp: 'Web uygulaması olarak mevcut',
                webAppDesc: 'Anında mevcut - kurulum gerekmez'
            },
            pro: {
                unlimitedGenerations: 'Sınırsız güvenli üretim',
                unlimitedGenerationsDesc:
                    'İhtiyacınız kadar şifre oluşturun - sınır yok',
                browserExtension: 'Tarayıcı uzantısı (Q3 2026)',
                browserExtensionDesc:
                    'Güvenlik doğrudan tarayıcınızda - otomatik olarak ve her yerde',
                apiIntegration: 'API Entegrasyonu (Q3 2026)',
                apiIntegrationDesc:
                    'Güvenliği kendi uygulamalarınıza sorunsuz bir şekilde entegre edin'
            }
        },

        // Yardım bölümü
        verification: {
            titleNew: 'Kayıt kodu',
            titleReturn: 'Giriş kodu',
            sentTo: 'Kod gönderildi:',
            codeLabel: '7 haneli onay kodu',
            codePlaceholder: '1234567',
            submitCode: '✅ Kodu Onayla',
            verifying: 'Doğrulanıyor...',
            codeError: 'Lütfen 7 haneli kodu girin.',
            codeInvalid: 'Geçersiz veya süresi dolmuş kod. Lütfen yeni bir tane isteyin.',
        
            codeExpired: 'Bu kodun süresi doldu. Lütfen yenisini talep edin.',
            serviceUnavailable: 'Doğrulama hizmeti kullanılamıyor. Lütfen daha sonra tekrar deneyin.'
        },

        // Login error messages (mapped from server errorCode)
        login: {
            rateLimitExceeded: 'Çok fazla deneme. Lütfen 10 dakika bekleyin.',
            invalidEmail: 'Lütfen geçerli bir e-posta adresi girin.',
            emailServiceError:
                'E-posta hizmeti şu anda kullanılamıyor. Lütfen daha sonra tekrar deneyin.'
        },

        // Privacy link in account footer
        privacyLink: 'Gizlilik Politikası ve Veri Hakları',

        help: {
            title: '💡 Yardıma mı ihtiyacınız var?',
            spamFolder: '• E-postayı görmüyorsanız spam klasörünü kontrol edin',
            codeExpiry: '• Kod 15 dakika geçerlidir',
            magicLinkExpiry: '• Kodlar 15 dakika sonra sona erer',
            requestNewLink: '• İstediğiniz zaman yeni bir kod isteyebilirsiniz',
            noLink: '• Bağlantıya tıklamaya gerek yok — sadece kodu girin',
            noPassword: '• Şifre gerekmez — sadece kodu girin'
        },

        // Alt bilgi
        footer: {
            magicLink: 'Easy Login',
            instantSetup: 'Anında Kurulum',
            noSpam: 'Spam Yok',
            text: 'Sihirli bağlantılar e-posta ile gönderilir ve 15 dakika geçerlidir.',
            privacy: 'Verileriniz güvenli bir şekilde işlenir.',
            legal: 'Yasal Bilgiler',
            versionHistory: 'Sürüm Geçmişi'
        },

        // Limitler ve mesajlar
        canStillGenerate: 'Hala emoji üretebilirsiniz!',
        limitReached:
            "Günlük limite ulaşıldı. Sınırsız üretim için PRO'ya yükseltin.",

        // Hesap yaşı
        accountAge: {
            today: '✨ FREE: Bugünden itibaren!',
            yesterday: '🚀 FREE: Dünden itibaren!',
            days: '🔥 FREE: {days} gün öncesinden!',
            weeks: '⚡ FREE: {weeks} hafta{plural} öncesinden!',
            months: '💪 FREE: {months} ay{plural} öncesinden!',
            years: '🏆 FREE: {years} yıl{plural} öncesinden!',
            accountSince: '{days} {unit} öncesinden hesap',
            since: '{days} {unit} öncesinden',
            day: 'gün',
            daysLabel: 'gün',
            accountCreated: 'Hesap oluşturuldu',
            createdTodayFree: '✨ Yeni FREE hesabınız hazır!',
            createdTodayPro: '💎 PRO kulübüne hoş geldiniz — bugünden itibaren özel üye!',
            createdRecentlyFree: '✨ FREE hesap — taze ve hazır!',
            createdRecentlyPro: '💎 PRO hesap — özel ve yeni!'
        },

        // Doğrulama
        validation: {
            emailInvalid: 'Geçerli bir e-posta adresi girin',
            nameInvalid: 'Adınızı girin (en az 2 karakter)'
        },

        // Mesajlar
        messages: {
            settingsReset: 'Ayarlar varsayılana sıfırlandı',
            exportFailed: 'Ayarları dışa aktarma başarısız',
            settingsExported: 'Ayarlar başarıyla dışa aktarıldı',
            settingsImported: 'Ayarlar başarıyla içe aktarıldı',
            importFailed: 'İçe aktarma başarısız',
            freeAccountActivated: 'Ücretsiz hesap etkinleştirildi!',
            chartLoadFailed: 'Grafik verileri yüklenemedi',
            accountFoundSendingCode: 'Hesap bulundu! Size bir kod gönderiyoruz.',
            accountFoundSendingLink: 'Hesap bulundu! Size bir kod gönderiyoruz.',
            accountFound: 'Hesap bulundu',
            newAccountCreated: 'Hesap oluşturuldu! Hoş geldin, {name}! 🎉',
            newAccountCreatedNoName: "Hesap oluşturuldu! 🎉",
            creatingNewAccount: 'Yeni hesap oluşturuluyor — kod için e-postanızı kontrol edin.',
            magicLinkSendFailed: 'Kod gönderilemedi. Lütfen tekrar deneyin.',
            otpVerified: 'Kod onaylandı — giriş yaptınız!',
            magicLinkVerified: 'Kod başarıyla doğrulandı!',
            magicLinkVerificationFailed: 'Kod doğrulaması başarısız',
            chartDataRefreshed: 'Grafik verileri başarıyla yenilendi!',
            refreshFailed: 'Veri yenileme başarısız',
            noNewData: 'Yeni veri yok',
        
            logoutSuccess: 'Başarıyla çıkış yapıldı',
            magicLinkSent: 'Kod gönderildi! E-postanızdaki 7 haneli kodu girin.',
        },

        // Apertus Info
        apertusInfo: '🇨🇭 Ücretsiz İsviçre yapay zekası, dahili. Apertus — EPFL & ETH Zurich\'in açık kaynak LLM\'i. Verileriniz İsviçre\'de kalır. API anahtarı gerekmez.',
        apiKeyLabel: 'API Anahtarı',
        apiKeyLabelApertus: 'Hugging Face Token',
        apiKeyLabelCustom: 'Özel API Anahtarı',
        optional: 'isteğe bağlı',
        verified: 'Doğrulandı',
        testBtn: 'Test',
        apertusBuiltIn: 'Yerleşik token etkin — anahtar girmeden çalışır.',
        apertusOwnToken: 'İsteğe bağlı: Kişisel kotanızı kullanmak için kendi Hugging Face tokenınızı (hf_…) girin.',
        apertusGetToken: 'Ücretsiz HF token al',
        openaiHint: 'Ücretli OpenAI API anahtarı (sk-…) gereklidir.',
        geminiHint: 'Ücretsiz seviye mevcut. Google AI Studio\'dan anahtarınızı alın.',
        claudeHint: 'Anthropic API anahtarı (sk-ant-…) gereklidir.',
        mistralHint: 'Avrupalı AI. console.mistral.ai\'dan anahtarınızı alın.',
        customHint: 'OpenAI uyumlu endpoint. Aşağıya temel URL ve API anahtarını girin.',
        getApiKey: 'API anahtarı al',
        savedKeys: 'Kaydedildi',

        // Yükseltme bölümü
        upgrade: {
            upgradeToPro: "Pro'ya Yükselt",
            upgradeToProForFeatures:
                "Gelişmiş özellikler için Pro'ya yükseltin",
            unlimitedGenerations:
                'Sınırsız üretim ve gelişmiş güvenlik özellikleri'
        },

        // Bağlam menüsü
        contextMenu: {
            exportSettings: 'Ayarları Dışa Aktar',
            importSettings: 'Ayarları İçe Aktar',
            resetToDefault: 'Varsayılana Sıfırla',
            logout: 'Çıkış Yap',
            settingsMenu: 'Ayarlar menüsü'
        },

        // Özellikler
        features: {
            proFeature: 'Pro Özelliği'
        },

        // Pro Özelliği Modal
        proFeatureModal: {
            title: 'Pro Özelliği',
            proBenefits: 'Pro Faydaları:',
            unlimitedGenerations: 'Sınırsız emoji üretimi',
            advancedSecurity: 'Gelişmiş güvenlik özellikleri',
            prioritySupport: 'Öncelikli destek',
            earlyAccess: 'Yeni özelliklere erken erişim',
            maybeLater: 'Belki Daha Sonra',
            upgradeToPro: "Pro'ya Yükselt",
            // Pro Yükseltme özel
            proUpgrade: 'Pro Yükseltme',
            unlockAdvancedFeatures: 'Tüm gelişmiş özellikleri ve ayarları açın',
            upgradeProNow: "💎 Şimdi Pro'ya Yükselt"
        },

        // Hesap seviyeleri
        tiers: {
            free: 'ÜCRETSİZ',
            pro: 'PRO',
            freeAccount: 'Ücretsiz Hesap',
            proAccount: 'Pro Hesap'
        },

        // Rozetler
        freeBadge: '✨ ÜCRETSİZ',
        proBadge: '💎 PRO',

        // Demo grafik (gerçek veri yokken)
        demoChart: {
            title: 'Veri yok',
            description: 'Gerçek kullanım verilerini toplamak ve burada görüntülemek için emoji oluştur.',
            cta: 'Keymoji Oluştur'
        },

        // Açıklamalar
        freeDescription: '✨ Ücretsiz Güvenlik',
        proDescription: '💎 Kurumsal Güvenlik'
    },

    // Genel UI metinleri

    consent: {
        title: 'Gizlilik Ayarları',
        description: 'Deneyiminizi iyileştirmek için minimum veri kullanıyoruz.',
        analytics: 'Anonim kullanım analitiği',
        analyticsHint: 'Uygulamayı geliştirmemize yardımcı olur — kişisel veri yok',
        saveHistory: 'Yerel kullanım geçmişini kaydet',
        saveHistoryHint: 'Yalnızca tarayıcınızda saklanır',
        accept: 'Seçimlerimi kaydet',
        acceptAll: 'Tümünü kabul et',
        decline: 'İsteğe bağlı reddet',
        moreInfo: 'Gizlilik Politikası',
        legalInfo: 'Yasal Bildirim',
        privacy: 'Gizlilik ve Hukuk',
        necessaryTitle: 'Kesinlikle gerekli',
        necessaryHint: 'Uygulamanın çalışması için gerekli — her zaman aktif',
        necessaryStorage: 'Ayarlar ve tema tercihi (localStorage)',
        necessarySession: 'Giriş oturumu (yalnızca tarayıcı belleği)',
        necessaryOtp: 'Kimlik doğrulama için OTP kodu (e-postayla bir kez gönderilir)',
        historyDetail: 'Kullanım grafiği verileri (günlük nesiller)',
        historyScope: 'Hiçbir sunucuya gönderilmez — yalnızca tarayıcınızda',
        analyticsDetail: 'Anonim sayfa görüntüleme sayıları (IP x.x.x.0 olarak anonimleştirildi)',
        analyticsProcessor: 'DigitalOcean (EU) üzerindeki kendi n8n örneğimiz aracılığıyla işlendi'
    },

    ui: {
        save: 'Kaydet',
        cancel: 'İptal',
        reset: 'Sıfırla',
        export: 'Dışa aktar',
        import: 'İçe aktar',
        delete: 'Sil',
        edit: 'Düzenle',
        add: 'Ekle',
        remove: 'Kaldır',
        search: 'Ara',
        filter: 'Filtrele',
        sort: 'Sırala',
        refresh: 'Yenile',
        back: 'Geri',
        next: 'İleri',
        previous: 'Önceki',
        submit: 'Gönder',
        loading: 'Yükleniyor...',
        error: 'Hata',
        success: 'Başarılı',
        warning: 'Uyarı',
        info: 'Bilgi'
    }
};
