<script>
    // PWA install CTA (mockup 28.12.2026, red box "Add to Browser").
    // Shown only where the browser offers its install API and the app is not
    // installed yet; the button opens the native install dialog.
    import { canPrompt, isInstalled, promptInstall } from '../../../stores/pwaInstallStore';

    export let copy;
</script>

{#if $canPrompt && !$isInstalled}
    <section
        id="home-install"
        aria-labelledby="home-install-heading"
        class="home-card w-full md:w-27 mx-auto flex flex-col gap-4 text-left"
    >
        <div class="space-y-1">
            <h2 id="home-install-heading" class="text-xl md:text-3xl font-semibold text-gray-900 dark:text-white">
                {copy.heading}
            </h2>
            <p class="text-sm text-gray-800 dark:text-gray-200 leading-relaxed">{copy.body}</p>
        </div>
        <button
            type="button"
            on:click={promptInstall}
            class="inline-flex w-full items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-yellow-500 hover:bg-yellow-600 text-black text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-yellow-400"
        >
            <span aria-hidden="true">📲</span>
            {copy.button}
        </button>
    </section>
{/if}
