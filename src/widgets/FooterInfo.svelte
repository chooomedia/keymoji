<!-- src/widgets/FooterInfo.svelte -->
<!-- Kompakte globale Fußzeile unterhalb von #fixed-menu-nav (zwischen Navigation und Viewport-Ende). -->
<script>
    import { translations } from '../stores/contentStore.js';
    import { navigateToVersions } from '../utils/navigation';
    import { formatVersion } from '../utils/version';
    import UserCounter from '../components/Core/UserCounter.svelte';

    const currentVersionLabel = formatVersion(true);

    function navigateToVersion() {
        navigateToVersions(false);
    }
</script>

<footer
    class="mt-1.5 px-2 flex flex-row items-center justify-center flex-wrap md:flex-nowrap gap-x-1 text-micro md:text-mini leading-none text-gray-500 dark:text-gray-400 whitespace-nowrap"
    aria-label="Site information"
>
    <!-- Version Information -->
    <div class="flex items-center justify-center flex-shrink-0">
        <button
            on:click={navigateToVersion}
            class="hover:text-yellow-600 dark:hover:text-yellow-400 focus:text-yellow-600 dark:focus:text-yellow-400 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-yellow-400 rounded px-1 whitespace-nowrap"
            type="button"
            aria-label={$translations?.footer?.versionHistory || 'View version history'}
            title={$translations?.footer?.versionHistory || 'View version history'}
        >
            {$translations?.header?.pageVersion || currentVersionLabel}
        </button>
    </div>

    <span class="px-0.5 md:px-1 flex-shrink-0" aria-hidden="true">·</span>

    <!-- User Counter -->
    <div class="flex items-center justify-center flex-shrink-0">
        <div class="inline-flex items-center whitespace-nowrap" role="status" aria-live="polite">
            <UserCounter />
            <span class="ml-1 whitespace-nowrap">Visits</span>
        </div>
    </div>
</footer>
