<script>
    // Wide /extension/ sections below the demo (outside PageLayout's narrow
    // content wrapper), same frame as the homepage sections. Order follows
    // the approved mockup of 28.12.2026; provider marquee added 29.12.2026
    // directly before the downloads; real screenshots added 30.12.2026 as the
    // first section, right after the interactive demo.
    import { Link } from 'svelte-routing';
    import { getHomeSectionsCopy } from '../../../data/homeSections';
    import { currentLanguage } from '../../../stores/contentStore.js';
    import { localizedPath } from '../../../utils/sharedHelpers';
    import HomeEditorialFaq from '../Home/HomeEditorialFaq.svelte';
    import HomeLogoMarquee from '../Home/HomeLogoMarquee.svelte';
    import ExtensionDownloads from './ExtensionDownloads.svelte';
    import ExtensionFeatures from './ExtensionFeatures.svelte';
    import ExtensionPermissions from './ExtensionPermissions.svelte';
    import ExtensionPrivacy from './ExtensionPrivacy.svelte';
    import ExtensionScreenshots from './ExtensionScreenshots.svelte';

    export let data;

    $: authorCopy = getHomeSectionsCopy($currentLanguage).author;
</script>

<div class="w-full max-w-5xl mx-auto mt-6 space-y-6">
    <ExtensionScreenshots copy={data.screenshotsSection} />
    <HomeLogoMarquee id="ext-providers-heading" copy={data.providersSection} />
    <ExtensionDownloads copy={data.downloads} browsers={data.browsers} downloadPath={data.downloadPath} />
    <ExtensionFeatures copy={data.featuresSection} features={data.features} />
    <ExtensionPermissions copy={data.permissionsSection} permissions={data.permissions} />
    <ExtensionPrivacy copy={data.privacySection} items={data.privacyGuarantees} />
    <HomeEditorialFaq faqItems={data.faq} copy={data.faqSection} {authorCopy} />

    <section aria-labelledby="ext-cta-heading" class="home-card w-full md:w-27 mx-auto flex flex-col gap-4 text-left">
        <div class="space-y-1">
            <h2 id="ext-cta-heading" class="text-xl md:text-3xl font-semibold text-gray-900 dark:text-white">
                {data.cta.heading}
            </h2>
            <p class="text-sm text-gray-800 dark:text-gray-200 leading-relaxed">{data.cta.body}</p>
        </div>
        <Link
            to={localizedPath($currentLanguage, '/')}
            class="inline-flex w-full items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-yellow-500 hover:bg-yellow-600 text-black text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-yellow-400"
        >
            {data.cta.button}
        </Link>
    </section>
</div>
