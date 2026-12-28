<script>
    import { onMount } from 'svelte';
    import { Link } from 'svelte-routing';
    import { updateSeo } from '../stores/seoStore';
    import PageLayout from '../components/Layout/PageLayout.svelte';
    import ExtensionFieldDemo from '../components/Features/Extension/ExtensionFieldDemo.svelte';
    import ExtensionSections from '../components/Features/Extension/ExtensionSections.svelte';
    import extensionData from '../data/extensionLanding.json';
    import { formatCanonicalUrl } from '../utils/seo';

    onMount(() => {
        updateSeo({
            title: extensionData.meta.title,
            description: extensionData.meta.description,
            keywords: extensionData.meta.keywords,
            url: window.location.pathname,
            pageType: 'extension',
            canonical: formatCanonicalUrl('/extension/')
        });
    });
</script>

<PageLayout
    pageTitle={extensionData.hero.heading}
    pageDescription={extensionData.hero.lead}
>
    <div class="space-y-4">
        <nav aria-label="Breadcrumb" class="text-sm text-gray-600 dark:text-gray-300 text-left">
            <Link to="/" class="hover:text-yellow-800 dark:hover:text-yellow-400">Home</Link>
            <span aria-hidden="true"> / </span>
            <span aria-current="page" class="text-gray-800 dark:text-gray-100">
                {extensionData.hero.heading}
            </span>
        </nav>

        <ExtensionFieldDemo
            copy={extensionData.demo}
            badges={extensionData.badges}
            version={extensionData.version}
        />
    </div>

    <ExtensionSections slot="after-content" data={extensionData} />
</PageLayout>
