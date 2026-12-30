<script>
    // Download cards for the packaged extension zips. Files are built in CI
    // (scripts/package-extension.js --out build/downloads/extension); the
    // names are checked against the manifest by extension-packages.test.js.
    import HomeSection from '../Home/HomeSection.svelte';

    export let copy;
    export let browsers = [];
    export let downloadPath;
</script>

<HomeSection id="ext-downloads-heading" heading={copy.heading} lead={copy.lead}>
    <ul class="grid gap-4 md:grid-cols-2">
        {#each browsers as browser, itemIndex (itemIndex)}
            <li class="home-tile flex flex-col gap-4">
                <div class="flex items-center gap-3">
                    <ul class="flex gap-2" aria-label={browser.name}>
                        {#each browser.logos as logo, itemIndex (itemIndex)}
                            <li>
                                <img
                                    src={logo.src}
                                    alt={logo.name}
                                    width="40"
                                    height="40"
                                    loading="lazy"
                                    decoding="async"
                                    class="w-10 h-10 rounded-full"
                                />
                            </li>
                        {/each}
                    </ul>
                    <h3 class="text-base md:text-lg font-semibold text-gray-900 dark:text-white">
                        {browser.name}
                    </h3>
                </div>

                <p class="text-xs font-semibold text-yellow-800 dark:text-yellow-400">{browser.status}</p>

                <a
                    href={`${downloadPath}${browser.package}`}
                    download
                    class="inline-flex w-full items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-yellow-500 hover:bg-yellow-600 text-black text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-yellow-400"
                >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M12 3v12" />
                        <path d="m7 10 5 5 5-5" />
                        <path d="M5 21h14" />
                    </svg>
                    {copy.buttonLabel}
                    <span class="sr-only">: {browser.package}</span>
                </a>

                <div>
                    <p class="text-sm font-semibold text-gray-900 dark:text-white">{copy.stepsLabel}</p>
                    <ol class="mt-2 list-decimal pl-5 space-y-1 text-sm text-gray-800 dark:text-gray-200 leading-relaxed">
                        {#each browser.installSteps as step, itemIndex (itemIndex)}
                            <li>{step}</li>
                        {/each}
                    </ol>
                </div>

                <p class="mt-auto text-xs text-gray-700 dark:text-gray-300 leading-relaxed">{browser.note}</p>
            </li>
        {/each}
    </ul>
    <p class="mt-4 text-center">
        <a
            href={`${downloadPath}SHA256SUMS.txt`}
            class="text-sm font-semibold underline text-yellow-800 dark:text-yellow-400 hover:text-yellow-900 dark:hover:text-yellow-300"
        >
            {copy.checksumsLabel}
        </a>
    </p>
</HomeSection>
