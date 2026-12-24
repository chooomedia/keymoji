<script>
    // Cloudflare Turnstile Widget (explizites Rendering).
    //
    // Contract nach keymoji-backend/utils/turnstile.js: das Widget liefert
    // einen Token, den das Formular im Feld 'cf-turnstile-response' mitsendet.
    // Backend-Mode ist 'log': ein fehlender oder ungültiger Token wird nur
    // geloggt, nie abgelehnt. Deshalb darf das Formular auch bei Widget-
    // Fehler weiterhin abgeschickt werden - der Fehler wird sichtbar gemeldet
    // (role="status"), die Eingabe bleibt möglich.
    import { onMount, onDestroy, createEventDispatcher } from 'svelte';
    import { darkMode } from 'stores/appStores';
    import { TURNSTILE_SITEKEY, TURNSTILE_SCRIPT_URL } from '../../config/turnstile';

    const dispatch = createEventDispatcher();

    /** aria-label des Widget-Bereichs. */
    export let label = 'Cloudflare Turnstile verification';

    /** Einzelnes Script-Objekt für alle Instanzen (api.js ist global). */
    let scriptPromise = null;
    let container;
    let widgetId = null;
    let rendered = false;
    let failed = false;
    let errorMessage = '';
    let lastTheme = null;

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
            script.onerror = () => reject(new Error('Turnstile script failed to load'));
            document.head.appendChild(script);
        });
        return scriptPromise;
    }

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

    async function renderWidget() {
        if (!container) return;
        try {
            const turnstile = await loadScript();
            if (!container) return;
            removeWidget();
            widgetId = turnstile.render(container, {
                sitekey: TURNSTILE_SITEKEY,
                theme: $darkMode ? 'dark' : 'light',
                callback: token => dispatch('token', { token }),
                'expired-callback': () => dispatch('token', { token: '' }),
                'error-callback': () => {
                    failed = true;
                    errorMessage = 'Verification widget unavailable.';
                    dispatch('error', { message: errorMessage });
                },
                'timeout-callback': () => {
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

    onMount(renderWidget);

    onDestroy(() => {
        removeWidget();
    });

    // Theme-Wechsel: Turnstile kann das Theme nicht live ändern, also neu rendern.
    $: if (rendered && lastTheme !== $darkMode) {
        renderWidget();
    }
</script>

<div class="turnstile-widget" aria-live="polite">
    {#if failed}
        <p class="turnstile-error text-sm text-yellow-700 dark:text-yellow-400" role="status">
            {errorMessage} The form can still be submitted.
        </p>
    {:else}
        <span class="sr-only" id="turnstile-widget-label">{label}</span>
        <div bind:this={container} aria-labelledby="turnstile-widget-label"></div>
    {/if}
</div>

<style>
    .turnstile-widget {
        min-height: 65px;
    }
    .turnstile-error {
        margin: 0;
    }
</style>