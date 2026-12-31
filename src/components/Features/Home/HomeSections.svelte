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

    $: lang = $currentLanguage || 'en';
    $: copy = getHomeSectionsCopy(lang);
    $: seoContent = (seoMeta.content && (seoMeta.content[lang] || seoMeta.content.en)) || null;
    $: faqItems = (seoContent && seoContent.faq) || [];
    $: showNativeInstall = $canPrompt && !$isInstalled;
</script>

<div class="w-full max-w-5xl mx-auto mt-6 space-y-6">
    <HomeLogoMarquee copy={copy.providers} />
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
        secondaryHref="/entropy/"
        secondaryLabel="Entropy Calculator"
        secondaryEmoji="🧮"
    />
</div>
