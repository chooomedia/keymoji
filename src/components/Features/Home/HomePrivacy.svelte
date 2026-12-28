<script>
    import { Link } from 'svelte-routing';
    import HomeSection from './HomeSection.svelte';

    export let copy;
    export let lang = 'en';

    // Same URL pattern as ConsentModal.svelte (privacy route is language-prefixed).
    $: privacyUrl = lang === 'en' ? '/privacy' : `/${lang}/privacy`;
</script>

<HomeSection id="home-privacy-heading" heading={copy.heading} lead={copy.lead}>
    <ul class="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {#each copy.badges as badge}
            <li class="home-tile flex items-start gap-3">
                <span class="text-2xl flex-shrink-0" aria-hidden="true">{badge.icon}</span>
                <div>
                    <h3 class="text-sm font-semibold text-gray-900 dark:text-white">{badge.title}</h3>
                    <p class="mt-1 text-sm text-gray-700 dark:text-gray-300 leading-relaxed break-words">{badge.body}</p>
                </div>
            </li>
        {/each}
    </ul>
    <p class="mt-5 text-center">
        <Link
            to={privacyUrl}
            class="text-sm font-semibold underline text-yellow-800 dark:text-yellow-400 hover:text-yellow-900 dark:hover:text-yellow-300"
        >
            {copy.policyLabel}
        </Link>
    </p>
</HomeSection>
