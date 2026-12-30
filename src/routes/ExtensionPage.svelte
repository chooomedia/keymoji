<script>
    import { onDestroy } from 'svelte';
    import { currentLanguage } from '../stores/contentStore.js';
    import PageLayout from '../components/Layout/PageLayout.svelte';
    import ExtensionHero from '../components/Features/Extension/ExtensionHero.svelte';
    import ExtensionSections from '../components/Features/Extension/ExtensionSections.svelte';
    import baseData from '../data/extensionLanding.json';
    import { mergeExtensionLanding, toSwissGerman } from '../utils/extensionLandingI18n';

    // Title, description and keywords come from src/data/seoMeta.json
    // (pages.extension.<lang>) via SEO.svelte in the router, like every page.
    // English renders at once from the bundled source; other languages load
    // their text overlay (src/data/i18n/extension/<lang>.json) as a small
    // separate chunk. A failed load keeps the English text.
    let extensionData = baseData;
    let requestId = 0;
    let destroyed = false;

    function importOverlay(file) {
        return import(
            /* webpackChunkName: "extension-i18n-[request]" */ `../data/i18n/extension/${file}.json`
        ).then((module) => module.default || module);
    }

    // de-CH: German text with ß -> ss, same rule as
    // scripts/lib/extension-landing-i18n.js.
    async function loadOverlay(lang) {
        if (lang !== 'de-CH') return importOverlay(lang);
        return toSwissGerman(await importOverlay('de'));
    }

    async function applyLanguage(lang) {
        const id = ++requestId;
        let data = baseData;
        if (lang && lang !== 'en') {
            try {
                data = mergeExtensionLanding(baseData, await loadOverlay(lang));
            } catch (error) {
                console.warn('ExtensionPage: no translation for', lang, error);
            }
        }
        if (destroyed || id !== requestId) return;
        extensionData = data;
    }

    $: applyLanguage($currentLanguage || 'en');

    onDestroy(() => {
        destroyed = true;
    });
</script>

<PageLayout showContentWrapper={false}>
    <ExtensionHero slot="header" data={extensionData} />

    <ExtensionSections slot="after-content" data={extensionData} />
</PageLayout>
