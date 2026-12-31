<script>
    // AuthorPage (Paket D der Blog-Neuaufstellung): Autorenseite für
    // Christopher Matt unter /author/christopher-matt/ (Englisch-only wie der
    // Blog). Inhalte und Foto-Referenz kommen aus src/data/author.ts (zentrale
    // Quelle). Statische Gegenstelle: generateAuthorShell() in
    // scripts/generate-static-routes.js (Person-JSON-LD für Crawler).
    import { onMount } from 'svelte';
    import { Link } from 'svelte-routing';
    import { setPageMeta } from '../../stores/seoStore';
    import PageLayout from '../Layout/PageLayout.svelte';
    import AuthorAvatar from '../UI/AuthorAvatar.svelte';
    import AuthorLinkedInLink from '../UI/AuthorLinkedInLink.svelte';
    import CtaBanner from './Shared/CtaBanner.svelte';
    import { AUTHOR } from '../../data/author';
    import { BLOG_CTA } from '../../data/blogCta';

    onMount(() => {
        setPageMeta({
            path: window.location.pathname,
            title: `${AUTHOR.name} - ${AUTHOR.jobTitle}`,
            description: AUTHOR.metaDescription
        });

        // Person + BreadcrumbList (JSON-LD) stehen im statischen Shell-HTML
        // (scripts/generate-static-routes.js über scripts/lib/schema.js).
    });
</script>

<!-- Intro wie /contact: Avatar (before-header), H1 = Name (+ LinkedIn-Icon), Unterzeile = Rolle.
     Bio folgt einmal im Inhalt, ohne Wiederholung von Name, Foto oder Bio. -->
<PageLayout>
    <div slot="before-header" class="flex justify-center">
        <AuthorAvatar />
    </div>

    <div slot="header" class="w-11/12 md:w-27 flex flex-wrap justify-center" role="banner">
        <h1 class="md:text-3xl text-xl font-semibold dark:text-white mb-2 text-center w-full">
            <AuthorLinkedInLink label={AUTHOR.name} />
        </h1>
        <p class="dark:text-gray-400 text-center w-full leading-relaxed text-gray">
            {AUTHOR.jobTitle}
        </p>
    </div>

    <article class="max-w-3xl mx-auto px-4 py-8">
        <!-- Breadcrumbs: Home > Author -->
        <nav aria-label="Breadcrumb" class="text-sm text-gray-600 dark:text-gray-300 mb-6">
            <Link to="/" class="hover:text-yellow-800 dark:hover:text-yellow-400">Home</Link>
            <span aria-hidden="true"> / </span>
            <span aria-current="page" class="text-gray-800 dark:text-gray-100">{AUTHOR.name}</span>
        </nav>

        {#each AUTHOR.bio as paragraph, itemIndex (itemIndex)}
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
                <AuthorLinkedInLink
                    label="LinkedIn profile"
                    extraClass="text-yellow-800 dark:text-yellow-400 hover:underline"
                />
            </p>
        </nav>

        <!-- Full-Width Illustrated CTA (single button centered) -->
        <div class="mt-10">
            <CtaBanner
                id="author-cta-heading"
                primaryLabel={BLOG_CTA.label}
                primaryEmoji={BLOG_CTA.emoji}
                primaryHref="/"
                secondaryLabel=""
                secondaryHref=""
                centered={true}
            />
        </div>
    </article>
</PageLayout>