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

    $: authorCopy = getHomeSectionsCopy($currentLanguage).author;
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
        primaryHref={localizedPath($currentLanguage, '/')}
        secondaryLabel="Entropy Calculator"
        secondaryEmoji="🧮"
        secondaryHref="/entropy/"
    />
</div>
