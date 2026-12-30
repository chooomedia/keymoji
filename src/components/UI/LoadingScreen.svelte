<!-- src/components/UI/LoadingScreen.svelte -->
<!-- Phase 3 (22.12.2026): DER einzige Loading-Screen. Build-Zeit-SSR (siehe
     scripts/lib/loader-ssr.js) und Client-Render nutzen dieselbe Komponente:
     Loader-Zone oben, Fakten-Slot direkt darunter (Variante B), dadurch kein
     Layout-Sprung beim Handoff vom statischen Container zur App.
     Props: message/subMessage wie bisher; factsHtml füllt den Content-Slot
     (Build-Zeit: Fakten/FAQ bzw. Artikel-Liste); compact blendet den Slot aus
     (In-App-Navigation ohne Fakten). Debug-Monkey-Patching und Copy-Button
     sind entfallen (Phase 3): die Komponente tut eine Sache. -->
<script>
    export let message = 'Loading Keymoji...';
    export let subMessage = 'Preparing your secure emoji password generator';
    export let factsHtml = '';
    export let compact = false;
</script>

<div
    class="flex flex-col items-center min-h-screen bg-creme-50 dark:bg-aubergine-950 transition-colors duration-300 px-4 pt-12 pb-12"
    role="status"
    aria-live="polite"
    aria-label="Loading application..."
    aria-busy="true"
>
    <div id="preload-loader" class="text-center w-full max-w-md mx-auto pb-8">
        <!-- Keymoji Logo -->
        <div class="mb-6 flex justify-center">
            <img
                src="/images/keymoji-logo-11-2023-simple.png"
                alt="Keymoji Logo"
                class="w-24 h-24 md:w-32 md:h-32 animate-pulse opacity-90"
                loading="eager"
                width="96"
                height="96"
            />
        </div>

        <!-- Modern Simple Spinner. Kein border-t-{color}: Tailwind 2.2.19
             kennt Seiten-Borderfarben nicht (borderColor-Plugin registriert
             nur border); die Tokens waren tote Klassen und nie gerendert
             (Befund 22.12.2026, Regressionstest unten). -->
        <div class="flex justify-center mb-4">
            <div class="w-12 h-12 border-4 border-yellow-200 dark:border-yellow-900 rounded-full animate-spin"></div>
        </div>

        <!-- Loading Text -->
        <p class="text-lg md:text-xl font-medium text-gray-800 dark:text-gray-200 mb-2">
            {message}
        </p>
        <p class="text-sm text-gray-600 dark:text-gray-400">
            {subMessage}
        </p>
    </div>

    {#if !compact}
        <!-- Content-Slot: Fakten/FAQ (Build-Zeit aus src/utils/seoFacts.js) oder
             Artikel-Liste; Styles über #preload-content in src/index.css. Der
             Slot bleibt auch leer sichtbar im Markup stehen (generate-blog-
             static.js befüllt ihn per Regex), :empty blendet ihn aus. -->
        <!-- eslint-disable-next-line svelte/no-at-html-tags -- factsHtml wird im Repo erzeugt -->
        <div id="preload-content">{@html factsHtml}</div>
    {/if}
</div>