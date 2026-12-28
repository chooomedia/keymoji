<script>
    // Provider row from the extension's curated ruleset (single source of truth).
    // Plain domain names as text, no third-party logos.
    import HomeSection from './HomeSection.svelte';
    import providerRules from '../../../extension/data/providerRules.json';

    export let copy;

    const domains = (providerRules.rules || []).map((rule) => rule.suffix).filter(Boolean);
</script>

{#if domains.length > 0}
    <HomeSection id="home-providers-heading" heading={copy.heading} lead={copy.lead}>
        <ul
            aria-label={copy.listLabel}
            class="flex flex-wrap justify-center gap-x-6 gap-y-3 text-base md:text-lg font-semibold text-gray-800 dark:text-gray-100"
        >
            {#each domains as domain}
                <li>{domain}</li>
            {/each}
        </ul>
    </HomeSection>
{/if}
