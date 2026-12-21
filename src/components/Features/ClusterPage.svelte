<script>
    // ClusterPage: Pillar-Seite eines Themen-Clusters (Paket C der
    // Blog-Neuaufstellung). Der Blog ist Englisch-only; Inhalte kommen aus
    // src/data/blogPillars.ts (Entwürfe mit Quellen-Platzhaltern bis zur
    // Freigabe). Statische Gegenstelle: scripts/generate-static-routes.js
    // erzeugt dieselbe Seite als Shell für Crawler.
    import { onMount } from 'svelte';
    import { Link } from 'svelte-routing';
    import { updateSeo } from '../../stores/seoStore';
    import PageLayout from '../Layout/PageLayout.svelte';
    import { blogPillarData } from '../../data/blogPillars';
    import { pillarUrl } from '../../data/blogCategories';
    import {
        generateBreadcrumbListStructuredData,
        formatCanonicalUrl,
        injectStructuredData
    } from '../../utils/seo';

    export let slug;

    $: pillar = blogPillarData[slug] || null;
    $: otherPillars = Object.values(blogPillarData).filter((p) => p.slug !== slug);

    onMount(() => {
        if (!pillar) return;
        const canonicalUrl = formatCanonicalUrl(window.location.pathname);
        updateSeo({
            title: pillar.title,
            description: pillar.description,
            url: window.location.pathname,
            pageType: 'blog',
            canonical: canonicalUrl,
            // HOTFIX (21.12.2026): [SOURCE: ...]-Platzhalter in den Pillar-
            // Inhalten (src/data/blogPillars.ts). Runtime noindex, bis die
            // Quellen ersetzt und die Inhalte freigegeben sind.
            noindex: true
        });

        // BreadcrumbList: Home > Blog > Pillar (gleiche Hierarchie wie in
        // der statischen Shell und in den Artikel-Shells).
        const breadcrumbs = generateBreadcrumbListStructuredData([
            { name: 'Home', url: 'https://keymoji.wtf/' },
            { name: 'Blog', url: 'https://keymoji.wtf/blog/' },
            { name: pillar.title, url: `https://keymoji.wtf${pillarUrl({ pillarSlug: slug })}` }
        ]);
        injectStructuredData({
            '@context': 'https://schema.org',
            '@graph': [breadcrumbs]
        });
    });
</script>

<!-- pageTitle rendert die H1 über PageLayout; updateSeo setzt Title/Description. -->
<PageLayout
    pageTitle={pillar ? pillar.title : 'Blog'}
    pageDescription={pillar ? pillar.description : ''}
>
    {#if !pillar}
        <div class="flex flex-col items-center justify-center py-12 text-center">
            <p class="text-gray-500 dark:text-gray-400 mb-4">This page does not exist.</p>
            <Link to="/blog/" class="text-yellow-500 hover:underline">Back to the blog</Link>
        </div>
    {:else}
        <article class="max-w-3xl mx-auto px-4 py-8">
            <!-- Sichtbare Breadcrumbs: Home > Blog > Pillar -->
            <nav aria-label="Breadcrumb" class="text-sm text-gray-500 dark:text-gray-400 mb-6">
                <Link to="/" class="hover:text-yellow-500">Home</Link>
                <span aria-hidden="true"> / </span>
                <Link to="/blog/" class="hover:text-yellow-500">Blog</Link>
                <span aria-hidden="true"> / </span>
                <span aria-current="page" class="text-gray-700 dark:text-gray-200">{pillar.title}</span>
            </nav>

            {#each pillar.intro as paragraph}
                <p class="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">{paragraph}</p>
            {/each}

            {#each pillar.sections as section}
                <section class="mt-8">
                    <h2 class="text-2xl font-semibold text-gray-900 dark:text-white mb-3">
                        {section.heading}
                    </h2>
                    {#each section.paragraphs as paragraph}
                        <p class="text-gray-700 dark:text-gray-300 leading-relaxed mb-3">{paragraph}</p>
                    {/each}
                    {#if section.sources && section.sources.length > 0}
                        <p class="text-sm text-gray-500 dark:text-gray-400 mt-2">
                            Sources: {section.sources.join(', ')}
                        </p>
                    {/if}
                </section>
            {/each}

            <!-- Generator-CTA mit sprechendem Ankertext (seo-cluster-Regel) -->
            <div class="mt-10 p-6 rounded-lg bg-gray-50 dark:bg-gray-800">
                <p class="text-gray-700 dark:text-gray-300 mb-3">
                    Ready to put this into practice?
                </p>
                <Link
                    to="/"
                    class="inline-block px-5 py-2.5 bg-yellow text-black rounded-full font-semibold hover:scale-105 transition-transform"
                >
                    Generate a memorable emoji password
                </Link>
            </div>

            <!-- Weitere Cluster (interne Verlinkung, keine Waisen) -->
            <nav aria-label="More topics" class="mt-10">
                <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-3">More topics</h2>
                <ul class="space-y-2">
                    {#each otherPillars as other}
                        <li>
                            <Link to={pillarUrl({ pillarSlug: other.slug })} class="text-yellow-500 hover:underline">
                                {other.title}
                            </Link>
                        </li>
                    {/each}
                </ul>
                <p class="mt-4">
                    <Link to="/blog/" class="text-gray-500 dark:text-gray-400 hover:text-yellow-500">All articles</Link>
                </p>
            </nav>
        </article>
    {/if}
</PageLayout>