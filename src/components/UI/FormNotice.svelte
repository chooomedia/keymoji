<script>
    // Status notice shown BELOW a form's inputs (e.g. Turnstile gate not completed).
    // Renders nothing when message is empty.
    export let message = '';
    export let id = undefined;
    // Extra spacing classes from the parent layout (e.g. 'mb-3').
    export let className = '';
</script>

{#if message}
    <p {id} class="text-sm text-yellow-800 dark:text-yellow-400 leading-relaxed {className}" role="status" aria-live="polite">
        {message}
    </p>
{/if}
