<script>
    import { onMount } from 'svelte';
    import { Link } from 'svelte-routing';
    import { updateSeo } from '../stores/seoStore';
    import PageLayout from '../components/Layout/PageLayout.svelte';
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
    <article class="max-w-3xl mx-auto px-4 py-8 text-left space-y-8">
        <nav aria-label="Breadcrumb" class="text-sm text-gray-600 dark:text-gray-300">
            <Link to="/" class="hover:text-yellow-800 dark:hover:text-yellow-400">Home</Link>
            <span aria-hidden="true"> / </span>
            <span aria-current="page" class="text-gray-800 dark:text-gray-100">
                {extensionData.hero.heading}
            </span>
        </nav>

        <section class="p-6 rounded-2xl bg-gray-50 dark:bg-aubergine-900 border border-gray-200 dark:border-gray-700">
            <p class="text-xs font-semibold uppercase tracking-wider text-yellow-800 dark:text-yellow-400 mb-2">
                Manifest V3 · v{extensionData.version} · Local Only
            </p>
            <p class="text-gray-800 dark:text-gray-200 leading-relaxed">
                {extensionData.definition}
            </p>
        </section>

        <section aria-labelledby="ext-browsers-heading" class="space-y-4">
            <h2 id="ext-browsers-heading" class="text-xl font-bold text-gray-900 dark:text-white">
                Supported Browsers &amp; Packages
            </h2>
            <div class="grid gap-4 md:grid-cols-2">
                {#each extensionData.browsers as browser}
                    <div class="p-5 rounded-xl bg-white dark:bg-aubergine-900 border border-gray-200 dark:border-gray-700 space-y-2">
                        <h3 class="font-semibold text-gray-900 dark:text-white">
                            {browser.name}
                        </h3>
                        <p class="text-sm text-gray-700 dark:text-gray-200">
                            {browser.status}
                        </p>
                        <p class="text-xs font-mono text-gray-600 dark:text-gray-300 break-all">
                            {browser.package}
                        </p>
                        <p class="text-xs text-gray-700 dark:text-gray-300">
                            {browser.permissions}
                        </p>
                    </div>
                {/each}
            </div>
        </section>

        <section aria-labelledby="ext-features-heading" class="space-y-4">
            <h2 id="ext-features-heading" class="text-xl font-bold text-gray-900 dark:text-white">
                How It Works Inside Password Fields
            </h2>
            <div class="grid gap-4 md:grid-cols-2">
                {#each extensionData.features as feature}
                    <div class="p-5 rounded-xl bg-gray-50 dark:bg-aubergine-900 border border-gray-200 dark:border-gray-700 space-y-2">
                        <h3 class="font-semibold text-gray-900 dark:text-white">
                            {feature.title}
                        </h3>
                        <p class="text-sm text-gray-700 dark:text-gray-200 leading-relaxed">
                            {feature.description}
                        </p>
                    </div>
                {/each}
            </div>
        </section>

        <section aria-labelledby="ext-privacy-heading" class="space-y-3">
            <h2 id="ext-privacy-heading" class="text-xl font-bold text-gray-900 dark:text-white">
                Privacy &amp; Security Guarantees
            </h2>
            <ul class="list-disc pl-6 space-y-2 text-gray-800 dark:text-gray-200 text-sm leading-relaxed">
                {#each extensionData.privacyGuarantees as guarantee}
                    <li>{guarantee}</li>
                {/each}
            </ul>
        </section>

        <section aria-labelledby="ext-faq-heading" class="space-y-3">
            <h2 id="ext-faq-heading" class="text-xl font-bold text-gray-900 dark:text-white">
                Frequently Asked Questions
            </h2>
            <div class="space-y-2">
                {#each extensionData.faq as item}
                    <details class="p-4 rounded-xl bg-white dark:bg-aubergine-900 border border-gray-200 dark:border-gray-700">
                        <summary class="font-semibold text-gray-900 dark:text-white cursor-pointer">
                            {item.question}
                        </summary>
                        <p class="mt-2 text-sm text-gray-700 dark:text-gray-200 leading-relaxed">
                            {item.answer}
                        </p>
                    </details>
                {/each}
            </div>
        </section>

        <section class="p-6 rounded-2xl bg-white dark:bg-aubergine-900 border border-gray-200 dark:border-gray-700 flex flex-wrap items-center justify-between gap-4">
            <div class="space-y-1">
                <p class="font-semibold text-gray-900 dark:text-white">
                    Try Keymoji right in your browser
                </p>
                <p class="text-sm text-gray-700 dark:text-gray-200">
                    Read our guides on
                    <Link to="/blog/emoji-passwords/" class="text-yellow-800 dark:text-yellow-400 underline">emoji passwords</Link>,
                    <Link to="/blog/password-security/" class="text-yellow-800 dark:text-yellow-400 underline">password security</Link>,
                    or review the
                    <Link to="/privacy/" class="text-yellow-800 dark:text-yellow-400 underline">privacy policy</Link>.
                </p>
            </div>
            <Link
                to="/"
                class="inline-block px-5 py-2.5 bg-yellow-500 hover:bg-yellow-600 text-black rounded-full font-semibold hover:scale-105 transition-transform"
            >
                Open Web Generator
            </Link>
        </section>
    </article>
</PageLayout>
