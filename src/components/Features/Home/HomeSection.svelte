<script>
    // Shared frame for the wide homepage sections: one h2, optional lead (above or below slot).
    export let id;
    export let heading;
    export let lead = '';
    export let leadPosition = 'top'; // 'top' | 'bottom'
    export let sectionClass = '';
</script>

<section aria-labelledby={id} class="home-section text-left {sectionClass}">
    <h2 {id} class="text-xl md:text-3xl font-semibold text-gray-900 dark:text-white text-center">
        {heading}
    </h2>
    {#if lead && leadPosition === 'top'}
        <p class="mt-2 text-sm md:text-base text-gray-700 dark:text-gray-300 text-center max-w-2xl mx-auto leading-relaxed">
            {lead}
        </p>
    {/if}
    <div class={leadPosition === 'bottom' ? 'mt-4' : 'mt-6'}>
        <slot />
    </div>
    {#if lead && leadPosition === 'bottom'}
        <p class="mt-4 text-sm md:text-base text-gray-700 dark:text-gray-300 text-center max-w-2xl mx-auto leading-relaxed">
            {lead}
        </p>
    {/if}
</section>
