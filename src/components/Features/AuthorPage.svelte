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
    import AuthorAvatar from '../UI/AuthorAvatar.svelte';
    import { AUTHOR } from '../../data/author';
    import { formatCanonicalUrl } from '../../utils/seo';

    onMount(() => {
        updateSeo({
            title: `${AUTHOR.name} - ${AUTHOR.jobTitle}`,
            description: AUTHOR.metaDescription,
            url: window.location.pathname,
            pageType: 'blog',
            canonical: formatCanonicalUrl(window.location.pathname)
        });

        // Person + BreadcrumbList (JSON-LD) stehen im statischen Shell-HTML
        // (scripts/generate-static-routes.js über scripts/lib/schema.js).
    });
</script>

<!-- Intro wie /contact: Avatar (before-header), H1 = Name, Unterzeile = Rolle.
     Bio folgt einmal im Inhalt, ohne Wiederholung von Name, Foto oder Bio. -->
<PageLayout pageTitle={AUTHOR.name} pageDescription={AUTHOR.jobTitle}>
    <div slot="before-header" class="flex justify-center">
        <AuthorAvatar />
    </div>

    <article class="max-w-3xl mx-auto px-4 py-8">
        <!-- Breadcrumbs: Home > Author -->
        <nav aria-label="Breadcrumb" class="text-sm text-gray-600 dark:text-gray-300 mb-6">
            <Link to="/" class="hover:text-yellow-800 dark:hover:text-yellow-400">Home</Link>
            <span aria-hidden="true"> / </span>
            <span aria-current="page" class="text-gray-800 dark:text-gray-100">{AUTHOR.name}</span>
        </nav>

        {#each AUTHOR.bio as paragraph}
            <p class="text-gray-800 dark:text-gray-200 leading-relaxed mb-4">{paragraph}</p>
        {/each}

        <!-- VertrauenSignale: Impressum, Blog, LinkedIn -->
        <nav aria-label="Author links" class="mt-8 space-y-2">
            <p>
                <Link to="/legal/" class="text-yellow-800 dark:text-yellow-400 hover:underline">Legal Notice (Impressum)</Link>
            </p>
            <p>
                <Link to="/blog/" class="text-yellow-800 dark:text-yellow-400 hover:underline">Read the blog</Link>
            </p>
            <p>
                <a
                    href={AUTHOR.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    class="text-yellow-800 dark:text-yellow-400 hover:underline"
                >
                    LinkedIn profile
                </a>
            </p>
        </nav>

        <!-- Generator-CTA mit sprechendem Ankertext -->
        <div class="mt-10 flex justify-center">
            <Link
                to="/"
                class="inline-flex w-full items-center justify-center gap-2 px-5 py-3 rounded-full bg-yellow-500 hover:bg-yellow-600 text-black font-semibold shadow-lg transition-colors focus:outline-none focus:ring-2 focus:ring-yellow-400"
            >
                <span aria-hidden="true">🔑</span>
                Generate a memorable emoji password
            </Link>
        </div>
    </article>
</PageLayout>