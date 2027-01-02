<script>
    // Download cards for the packaged extension zips. Files are built in CI
    // (scripts/package-extension.js --out build/downloads/extension); the
    // names are checked against the manifest by extension-packages.test.js.
    import HomeSection from '../Home/HomeSection.svelte';
    import ExternalLinkIcon from '../../UI/ExternalLinkIcon.svelte';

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

                {#if browser.storeUrl}
                    <a
                        href={browser.storeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        class="hero-button hero-button-primary w-full"
                    >
                        <span aria-hidden="true" class="text-lg leading-none">🦊</span>
                        <span>{copy.storeButtonLabel}</span>
                        <ExternalLinkIcon size="xs" />
                    </a>
                    <p class="text-center -mt-2">
                        <a
                            href={`${downloadPath}${browser.package}`}
                            download
                            class="text-xs font-medium underline text-gray-700 dark:text-gray-300 hover:text-yellow-800 dark:hover:text-yellow-400"
                        >
                            {copy.buttonLabel} ({browser.package})
                        </a>
                    </p>
                {:else}
                    <a
                        href={`${downloadPath}${browser.package}`}
                        download
                        class="hero-button hero-button-primary w-full"
                    >
                        <span aria-hidden="true" class="text-lg leading-none">⬇️</span>
                        {copy.buttonLabel}
                        <span class="sr-only">: {browser.package}</span>
                    </a>
                {/if}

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
