<script>
    // PWA install CTA (mockup 28.12.2026, red box "Add to Browser").
    // Native install dialog where the browser offers one (Chromium), otherwise
    // the manual step for Safari on iOS/iPadOS/macOS or a generic hint.
    import { onMount } from 'svelte';
    import { canPrompt, isInstalled, detectPlatform, promptInstall } from '../../../stores/pwaInstallStore';

    export let copy;

    let platform = 'other';
    let hint = '';

    onMount(() => {
        platform = detectPlatform();
    });

    async function handleInstall() {
        if ($canPrompt) {
            const outcome = await promptInstall();
            hint = outcome === 'dismissed' ? copy.dismissed : outcome === 'unavailable' ? copy.fallbackHint : '';
            return;
        }
        hint = platform === 'ios' ? copy.iosHint : platform === 'mac-safari' ? copy.macSafariHint : copy.fallbackHint;
    }
</script>

<section
    aria-labelledby="home-install-heading"
    class="home-card w-full md:w-27 mx-auto flex flex-col gap-4 text-left"
>
    <div class="flex items-center gap-4">
        <img
            src="/images/keymoji-logo-11-2023-simple.png"
            alt=""
            width="56"
            height="56"
            loading="lazy"
            decoding="async"
            class="w-14 h-14 flex-shrink-0 rounded-2xl shadow-md"
        />
        <div class="space-y-1">
            <h2 id="home-install-heading" class="text-lg md:text-xl font-semibold text-gray-900 dark:text-white">
                {copy.heading}
            </h2>
            <p class="text-sm text-gray-800 dark:text-gray-200 leading-relaxed">{copy.body}</p>
        </div>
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
            <span aria-hidden="true">⬇️</span>
            {copy.button}
        </button>
        {#if hint}
            <p id="home-install-hint" class="text-sm text-gray-800 dark:text-gray-200 text-center leading-relaxed" role="status" aria-live="polite">
                {hint}
            </p>
        {/if}
    {/if}
</section>
