<script>
    // Wide /extension/ sections below the demo (outside PageLayout's narrow
    // content wrapper), same frame as the homepage sections. Order follows
    // the approved mockup of 28.12.2026; provider marquee added 29.12.2026
    // directly before the downloads. Screenshots live in the hero slider
    // (ExtensionHero.svelte) since 30.12.2026.
    import { getHomeSectionsCopy } from '../../../data/homeSections';
    import { currentLanguage } from '../../../stores/contentStore.js';
    import { localizedPath } from '../../../utils/sharedHelpers';
    import HomeEditorialFaq from '../Home/HomeEditorialFaq.svelte';
    import HomeLogoMarquee from '../Home/HomeLogoMarquee.svelte';
    import CtaBanner from '../Shared/CtaBanner.svelte';
    import ExtensionDownloads from './ExtensionDownloads.svelte';
    import ExtensionFeatures from './ExtensionFeatures.svelte';
    import ExtensionPermissions from './ExtensionPermissions.svelte';
    import ExtensionPrivacy from './ExtensionPrivacy.svelte';

    export let data;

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
    $: authorCopy = getHomeSectionsCopy(lang).author;
    $: entropyLabel = ENTROPY_CTA_LABELS[lang] || ENTROPY_CTA_LABELS.en;
</script>

<div class="w-full max-w-5xl mx-auto mt-6 space-y-6">
    <HomeLogoMarquee id="ext-providers-heading" copy={data.providersSection} />
    <ExtensionDownloads copy={data.downloads} browsers={data.browsers} downloadPath={data.downloadPath} />
    <ExtensionFeatures copy={data.featuresSection} features={data.features} />
    <ExtensionPermissions copy={data.permissionsSection} permissions={data.permissions} />
    <ExtensionPrivacy copy={data.privacySection} items={data.privacyGuarantees} />
    <HomeEditorialFaq faqItems={data.faq} copy={data.faqSection} {authorCopy} />

    <CtaBanner
        id="ext-cta-heading"
        heading={data.cta.heading}
        body={data.cta.body}
        primaryLabel={data.cta.button}
        primaryEmoji="🔑"
        primaryHref={localizedPath(lang, '/')}
        secondaryLabel={entropyLabel}
        secondaryEmoji="🧮"
        secondaryHref={localizedPath(lang, '/entropy/')}
    />
</div>
