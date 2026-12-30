<script>
    // Plain-language table of every permission in the extension manifest
    // (src/extension/static/manifest.json), including the content script.
    import HomeSection from '../Home/HomeSection.svelte';

    export let copy;
    export let permissions = [];
</script>

<HomeSection id="ext-permissions-heading" heading={copy.heading} lead={copy.lead}>
    <div class="home-tile w-full max-w-3xl mx-auto overflow-x-auto">
        <table class="w-full text-left text-sm">
            <caption class="sr-only">{copy.heading}</caption>
            <thead>
                <tr class="text-xs uppercase tracking-wider text-gray-700 dark:text-gray-300">
                    <th scope="col" class="py-2 pr-4 font-semibold">{copy.nameLabel}</th>
                    <th scope="col" class="py-2 font-semibold">{copy.whyLabel}</th>
                </tr>
            </thead>
            <tbody>
                {#each permissions as permission, itemIndex (itemIndex)}
                    <tr class="border-t border-gray-200 dark:border-gray-700 align-top">
                        <th scope="row" class="py-3 pr-4 font-mono font-normal md:whitespace-nowrap text-yellow-800 dark:text-yellow-400">
                            {permission.name}
                        </th>
                        <td class="py-3 text-gray-800 dark:text-gray-200 leading-relaxed">{permission.why}</td>
                    </tr>
                {/each}
            </tbody>
        </table>
    </div>
</HomeSection>
