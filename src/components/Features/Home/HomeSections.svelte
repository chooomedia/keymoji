<script>
    // Wide homepage sections below the generator (outside PageLayout's narrow
    // content wrapper). Order follows the mockup of 28.12.2026.
    import { currentLanguage } from '../../../stores/contentStore.js';
    import { canPrompt, isInstalled, promptInstall } from '../../../stores/pwaInstallStore';
    import seoMeta from '../../../data/seoMeta.json';
    import { getHomeSectionsCopy } from '../../../data/homeSections';
    import HomeLogoMarquee from './HomeLogoMarquee.svelte';
    import HomeWalkthrough from './HomeWalkthrough.svelte';
    import HomePrivacy from './HomePrivacy.svelte';
    import HomeEditorialFaq from './HomeEditorialFaq.svelte';
    import CtaBanner from '../Shared/CtaBanner.svelte';
    import { localizedPath } from '../../../utils/sharedHelpers';

    const ENTROPY_CTA_LABELS = {
        en: 'Entropy Calculator',
        de: 'Entropie-Rechner',
        'de-CH': 'Entropie-Rechner',
        es: 'Calculadora de entropía',
        nl: 'Entropiecalculator',
        it: 'Calcolatore di entropia',
        fr: "Calculateur d'entropie",
        pl: 'Kalkulator entropii',
        ru: 'Калькулятор энтропии',
        tr: 'Entropi Hesaplayıcı',
        af: 'Entropie-rekenaar',
        ja: 'エントロピー計算機',
        ko: '엔트로피 계산기'
    };

    $: lang = $currentLanguage || 'en';
    $: copy = getHomeSectionsCopy(lang);
    $: entropyLabel = ENTROPY_CTA_LABELS[lang] || ENTROPY_CTA_LABELS.en;
    $: seoContent = (seoMeta.content && (seoMeta.content[lang] || seoMeta.content.en)) || null;
    $: faqItems = (seoContent && seoContent.faq) || [];
    $: showNativeInstall = $canPrompt && !$isInstalled;
</script>

<div class="w-full max-w-5xl mx-auto mt-0 md:mt-1 space-y-6">
    <HomeLogoMarquee copy={copy.providers} sectionClass="pt-1 pb-4 md:pt-1 md:pb-5" />
    <HomeWalkthrough copy={copy.walkthrough} {lang} />
    <HomePrivacy copy={copy.privacy} {lang} />
    <HomeEditorialFaq {faqItems} copy={copy.faq} authorCopy={copy.author} />
    <CtaBanner
        id="home-bottom-cta-heading"
        heading={copy.install.heading}
        body={copy.install.body}
        primaryAction={showNativeInstall ? promptInstall : null}
        primaryHref={localizedPath(lang, '/extension/')}
        primaryLabel={showNativeInstall ? copy.install.button : copy.walkthrough.linkLabel}
        primaryEmoji={showNativeInstall ? '📲' : '🧩'}
        secondaryHref={localizedPath(lang, '/entropy/')}
        secondaryLabel={entropyLabel}
        secondaryEmoji="🧮"
    />
</div>
