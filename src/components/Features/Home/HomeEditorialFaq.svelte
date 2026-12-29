<script>
    // Visible FAQ: questions/answers come from seoMeta.json so they match the
    // localized FAQPage JSON-LD (scripts/generate-static-routes.js).
    import HomeAuthorCard from './HomeAuthorCard.svelte';

    export let faqItems = [];
    export let copy;
    export let authorCopy;
</script>

{#if faqItems.length > 0}
    <section aria-labelledby="home-faq-heading" class="home-section text-left">
        <h2 id="home-faq-heading" class="text-xl md:text-3xl font-semibold text-gray-900 dark:text-white">
            {copy.heading}
        </h2>
        <div class="mt-6 grid gap-6 md:grid-cols-3">
            <div class="md:col-span-2 space-y-2">
                {#each faqItems as item, itemIndex (itemIndex)}
                    <details class="home-tile">
                        <summary class="text-sm font-semibold text-gray-900 dark:text-white cursor-pointer">
                            {item.question}
                        </summary>
                        <p class="mt-2 text-sm text-gray-700 dark:text-gray-200 leading-relaxed">
                            {item.answer}
                        </p>
                    </details>
                {/each}
            </div>
            <HomeAuthorCard copy={authorCopy} />
        </div>
    </section>
{/if}
