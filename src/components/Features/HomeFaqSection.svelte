<script>
    import { Link } from 'svelte-routing';
    import { currentLanguage } from '../../stores/contentStore.js';
    import seoMeta from '../../data/seoMeta.json';

    const SECTION_COPY = {
        en: {
            showcaseEyebrow: 'Local Web App + MV3 Extension',
            extBannerTitle: 'Browser Extension for Chrome & Firefox',
            extBannerBody:
                'Masked dots by default (click to reveal), automatic hyphenated passphrase fallback, zero network calls.',
            extBannerCta: 'Explore extension',
            evolutionHeading: 'Evolution of Passwords',
            evolutionSteps: [
                {
                    step: '01 · Classic ASCII',
                    title: 'Hard to remember, easy to reuse',
                    body: 'Short symbol rules push people into predictable patterns and password reuse across accounts.'
                },
                {
                    step: '02 · Passphrases & 2FA',
                    title: 'Longer secrets with second factors',
                    body: 'Multi-word passphrases and passkeys cut phishing and brute-force risk dramatically.',
                    href: '/blog/passkeys-2fa/',
                    linkLabel: 'Passkeys & 2FA guide'
                },
                {
                    step: '03 · Emoji + Local Fallback',
                    title: 'Visual recall, automatic ASCII safety net',
                    body: 'Emoji sequences expand the character set; where sites restrict Unicode, Keymoji switches to hyphenated ASCII passphrases locally.',
                    href: '/blog/emoji-passwords/',
                    linkLabel: 'Emoji passwords guide'
                }
            ],
            privacyHeading: 'Privacy & Compliance',
            privacyCards: [
                {
                    title: 'Client-Side Web Crypto',
                    body: 'Every random Keymoji and passphrase is generated locally with crypto.getRandomValues — never stored or logged.'
                },
                {
                    title: 'Zero-Network Extension',
                    body: '0 host_permissions, 0 web_accessible_resources, closed Shadow DOM, and zero outbound requests.',
                    href: '/extension/',
                    linkLabel: 'Inspect extension details'
                },
                {
                    title: 'Swiss revDSG & GDPR',
                    body: 'Built in Switzerland. Optional 7-digit email OTP is only used for web settings — never required to generate passwords.',
                    href: '/privacy/',
                    linkLabel: 'Privacy policy'
                }
            ],
            faqHeading: 'Frequently Asked Questions'
        },
        de: {
            showcaseEyebrow: 'Lokale Web-App + MV3-Extension',
            extBannerTitle: 'Browser-Extension für Chrome & Firefox',
            extBannerBody:
                'Standardmäßig als Punkte maskiert (Klick zum Anzeigen), automatischer ASCII-Passphrase-Fallback, 0 Netzwerkaufrufe.',
            extBannerCta: 'Extension ansehen',
            evolutionHeading: 'Evolution der Passwörter',
            evolutionSteps: [
                {
                    step: '01 · Klassisches ASCII',
                    title: 'Schwer merkbar, oft wiederverwendet',
                    body: 'Kurze Sonderzeichen-Regeln führen zu vorhersehbaren Mustern und Mehrfachverwendung.'
                },
                {
                    step: '02 · Passphrasen & 2FA',
                    title: 'Längere Geheimnisse mit zweitem Faktor',
                    body: 'Mehrwort-Passphrasen und Passkeys senken Phishing- und Brute-Force-Risiken deutlich.',
                    href: '/blog/passkeys-2fa/',
                    linkLabel: 'Passkeys & 2FA Ratgeber'
                },
                {
                    step: '03 · Emoji + Lokaler Fallback',
                    title: 'Bildhafte Merkbarkeit mit ASCII-Fallback',
                    body: 'Emoji-Sequenzen vergrößern den Zeichensatz; lehnt eine Seite Unicode ab, wechselt Keymoji lokal zur ASCII-Passphrase.',
                    href: '/blog/emoji-passwords/',
                    linkLabel: 'Emoji-Passwörter erklärt'
                }
            ],
            privacyHeading: 'Datenschutz & Compliance',
            privacyCards: [
                {
                    title: 'Client-seitiges Web Crypto',
                    body: 'Jedes zufällige Keymoji entsteht lokal per crypto.getRandomValues — ohne Speicherung oder Server-Logs.'
                },
                {
                    title: 'Zero-Network-Extension',
                    body: '0 host_permissions, 0 web_accessible_resources, geschlossenes Shadow DOM und 0 Netzwerkaufrufe.',
                    href: '/extension/',
                    linkLabel: 'Extension-Details ansehen'
                },
                {
                    title: 'DSGVO & Schweizer revDSG',
                    body: 'Entwickelt in der Schweiz. Optionales 7-stelliges E-Mail-OTP nur für Web-Einstellungen — nie Pflicht.',
                    href: '/privacy/',
                    linkLabel: 'Datenschutzerklärung'
                }
            ],
            faqHeading: 'Häufige Fragen'
        },
        'de-CH': {
            showcaseEyebrow: 'Lokale Web-App + MV3-Extension (Schweiz)',
            extBannerTitle: 'Browser-Extension für Chrome & Firefox',
            extBannerBody:
                'Standardmässig als Punkte maskiert (Klick zum Anzeigen), automatischer ASCII-Passphrase-Fallback, 0 Netzwerkaufrufe.',
            extBannerCta: 'Extension ansehen',
            evolutionHeading: 'Evolution der Passwörter',
            evolutionSteps: [
                {
                    step: '01 · Klassisches ASCII',
                    title: 'Schwer merkbar, oft wiederverwendet',
                    body: 'Kurze Sonderzeichen-Regeln führen zu vorhersehbaren Mustern und Mehrfachverwendung.'
                },
                {
                    step: '02 · Passphrasen & 2FA',
                    title: 'Längere Geheimnisse mit zweitem Faktor',
                    body: 'Mehrwort-Passphrasen und Passkeys senken Phishing- und Brute-Force-Risiken deutlich.',
                    href: '/blog/passkeys-2fa/',
                    linkLabel: 'Passkeys & 2FA Ratgeber'
                },
                {
                    step: '03 · Emoji + Lokaler Fallback',
                    title: 'Bildhafte Merkbarkeit mit ASCII-Fallback',
                    body: 'Emoji-Sequenzen vergrössern den Zeichensatz; lehnt eine Website Unicode ab, wechselt Keymoji lokal zur ASCII-Passphrase.',
                    href: '/blog/emoji-passwords/',
                    linkLabel: 'Emoji-Passwörter erklärt'
                }
            ],
            privacyHeading: 'Datenschutz & Compliance (Schweiz)',
            privacyCards: [
                {
                    title: 'Client-seitiges Web Crypto',
                    body: 'Jedes zufällige Keymoji entsteht lokal per crypto.getRandomValues — ohne Speicherung oder Server-Logs.'
                },
                {
                    title: 'Zero-Network-Extension',
                    body: '0 host_permissions, 0 web_accessible_resources, geschlossenes Shadow DOM und 0 Netzwerkaufrufe.',
                    href: '/extension/',
                    linkLabel: 'Extension-Details ansehen'
                },
                {
                    title: 'Schweizer revDSG & DSGVO',
                    body: 'Entwickelt in der Schweiz. Optionales 7-stelliges E-Mail-OTP nur für Web-Einstellungen — nie Pflicht.',
                    href: '/de-CH/privacy/',
                    linkLabel: 'Datenschutzerklärung'
                }
            ],
            faqHeading: 'Häufige Fragen'
        }
    };

    $: langKey = $currentLanguage || 'en';
    $: localizedContent =
        (seoMeta.content && (seoMeta.content[langKey] || seoMeta.content.en)) || null;
    $: faqItems = (localizedContent && localizedContent.faq) || [];
    $: copy = SECTION_COPY[langKey] || SECTION_COPY.en;
