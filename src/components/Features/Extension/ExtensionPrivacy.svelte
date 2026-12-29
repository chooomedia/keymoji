<script>
    import { Link } from 'svelte-routing';
    import HomeSection from '../Home/HomeSection.svelte';
    import { currentLanguage } from '../../../stores/contentStore.js';
    import { localizedPath } from '../../../utils/sharedHelpers';

    export let copy;
    export let items = [];
</script>

<HomeSection id="ext-privacy-heading" heading={copy.heading}>
    <ul class="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {#each items as item, itemIndex (itemIndex)}
            <li class="home-tile space-y-2">
                <h3 class="text-base font-semibold text-gray-900 dark:text-white">{item.title}</h3>
                <p class="text-sm text-gray-800 dark:text-gray-200 leading-relaxed">{item.body}</p>
            </li>
        {/each}
    </ul>
    <p class="mt-6 text-center">
        <Link
            to={localizedPath($currentLanguage, '/privacy/')}
            class="text-sm font-semibold underline text-yellow-800 dark:text-yellow-400 hover:text-yellow-900 dark:hover:text-yellow-300"
        >
            {copy.policyLabel}
        </Link>
    </p>
</HomeSection>
