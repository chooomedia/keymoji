<script context="module">
    // Modul-Scope (geteilt über alle Instanzen): genau ein api.js-Load und
    // eine fortlaufende Nummer für eindeutige Label-Ids.
    import { TURNSTILE_SCRIPT_URL } from '../../config/turnstile';

    let scriptPromise = null;
    let instanceCounter = 0;

    function loadScript() {
        if (scriptPromise) return scriptPromise;
        scriptPromise = new Promise((resolve, reject) => {
            if (typeof window !== 'undefined' && window.turnstile) {
                resolve(window.turnstile);
                return;
            }
            const script = document.createElement('script');
            script.src = TURNSTILE_SCRIPT_URL;
            script.async = true;
            script.defer = true;
            script.onload = () => resolve(window.turnstile);
            script.onerror = () => {
                // Bei Fehler zurücksetzen, damit eine spätere Instanz
                // erneut laden darf.
                scriptPromise = null;
                reject(new Error('Turnstile script failed to load'));
            };
            document.head.appendChild(script);
        });
        return scriptPromise;
    }
</script>

<script>
    // Cloudflare Turnstile Widget (explizites Rendering).
    //
    // Contract nach keymoji-backend/utils/turnstile.js: das Widget liefert
    // einen Token, den das Formular im Feld 'cf-turnstile-response' mitsendet.
    // Backend-Mode ist 'log': ein fehlender oder ungültiger Token wird nur
    // geloggt, nie abgelehnt. Deshalb darf das Formular auch bei Widget-
    // Fehler weiterhin abgeschickt werden - der Fehler wird sichtbar gemeldet
    // (role="status"), die Eingabe bleibt möglich.
    //
    // Lebenszyklus: Das Widget wird immer über turnstile.remove() abgebaut,
    // bevor sein Container-Div aus dem DOM fällt (Fehlerpfad, Theme-Wechsel,
    // Destroy). Sonst pollt das Turnstile-Script ins Leere und meldet
    // "Cannot find Widget". Render-Läufe sind serialisiert, damit ein
    // Theme-Wechsel während eines laufenden Renders nicht überlappt.
    import { onMount, onDestroy, createEventDispatcher } from 'svelte';
    import { darkMode } from 'stores/appStores';
    import { TURNSTILE_SITEKEY } from '../../config/turnstile';

    const dispatch = createEventDispatcher();

    /** aria-label des Widget-Bereichs. */
    export let label = 'Cloudflare Turnstile verification';

    const labelId = `turnstile-widget-label-${++instanceCounter}`;

    let container;
    let widgetId = null;
    let rendered = false;
    let failed = false;
    let errorMessage = '';
    let lastTheme = null;
    let renderChain = Promise.resolve();

    function removeWidget() {
        if (widgetId !== null && typeof window !== 'undefined' && window.turnstile) {
            try {
                window.turnstile.remove(widgetId);
            } catch (error) {
                // Widget bereits vom Browser entfernt: ignorieren.
            }
        }
        widgetId = null;
        rendered = false;
    }

    async function doRender() {
        if (!container) return;
        try {
            const turnstile = await loadScript();
            if (!container) return;
            removeWidget();
            widgetId = turnstile.render(container, {
                sitekey: TURNSTILE_SITEKEY,
                size: 'flexible',
                theme: $darkMode ? 'dark' : 'light',
                callback: token => dispatch('token', { token }),
                'expired-callback': () => dispatch('token', { token: '' }),
                'error-callback': () => {
                    // Container bald ersetzen: Widget erst sauber abbauen.
                    removeWidget();
                    failed = true;
                    errorMessage = 'Verification widget unavailable.';
                    dispatch('error', { message: errorMessage });
                },
                'timeout-callback': () => {
                    removeWidget();
                    failed = true;
                    errorMessage = 'Verification widget timed out.';
                    dispatch('error', { message: errorMessage });
                }
            });
            rendered = true;
            lastTheme = $darkMode;
        } catch (error) {
            // Script nicht ladbar (Netzwerk/Blocking): Formular bleibt nutzbar.
            failed = true;
            errorMessage = 'Verification widget could not be loaded.';
            dispatch('error', { message: errorMessage });
        }
    }

    // Serialisiert: jeder Lauf wartet auf den vorherigen und liest das dann
    // aktuelle Theme. Mehrere Theme-Wechsel hintereinander sind so harmlos.
    function renderWidget() {
        renderChain = renderChain.then(doRender, doRender);
        return renderChain;
    }

    onMount(renderWidget);

    onDestroy(() => {
        removeWidget();
    });

    // Theme-Wechsel: Turnstile kann das Theme nicht live ändern, also neu rendern.
    $: if (rendered && lastTheme !== $darkMode) {
        renderWidget();
    }
</script>

<div class="turnstile-card">
    {#if failed}
        <p class="turnstile-error text-sm text-yellow-700 dark:text-yellow-400" role="status">
            {errorMessage} The form can still be submitted.
        </p>
    {:else}
        <span class="sr-only" id={labelId}>{label}</span>
        <div class="turnstile-slot" bind:this={container} aria-labelledby={labelId}></div>
    {/if}
</div>

<style>
    /* Rahmenloser Container: Cloudflare Turnstile bringt seinen eigenen Rahmen
       mit; min-height hält die 65px-Widget-Höhe beim Laden stabil. */
    .turnstile-card {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        min-height: 65px;
    }
    @media (min-width: 768px) {
        .turnstile-card {
            min-height: 76px;
            padding-bottom: 4px;
        }
    }
    .turnstile-slot {
        display: flex;
        justify-content: center;
        width: 100%;
    }
    .turnstile-error {
        margin: 0;
    }
</style>