</script>

{#if localizedContent}
    <section
        aria-labelledby="home-faq-heading"
        class="w-full max-w-2xl mx-auto mt-10 mb-6 px-4 text-left space-y-6"
    >
        <!-- 1. Animated Logo / Mark Showcase + Extension CTA -->
        <div class="p-5 rounded-2xl bg-gray-50 dark:bg-aubergine-900 border border-gray-200 dark:border-gray-700 space-y-4">
            <div class="flex items-start gap-4">
                <div class="km-mark-shell flex-shrink-0 w-12 h-12 rounded-2xl bg-white dark:bg-aubergine-800 border border-gray-200 dark:border-gray-700 flex items-center justify-center shadow-sm">
                    <svg
                        class="km-mark-svg w-9 h-9"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 600 600"
                        aria-hidden="true"
                        focusable="false"
                    >
                        <path fill="#f4ab25" d="M529.5 329.5C477.3 418.4 403.6 482.7 308.5 522.5 220.2 523.8 151 488.4 101 416.5 63 353.1 57 286.8 83 217.5 115 145.9 169.1 100.7 245.5 82c78.8-16 149.1 1.3 211 52 57.2 52.8 81.5 118 73 195.5Z" />
                        <path fill="#090501" d="M375.5 136.5c41.6-2.9 71.1 14.5 88.5 52l4.5 15c1.3 9.3 1.3 18.7 0 28-8.7 44.9-35.7 71.1-81 78.5-16.8 1.3-32.8-1.7-48-9-4.7-5.7-3.6-9.9 3.5-12.5 41.4 17.1 75.4 7.8 102-28 15.3-27.1 15.3-54.1 0-81-18.5-24.5-43-34.3-73.5-29.5-34.9 9-55.7 31.2-62.5 66.5-1.4 12.1-.2 23.9 3.5 35.5-2.6 7.1-6.8 8.2-12.5 3.5-9.6-32.4-3.9-61.7 17-88 13-14.4 28.8-24.1 47.5-29 3.9-.1 7.6-.8 11-2Z" />
                        <circle cx="402" cy="204" r="24" fill="#0a0501" />
                        <circle cx="402" cy="204" r="13" fill="#f3aa25" />
                        <path fill="#010000" d="M191.5 178.5c15-.5 29.6 1.4 44 5.5 9.1 7.3 12.3 16.8 9.5 28.5-6 15.4-17.2 21.6-33.5 18.5-13-6.2-19.4-16.7-19-31.5-10.4-.4-20.8.2-31 2-8.8-3.3-10.1-8.5-4-15.5 11.2-3.8 22.5-6.3 34-7.5Z" />
                        <path fill="#070401" d="M292.5 367.5h-29v34l-3 4.5-31 .5-.5 27-5.5 4.5h-54l-4-4.5c-.3-18 0-36 1-54 37.4-36.3 74.8-72.8 112-109.5 3.8-2 7-1.2 9.5 2.5.7 2 .7 4 0 6-36.4 35.8-72.8 71.4-109 107-.5 13.3-.7 26.7-.5 40h38l1-29.5 33-1.5.5-36 3.5-3.5 35-1 10.5-10.5 1-30 3.5-3.5h19c4.9 3.2 5.2 6.8 1 11l-11 1.5-.5 26c-6.4 6.9-13.2 13.2-20.5 19Z" />
                        <path fill="#010000" d="M383.5 391.5c6.7-1.3 10.7 1.4 12 8-2.1 15.9-10.5 27.1-25 33.5-18.9 6-38.2 8-58 6l-20-2c-6.5-5.7-5.9-10.5 2-14.5 19.7-1.1 39.4-2.9 59-5.5 7.4-1.6 14.1-4.8 20-9.5 3.8-5.1 7.1-10.4 10-16Z" />
                    </svg>
                </div>
                <div class="space-y-1">
                    <p class="text-xs font-semibold uppercase tracking-wider text-yellow-800 dark:text-yellow-400">
                        {copy.showcaseEyebrow}
                    </p>
                    <p class="text-sm text-gray-800 dark:text-gray-200 leading-relaxed">
                        {localizedContent.homeIntro}
                    </p>
                </div>
            </div>

            <div class="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                <div class="space-y-0.5">
                    <p class="text-xs font-semibold text-gray-900 dark:text-white">
                        {copy.extBannerTitle}
                    </p>
                    <p class="text-xs text-gray-600 dark:text-gray-300">
                        {copy.extBannerBody}
                    </p>
                </div>
                <Link
                    to="/extension/"
                    class="inline-flex items-center px-3.5 py-1.5 rounded-full bg-yellow-500 hover:bg-yellow-600 text-black text-xs font-semibold transition-colors"
                >
                    {copy.extBannerCta}
                </Link>
            </div>
        </div>

        <!-- 2. Evolution of Passwords -->
        <div class="space-y-3" aria-labelledby="home-evolution-heading">
            <h2
                id="home-evolution-heading"
                class="text-base font-bold text-gray-900 dark:text-white"
            >
                {copy.evolutionHeading}
            </h2>
            <div class="grid gap-3">
                {#each copy.evolutionSteps as step}
                    <div class="p-4 rounded-xl bg-white dark:bg-aubergine-900 border border-gray-200 dark:border-gray-700 space-y-1.5">
                        <p class="text-xs font-semibold text-yellow-800 dark:text-yellow-400">
                            {step.step}
                        </p>
                        <h3 class="text-sm font-semibold text-gray-900 dark:text-white">
                            {step.title}
                        </h3>
                        <p class="text-xs text-gray-700 dark:text-gray-200 leading-relaxed">
                            {step.body}
                        </p>
                        {#if step.href}
                            <p class="pt-1">
                                <Link
                                    to={step.href}
                                    class="text-xs font-semibold text-yellow-800 dark:text-yellow-400 hover:underline"
                                >
                                    {step.linkLabel}
                                </Link>
                            </p>
                        {/if}
                    </div>
                {/each}
            </div>
        </div>

        <!-- 3. Privacy & Compliance -->
        <div class="space-y-3" aria-labelledby="home-privacy-heading">
            <h2
                id="home-privacy-heading"
                class="text-base font-bold text-gray-900 dark:text-white"
            >
                {copy.privacyHeading}
            </h2>
            <div class="grid gap-3">
                {#each copy.privacyCards as card}
                    <div class="p-4 rounded-xl bg-gray-50 dark:bg-aubergine-900 border border-gray-200 dark:border-gray-700 space-y-1.5">
                        <h3 class="text-sm font-semibold text-gray-900 dark:text-white">
                            {card.title}
                        </h3>
                        <p class="text-xs text-gray-700 dark:text-gray-200 leading-relaxed break-words">
                            {card.body}
                        </p>
                        {#if card.href}
                            <p class="pt-1">
                                <Link
                                    to={card.href}
                                    class="text-xs font-semibold text-yellow-800 dark:text-yellow-400 hover:underline"
                                >
                                    {card.linkLabel}
                                </Link>
                            </p>
                        {/if}
                    </div>
                {/each}
            </div>
        </div>

        <!-- 4. FAQ Accordions (1:1 synced with seoMeta.content[lang].faq & FAQPage JSON-LD) -->
        {#if faqItems.length > 0}
            <div class="space-y-2">
                <h2
                    id="home-faq-heading"
                    class="text-base font-bold text-gray-900 dark:text-white"
                >
                    {copy.faqHeading}
                </h2>
                {#each faqItems as item}
                    <details class="p-3.5 rounded-xl bg-white dark:bg-aubergine-900 border border-gray-200 dark:border-gray-700">
                        <summary class="text-sm font-semibold text-gray-900 dark:text-white cursor-pointer">
                            {item.question}
                        </summary>
                        <p class="mt-2 text-sm text-gray-700 dark:text-gray-200 leading-relaxed">
                            {item.answer}
                        </p>
                    </details>
                {/each}
            </div>
        {/if}
    </section>
{/if}

<style>
    .km-mark-svg {
        animation: km-mark-float 4.5s ease-in-out infinite;
    }
    @keyframes km-mark-float {
        0%, 100% {
            transform: translateY(0) scale(1);
        }
        50% {
            transform: translateY(-2px) scale(1.04);
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .km-mark-svg {
            animation: none;
        }
    }
</style>
