<script>
    // PWA install CTA (mockup 28.12.2026, red box "Add to Browser").
    // Native install dialog where the browser offers one (Chromium), otherwise
    // the manual step for Safari on iOS/iPadOS/macOS or a generic hint.
    // The top banner's install slide opens the same hint via OPEN_INSTALL_HELP_EVENT.
    import { onMount } from 'svelte';
    import {
        canPrompt,
        isInstalled,
        detectPlatform,
        promptInstall,
        OPEN_INSTALL_HELP_EVENT
    } from '../../../stores/pwaInstallStore';

    export let copy;

    let platform = 'other';
    let hint = '';
    let section;

    function manualHint() {
        return platform === 'ios' ? copy.iosHint : platform === 'mac-safari' ? copy.macSafariHint : copy.fallbackHint;
    }

    async function handleInstall() {
        if ($canPrompt) {
            const outcome = await promptInstall();
            hint = outcome === 'dismissed' ? copy.dismissed : outcome === 'unavailable' ? manualHint() : '';
            return;
        }
        hint = manualHint();
    }

    function openHelp() {
        hint = manualHint();
        if (!section) return;
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        section.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    }

    onMount(() => {
        platform = detectPlatform();
        window.addEventListener(OPEN_INSTALL_HELP_EVENT, openHelp);
        return () => window.removeEventListener(OPEN_INSTALL_HELP_EVENT, openHelp);
    });
</script>

<section
    bind:this={section}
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

    {#if $isInstalled}
        <p class="text-sm font-semibold text-gray-900 dark:text-white text-center" role="status">
            {copy.installed}
        </p>
    {:else}
        <button
            type="button"
            on:click={handleInstall}
            aria-describedby={hint ? 'home-install-hint' : undefined}
            class="inline-flex w-full items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-yellow-500 hover:bg-yellow-600 text-black text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-yellow-400"
        >
            <span aria-hidden="true">📲</span>
            {copy.button}
        </button>
        {#if hint}
            <p id="home-install-hint" class="text-sm text-gray-800 dark:text-gray-200 text-center leading-relaxed" role="status" aria-live="polite">
                {hint}
            </p>
        {/if}
    {/if}
</section>
