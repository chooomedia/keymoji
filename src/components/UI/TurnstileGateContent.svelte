<script>
    // Inhalt des Turnstile-Gate-Modals: Widget, Statusmeldung, Abbrechen und
    // Retry. Der Lifezyklus (Script-Load, render/remove, Theme) sitzt in
    // TurnstileWidget.svelte; hier geht es nur um den Modal-Contract:
    // Token -> settleVerification(token), Abbruch -> abortOpenGate().
    import TurnstileWidget from './TurnstileWidget.svelte';
    import Button from './Button.svelte';
    import { settleVerification, abortOpenGate, gateState } from '../../stores/turnstileGateStore';

    /** Remount-Key für Retry nach Widget-Fehler. */
    let widgetKey = 0;
    let failed = false;

    function handleToken(event) {
        // Token ist single-use und frisch: Modal zu, Formular läuft weiter.
        settleVerification(event.detail.token);
    }

    function handleError() {
        failed = true;
    }

    function handleRetry() {
        failed = false;
        widgetKey += 1;
    }

    function handleCancel() {
        abortOpenGate();
    }
</script>

<div class="turnstile-gate-content">
    {#if failed}
        <p class="text-sm text-yellow-700 dark:text-yellow-400 mb-3" role="status">
            Verification widget unavailable. You can retry, or cancel - the form
            will not be submitted without verification.
        </p>
        <div class="flex gap-3">
            <Button variant="secondary" size="sm" fullWidth={true} on:click={handleCancel}>
                Cancel
            </Button>
            <Button variant="primary" size="sm" fullWidth={true} on:click={handleRetry}>
                Retry
            </Button>
        </div>
    {:else}
        <div class="mb-3">
            <TurnstileWidget
                key={widgetKey}
                label="Cloudflare Turnstile verification"
                on:token={handleToken}
                on:error={handleError}
            />
        </div>
        <p class="text-xs text-gray-600 dark:text-gray-300 text-center mb-4" role="status">
            {$gateState.action ? `Verification for: ${$gateState.action}` : 'Verifying...'}
        </p>
        <Button variant="secondary" size="sm" fullWidth={true} on:click={handleCancel}>
            Cancel
        </Button>
    {/if}
</div>