<script>
    // Shared frame for the wide homepage sections: one card, one h2, optional lead.
    export let id;
    export let heading;
    export let lead = '';
</script>

<section aria-labelledby={id} class="home-section text-left">
    <h2 {id} class="text-xl md:text-3xl font-semibold text-gray-900 dark:text-white text-center">
        {heading}
    </h2>
    {#if lead}
        <p class="mt-2 text-sm md:text-base text-gray-700 dark:text-gray-300 text-center max-w-2xl mx-auto leading-relaxed">
            {lead}
        </p>
    {/if}
    <div class="mt-6">
        <slot />
    </div>
</section>
