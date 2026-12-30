<!-- src/components/ServiceWorkerHandler.svelte -->
<script>
    // Update prompt for the service worker (src/utils/serviceWorker.ts).
    // Renders nothing until a new version is installed and waiting; the page
    // reloads only after the user clicks the button.
    import { content } from '../stores/contentStore.js';
    import { applyServiceWorkerUpdate, updateReady } from '../utils/serviceWorker';

    let dismissed = false;

    $: copy = $content?.serviceWorker || {};
    $: message = copy.updateAvailable || 'A new version is available!';
    $: reloadLabel = copy.reloadButton || 'Reload';
    $: dismissLabel = copy.dismissButton || 'Dismiss';
</script>

{#if $updateReady && !dismissed}
    <div class="fixed inset-x-0 bottom-24 md:bottom-28 z-50 flex justify-center px-4 pointer-events-none">
    <div
        role="status"
        aria-live="polite"
        class="pointer-events-auto flex items-center gap-3 px-4 py-2 rounded-full bg-aubergine-900 text-white text-sm shadow-xl border-2 border-yellow-400"
    >
        <span>{message}</span>
        <button
            type="button"
            class="px-3 py-1 rounded-full bg-yellow-500 hover:bg-yellow-600 text-black font-semibold focus:outline-none focus:ring-2 focus:ring-yellow-300"
            on:click={() => applyServiceWorkerUpdate($updateReady)}
        >
            {reloadLabel}
        </button>
        <button
            type="button"
            class="px-2 text-white text-opacity-80 hover:text-opacity-100 focus:outline-none focus:ring-2 focus:ring-yellow-300 rounded-full"
            aria-label={dismissLabel}
            on:click={() => (dismissed = true)}
        >
            <span aria-hidden="true">✕</span>
        </button>
    </div>
    </div>
{/if}
