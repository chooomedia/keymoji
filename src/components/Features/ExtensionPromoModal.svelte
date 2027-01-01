<script>
    import { onMount, onDestroy } from 'svelte';
    import { get } from 'svelte/store';
    import { navigate } from 'svelte-routing';
    import {
        showModalWithContent,
        closeModal,
        isModalVisible
    } from '../../stores/modalStore';
    import { currentLanguage } from '../../stores/contentStore.js';
    import { STORAGE_KEYS, storageHelpers } from '../../config/storage.js';
    import { consentStore, hasConsented } from '../../stores/consentStore.js';
    import { localizedPath } from '../../utils/sharedHelpers';

    const PROMO_DELAY_MS = 10000;
    const DISMISS_COOLDOWN_MS = 14 * 24 * 60 * 60 * 1000;
    const EXIT_INTENT_TOP_THRESHOLD_PX = 18;
    const OPEN_EXTENSION_PROMO_EVENT = 'keymoji:open-extension-promo';
    const SESSION_KEY = 'keymoji_extension_promo_seen_session';
    const PREVIEW_IMAGE_SRC = '/images/extension/keymoji-extension-preview.webp';

    let delayTimer = null;
    let consentUnsubscribe = null;
    let hasShown = false;
    let autoTimerStarted = false;

    const promoCopy = {
        en: {
            title: 'Create secure emoji passwords right inside the signup field.',
            eyebrow: 'Keymoji for your browser',
            body:
                'Generate locally inside password fields. Fast, masked by default, and inserted only when you click.',
            proof: 'No account. No tracking. Zero network calls.',
            primary: 'Explore Extension',
            imageAlt: 'Keymoji browser extension popover inside a password field showing an emoji password with Insert, New, and Copy buttons'
        },
        de: {
            title: 'Erstelle sichere Emoji-Passwörter direkt im Anmeldefeld.',
            eyebrow: 'Keymoji im Browser',
            body:
                'Lokal direkt im Passwortfeld erzeugen. Schnell, standardmäßig maskiert und nur nach deinem Klick eingefügt.',
            proof: 'Kein Account. Kein Tracking. Null Netzwerk-Aufrufe.',
            primary: 'Zur Extension',
            imageAlt: 'Keymoji Browser-Extension Popover direkt im Passwortfeld mit Emoji-Passwort und Insert-, New- sowie Copy-Buttons'
        },
        'de-CH': {
            title: 'Erstell sicheri Emoji-Passwörter direkt im Aamäldefäld.',
            eyebrow: 'Keymoji im Browser',
            body:
                'Lokal direkt im Passwortfäld erzüge. Schnäll, standardmässig maskiert und nume nach dim Klick iigfüegt.',
            proof: 'Kein Account. Kei Tracking. Null Netzwerk-Ufrüef.',
            primary: 'Zur Extension',
            imageAlt: 'Keymoji Browser-Extension Popover direkt im Passwortfäld mit Emoji-Passwort'
        },
        es: {
            title: 'Crea contraseñas emoji seguras sin salir del formulario.',
            eyebrow: 'Keymoji en tu navegador',
            body:
                'Genera localmente dentro de campos de contraseña. Rápido, oculto por defecto y solo con tu confirmación.',
            proof: 'Sin cuenta. Sin seguimiento. Cero envíos a servidores.',
            primary: 'Ver extensión',
            imageAlt: 'Vista previa de la extensión Keymoji en un campo de contraseña'
        },
        nl: {
            title: 'Maak veilige emoji-wachtwoorden direct in het aanmeldveld.',
            eyebrow: 'Keymoji in je browser',
            body:
                'Lokaal gegenereerd in wachtwoordvelden. Snel, standaard gemaskeerd en alleen na jouw klik ingevuld.',
            proof: 'Geen account. Geen tracking. Nul netwerkverzoeken.',
            primary: 'Bekijk extensie',
            imageAlt: 'Voorbeeld van de Keymoji browser-extensie in een wachtwoordveld'
        },
        it: {
            title: 'Crea password emoji sicure direttamente nel campo di accesso.',
            eyebrow: 'Keymoji nel browser',
            body:
                'Genera in locale nei campi password. Veloce, mascherata di default e inserita solo al tuo clic.',
            proof: 'Nessun account. Nessun tracking. Zero richieste di rete.',
            primary: 'Scopri estensione',
            imageAlt: 'Anteprima dell’estensione Keymoji in un campo password'
        },
        fr: {
            title: 'Créez des mots de passe emoji sécurisés directement dans le champ.',
            eyebrow: 'Keymoji dans votre navigateur',
            body:
                'Générez localement dans les champs de mot de passe. Rapide, masqué par défaut et inséré uniquement sur clic.',
            proof: 'Pas de compte. Pas de suivi. Zéro appel réseau.',
            primary: 'Voir l’extension',
            imageAlt: 'Aperçu de l’extension Keymoji dans un champ de mot de passe'
        },
        pl: {
            title: 'Twórz bezpieczne hasła emoji bez opuszczania formularza.',
            eyebrow: 'Keymoji w przeglądarce',
            body:
                'Generuj lokalnie w polach hasła. Szybko, domyślnie zamaskowane i wstawiane dopiero po kliknięciu.',
            proof: 'Bez konta. Bez śledzenia. Zero połączeń sieciowych.',
            primary: 'Zobacz rozszerzenie',
            imageAlt: 'Podgląd rozszerzenia Keymoji w polu hasła'
        },
        ru: {
            title: 'Создавайте безопасные emoji-пароли прямо в поле входа.',
            eyebrow: 'Keymoji в браузере',
            body:
                'Локальная генерация прямо в полях пароля. Быстро, скрыто по умолчанию и вставляется только по клику.',
            proof: 'Без аккаунта. Без трекинга. Ноль сетевых запросов.',
            primary: 'Открыть расширение',
            imageAlt: 'Предпросмотр расширения Keymoji в поле пароля'
        },
        tr: {
            title: 'Güvenli emoji parolaları kayıt alanından ayrılmadan oluştur.',
            eyebrow: 'Tarayıcıda Keymoji',
            body:
                'Parola alanlarında yerel olarak oluştur. Hızlı, varsayılan olarak gizli ve yalnızca tıklayınca eklenir.',
            proof: 'Hesap yok. Takip yok. Sıfır ağ isteği.',
            primary: 'Eklentiyi incele',
            imageAlt: 'Parola alanındaki Keymoji tarayıcı eklentisi önizlemesi'
        },
        af: {
            title: 'Skep veilige emoji-wagwoorde direk in die aanmeldveld.',
            eyebrow: 'Keymoji in jou blaaier',
            body:
                'Genereer plaaslik in wagwoordvelde. Vinnig, standaard gemasker en slegs ná jou klik ingevoeg.',
            proof: 'Geen rekening. Geen opsporing. Nul netwerkversoeke.',
            primary: 'Bekyk uitbreiding',
            imageAlt: 'Voorskou van die Keymoji-blaaieruitbreiding in ’n wagwoordveld'
        },
        ja: {
            title: '入力欄を離れずに安全な絵文字パスワードを作成。',
            eyebrow: 'ブラウザでKeymoji',
            body:
                'パスワード欄でローカル生成。高速、既定でマスク表示、クリック時のみ挿入されます。',
            proof: 'アカウント不要。トラッキングなし。外部通信ゼロ。',
            primary: '拡張機能を見る',
            imageAlt: 'パスワード欄内のKeymojiブラウザ拡張機能プレビュー'
        },
        ko: {
            title: '가입 입력란을 떠나지 않고 안전한 이모지 비밀번호를 만드세요.',
            eyebrow: '브라우저 속 Keymoji',
            body:
                '비밀번호 입력란에서 로컬로 생성합니다. 빠르고 기본 마스킹되며 클릭 시에만 입력됩니다.',
            proof: '계정 없음. 추적 없음. 네트워크 요청 없음.',
            primary: '확장 프로그램 보기',
            imageAlt: '비밀번호 입력란 안의 Keymoji 브라우저 확장 프로그램 미리보기'
        },
        tlh: {
            title: "mu' pegh DaqDaq Keymoji tIqawlaH.",
            eyebrow: 'BrowserDaq Keymoji',
            body:
                "Emoji mu' pegh DaqDaq chenmoH. DaqvamDaq, nom, SoH DIchmoHpu'DI' neH lan.",
            proof: "Account pagh. Tracking pagh. jabwI'Daq ngeHbe'.",
            primary: 'Extension yIlegh',
            imageAlt: 'Keymoji browser extension preview'
        },
        sjn: {
            title: 'Create secure emoji passwords right inside the signup field.',
            eyebrow: 'Keymoji for your browser',
            body:
                'Generate locally inside password fields. Fast, masked by default, and inserted only when you click.',
            proof: 'No account. No tracking. Zero network calls.',
            primary: 'Explore Extension',
            imageAlt: 'Keymoji browser extension popover inside a password field showing an emoji password'
        }
    };

    function getCopy() {
        return promoCopy[$currentLanguage] || promoCopy.en;
    }

    function hasRecentlySeenPromo() {
        const dismissed = storageHelpers.get(
            STORAGE_KEYS.EXTENSION_PROMO_DISMISSED,
            null
        );

        if (!dismissed?.timestamp) {
            return false;
        }

        return Date.now() - dismissed.timestamp < DISMISS_COOLDOWN_MS;
    }

    function markPromoSeen(reason) {
        storageHelpers.set(STORAGE_KEYS.EXTENSION_PROMO_DISMISSED, {
            timestamp: Date.now(),
            reason
        });
        sessionStorage.setItem(SESSION_KEY, 'true');
    }

    function shouldSkipPromo() {
        if (typeof window === 'undefined') {
            return true;
        }

        const path = window.location.pathname;
        const excludedPath =
            path.includes('/extension') ||
            path.includes('/account') ||
            path.includes('/contact') ||
            path.includes('/privacy') ||
            path.includes('/legal') ||
            path.includes('/impressum');

        return (
            excludedPath ||
            hasShown ||
            !hasConsented() ||
            get(isModalVisible) ||
            sessionStorage.getItem(SESSION_KEY) === 'true' ||
            hasRecentlySeenPromo()
        );
    }

    function openExtensionPage() {
        const targetPath = localizedPath(get(currentLanguage) || 'en', '/extension/');
        markPromoSeen('primary-cta');
        closeModal();
        navigate(targetPath);
        if (typeof window !== 'undefined') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }

    function showExtensionPromo(trigger, force = false) {
        if (!force && shouldSkipPromo()) {
            return;
        }

        if (force && get(isModalVisible)) {
            closeModal();
        }

        const copy = getCopy();
        hasShown = true;
        markPromoSeen(trigger);

        showModalWithContent(
            {
                html: `
                    <div style="display:grid;gap:12px;">
                        <p style="font-size:17px;line-height:1.28;font-weight:800;margin:0;color:inherit;">${copy.title}</p>
                        <p style="font-size:14px;line-height:1.45;margin:0;color:inherit;opacity:.82;">${copy.body}</p>
                        <div style="border-radius:1.25rem;overflow:hidden;border:1px solid rgba(255,255,255,0.12);background:#0e1e30;">
                            <img
                                src="${PREVIEW_IMAGE_SRC}"
                                alt="${copy.imageAlt}"
                                width="1040"
                                height="1140"
                                loading="eager"
                                decoding="async"
                                style="width:100%;aspect-ratio:1040/695;object-fit:cover;object-position:center bottom;display:block;"
                            />
                        </div>
                    </div>
                `
            },
            {
                title: copy.eyebrow,
                icon: '🔥',
                type: 'info',
                duration: null,
                proofText: copy.proof,
                primaryButton: {
                    text: copy.primary,
                    emoji: '🧩',
                    size: 'md',
                    action: openExtensionPage
                }
            }
        );
    }

    function startAutoPromoTimer() {
        if (autoTimerStarted || !hasConsented()) {
            return;
        }

        autoTimerStarted = true;
        delayTimer = setTimeout(() => {
            showExtensionPromo('10-second-delay');
        }, PROMO_DELAY_MS);
    }

    function handleOpenExtensionPromoEvent() {
        showExtensionPromo('header-announcement', true);
    }

    function handleMouseLeave(event) {
        if (
            event.clientY <= EXIT_INTENT_TOP_THRESHOLD_PX &&
            window.innerWidth >= 768 &&
            hasConsented()
        ) {
            showExtensionPromo('exit-intent');
        }
    }

    onMount(() => {
        startAutoPromoTimer();
        consentUnsubscribe = consentStore.subscribe(() => startAutoPromoTimer());
        window.addEventListener(OPEN_EXTENSION_PROMO_EVENT, handleOpenExtensionPromoEvent);
        document.addEventListener('mouseleave', handleMouseLeave);
    });

    onDestroy(() => {
        if (delayTimer) {
            clearTimeout(delayTimer);
            delayTimer = null;
        }

        if (consentUnsubscribe) {
            consentUnsubscribe();
            consentUnsubscribe = null;
        }

        window.removeEventListener(OPEN_EXTENSION_PROMO_EVENT, handleOpenExtensionPromoEvent);
        document.removeEventListener('mouseleave', handleMouseLeave);
    });
</script>
