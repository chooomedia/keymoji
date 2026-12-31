<script>
    // /extension/ hero: breadcrumb as eyebrow, the page's only H1, lead,
    // supported browsers and two CTAs on the left; real screenshots as slider
    // on the right.
    // Same width as the wide homepage sections (max-w-5xl).
    import { Link } from 'svelte-routing';
    import { currentLanguage } from '../../../stores/contentStore.js';
    import { localizedPath } from '../../../utils/sharedHelpers';
    import ExtensionScreenshotSlider from './ExtensionScreenshotSlider.svelte';

    export let data;

    $: browserLogos = (data.browsers || []).flatMap(browser => browser.logos || []);
    $: browserNames = formatList(browserLogos.map(logo => logo.name), $currentLanguage);

    function formatList(items, language) {
        try {
            return new Intl.ListFormat(language || 'en', { style: 'long', type: 'conjunction' }).format(items);
        } catch {
            return items.join(', ');
        }
    }
</script>

<section aria-labelledby="ext-hero-heading" class="w-full max-w-5xl mx-auto grid gap-8 md:gap-12 md:grid-cols-2 items-center text-left">
    <div class="min-w-0 space-y-5 md:transform md:-translate-y-16">
        <nav aria-label="Breadcrumb" class="text-sm text-gray-600 dark:text-gray-300">
            <Link to={localizedPath($currentLanguage, '/')} class="hover:text-yellow-800 dark:hover:text-yellow-400 underline">{data.hero.breadcrumbHome}</Link>
            <span aria-hidden="true"> / </span>
            <span aria-current="page" class="text-gray-800 dark:text-gray-100">{data.hero.heading}</span>
        </nav>

        <h1 id="ext-hero-heading" class="text-3xl md:text-5xl font-bold leading-tight break-words text-gray-900 dark:text-white">
            {data.hero.heading}
        </h1>

        <p class="text-base md:text-lg text-gray-700 dark:text-gray-200 leading-relaxed">{data.hero.lead}</p>

        <div class="flex items-center gap-3">
            <ul class="flex -space-x-2" aria-hidden="true">
                {#each browserLogos as logo (logo.name)}
                    <li class="browser-avatar">
                        <img src={logo.src} alt="" width="40" height="40" class="w-6 h-6" />
                    </li>
                {/each}
            </ul>
            <p class="text-sm text-gray-700 dark:text-gray-200">
                {data.hero.browsersLabel} {browserNames}
            </p>
        </div>

        <div class="flex flex-wrap gap-3">
            <a href="#ext-downloads-heading" class="hero-button hero-button-primary">
                <span aria-hidden="true">⬇️</span>
                {data.hero.downloadButton}
            </a>
            <Link to={localizedPath($currentLanguage, '/')} class="hero-button hero-button-secondary">
                <span aria-hidden="true" class="text-lg leading-none">🔑</span>
                {data.hero.webAppButton}
            </Link>
        </div>
    </div>

    <div class="min-w-0 md:transform md:-translate-y-5">
        <ExtensionScreenshotSlider
            slides={data.screenshotsSection.items}
            label={data.screenshotsSection.heading}
            initialSlide={2}
        />
    </div>
</section>

<style>
    .browser-avatar {
        width: 2.5rem;
        height: 2.5rem;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border-radius: 9999px;
        background: #ffffff;
        border: 2px solid #fefefa;
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
    }

    :global(.dark) .browser-avatar {
        border-color: #0e1e30;
    }
</style>
