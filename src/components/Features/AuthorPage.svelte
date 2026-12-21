<script>
    // AuthorPage (Paket D der Blog-Neuaufstellung): Autorenseite für
    // Christopher Matt unter /author/christopher-matt/ (Englisch-only wie der
    // Blog). Inhalte und Foto-Referenz kommen aus src/data/author.ts (zentrale
    // Quelle). Statische Gegenstelle: generateAuthorShell() in
    // scripts/generate-static-routes.js (Person-JSON-LD für Crawler).
    import { onMount } from 'svelte';
    import { Link } from 'svelte-routing';
    import { updateSeo } from '../../stores/seoStore';
    import PageLayout from '../Layout/PageLayout.svelte';
    import { AUTHOR, AUTHOR_PAGE_URL, AUTHOR_IMAGE_URL } from '../../data/author';
    import {
        generateBreadcrumbListStructuredData,
        formatCanonicalUrl,
        injectStructuredData
    } from '../../utils/seo';

    onMount(() => {
        updateSeo({
            title: `${AUTHOR.name} - ${AUTHOR.jobTitle}`,
            description: AUTHOR.bio[0],
            url: window.location.pathname,
            pageType: 'blog',
            canonical: formatCanonicalUrl(window.location.pathname)
        });

        // Person + BreadcrumbList als @graph (eine Injection, eine Quelle).
        injectStructuredData({
            '@context': 'https://schema.org',
            '@graph': [
                {
                    '@type': 'Person',
                    name: AUTHOR.name,
                    jobTitle: AUTHOR.jobTitle,
                    url: AUTHOR_PAGE_URL,
                    image: AUTHOR_IMAGE_URL,
                    sameAs: [...AUTHOR.sameAs],
                    worksFor: {
                        '@type': 'Organization',
                        name: 'Keymoji',
                        url: 'https://keymoji.wtf'
                    }
                },
                generateBreadcrumbListStructuredData([
                    { name: 'Home', url: 'https://keymoji.wtf/' },
                    { name: AUTHOR.name, url: AUTHOR_PAGE_URL }
                ])
            ]
        });
    });
</script>

<!-- pageTitle rendert die H1 über PageLayout. -->
<PageLayout pageTitle={AUTHOR.name} pageDescription={AUTHOR.bio[0]}>
    <article class="max-w-3xl mx-auto px-4 py-8">
        <!-- Breadcrumbs: Home > Author -->
        <nav aria-label="Breadcrumb" class="text-sm text-gray-500 dark:text-gray-400 mb-6">
            <Link to="/" class="hover:text-yellow-500">Home</Link>
            <span aria-hidden="true"> / </span>
            <span aria-current="page" class="text-gray-700 dark:text-gray-200">{AUTHOR.name}</span>
        </nav>

        <div class="flex items-center gap-4 mb-6">
            <!-- Echtes Foto (500x500 px); Maße explizit, damit kein Layout-Shift -->
            <img
                src={AUTHOR.image}
                alt={AUTHOR.imageAlt}
                width="500"
                height="500"
                class="w-24 h-24 rounded-full object-cover border-2 border-gray-200 dark:border-gray-700"
            />
            <div>
                <p class="text-lg font-semibold text-gray-900 dark:text-white">{AUTHOR.name}</p>
                <p class="text-sm text-gray-500 dark:text-gray-400">{AUTHOR.jobTitle}</p>
            </div>
        </div>

        {#each AUTHOR.bio as paragraph}
            <p class="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">{paragraph}</p>
        {/each}

        <!-- VertrauenSignale: Impressum, Blog, LinkedIn -->
        <nav aria-label="Author links" class="mt-8 space-y-2">
            <p>
                <Link to="/legal/" class="text-yellow-500 hover:underline">Legal Notice (Impressum)</Link>
            </p>
            <p>
                <Link to="/blog/" class="text-yellow-500 hover:underline">Read the blog</Link>
            </p>
            <p>
                <a
                    href={AUTHOR.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    class="text-yellow-500 hover:underline"
                >
                    LinkedIn profile
                </a>
            </p>
        </nav>

        <!-- Generator-CTA mit sprechendem Ankertext -->
        <div class="mt-10 p-6 rounded-lg bg-gray-50 dark:bg-gray-800">
            <p class="text-gray-700 dark:text-gray-300 mb-3">
                Try what I built:
            </p>
            <Link
                to="/"
                class="inline-block px-5 py-2.5 bg-yellow text-black rounded-full font-semibold hover:scale-105 transition-transform"
            >
                Generate a memorable emoji password
            </Link>
        </div>
    </article>
</PageLayout>