<!-- src/widgets/FooterInfo.svelte -->
<!-- Kompaktes globales Info-Tab direkt oben an #fixed-menu-nav angeheftet
     (12px Top-Radius wie rainbow-chip, 12px Konkav-Fillets unten links/rechts,
     z-10 damit ausfahrende Dialog-Menüs davor liegen). -->
<script>
    import { translations } from '../stores/contentStore.js';
    import { navigateToVersions } from '../utils/navigation';
    import { formatVersion } from '../utils/version';
    import UserCounter from '../components/Core/UserCounter.svelte';

    export let liftForRing = false;

    const currentVersionLabel = formatVersion(true);

    function navigateToVersion() {
        navigateToVersions(false);
    }
</script>

<footer
    class="footer-info-tab relative z-10 inline-flex flex-row items-center justify-center gap-x-1 px-2.5 py-1 md:py-0.5 text-micro leading-none text-gray-600 dark:text-gray-300 whitespace-nowrap select-none {liftForRing ? 'footer-info-tab-ring-offset' : ''}"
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

    <span class="px-0.5 flex-shrink-0" aria-hidden="true">·</span>

    <!-- User Counter -->
    <div class="flex items-center justify-center flex-shrink-0">
        <div class="inline-flex items-center whitespace-nowrap" role="status" aria-live="polite">
            <UserCounter />
            <span class="ml-1 whitespace-nowrap">Visits</span>
        </div>
    </div>
</footer>
