<script>
    // Provider row from the extension's curated ruleset (single source of truth).
    // One color for logos and names: fill="currentColor" follows the text color
    // in light and dark mode. Brands without a free monochrome logo stay text.
    import HomeSection from './HomeSection.svelte';
    import providerRules from '../../../extension/data/providerRules.json';
    import { brandsForDomains } from '../../../data/providerBrands';
    import { PROVIDER_LOGOS } from '../../../data/providerLogos';

    export let copy;

    const domains = (providerRules.rules || []).map((rule) => rule.suffix).filter(Boolean);
    const brands = brandsForDomains(domains);
</script>

{#if brands.length > 0}
    <HomeSection id="home-providers-heading" heading={copy.heading} lead={copy.lead}>
        <ul
            aria-label={copy.listLabel}
            class="flex flex-wrap justify-center items-center gap-x-8 gap-y-4 text-lg md:text-xl font-semibold text-gray-700 dark:text-gray-200"
        >
            {#each brands as brand}
                <li class="flex items-center gap-2">
                    {#if brand.logo && PROVIDER_LOGOS[brand.logo]}
                        <svg
                            class="w-6 h-6 flex-shrink-0"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            aria-hidden="true"
                            focusable="false"
                        >
                            <path d={PROVIDER_LOGOS[brand.logo].path} />
                        </svg>
                    {/if}
                    <span>{brand.name}</span>
                </li>
            {/each}
        </ul>
    </HomeSection>
{/if}
