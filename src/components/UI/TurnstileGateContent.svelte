<script>
    // Inhalt des Turnstile-Gate-Modals: Hinweistext mit Statusmeldung, Widget,
    // Abbrechen und Retry. Der Lifezyklus (Script-Load, render/remove, Theme)
    // sitzt in TurnstileWidget.svelte; hier geht es nur um den Modal-Contract:
    // Token -> settleVerification(token), Abbruch -> abortOpenGate().
    import TurnstileWidget from './TurnstileWidget.svelte';
    import Button from './Button.svelte';
    import { settleVerification, abortOpenGate, gateState } from '../../stores/turnstileGateStore';
    import { modalData } from '../../stores/modalStore';

    // Lesbare Namen der Gate-Aktionen (requestVerification('story' | 'contact' | 'account')).
    const ACTION_LABELS = { story: 'Story mode', contact: 'contact form', account: 'login code' };

    const FALLBACK_DESCRIPTION =
        'Please complete the quick verification to continue. This keeps automated submissions out.';

    /** Remount-Key für Retry nach Widget-Fehler. */
    let widgetKey = 0;
    let failed = false;

    $: description = $modalData?.content?.description || FALLBACK_DESCRIPTION;
    $: actionLabel = ACTION_LABELS[$gateState.action] || $gateState.action;
    $: statusText = actionLabel ? `for: ${actionLabel}` : 'verifying...';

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

<div class="turnstile-gate-content pb-4">
    {#if failed}
        <p class="text-sm text-yellow-700 dark:text-yellow-400 mb-4" role="status">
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
        <!-- Hinweistext mit Statusmeldung in Klammern (keine eigene Zeile mehr
             zwischen Widget und Button). -->
        <p class="text-sm text-gray-700 dark:text-gray-300 leading-relaxed mb-4" role="status" aria-live="polite">
            {description} <span class="text-gray-600 dark:text-gray-400">({statusText})</span>
        </p>
        <div class="mb-4">
            <TurnstileWidget
                key={widgetKey}
                label="Cloudflare Turnstile verification"
                on:token={handleToken}
                on:error={handleError}
            />
        </div>
        <Button variant="secondary" size="sm" fullWidth={true} on:click={handleCancel}>
            Cancel
        </Button>
    {/if}
</div>
