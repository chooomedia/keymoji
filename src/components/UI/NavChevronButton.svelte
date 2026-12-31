<!-- src/components/UI/NavChevronButton.svelte -->
<!-- Shared 56x56 circular chevron navigation button used consistently across
     Blog pagination, Blog post prev/next, and the /extension/ screenshot slider. -->
<script>
    export let direction = 'prev'; // 'prev' | 'next'
    export let disabled = false;
    export let ariaLabel = '';
    export let title = '';
    export let extraClass = '';

    $: fallbackLabel = direction === 'prev' ? 'Previous' : 'Next';
    $: finalAriaLabel = ariaLabel || fallbackLabel;
    $: chevronPath =
        direction === 'prev'
            ? 'M15 19l-7-7 7-7'
            : 'M9 5l7 7-7 7';
</script>

<button
    type="button"
    {disabled}
    on:click
    class="nav-chevron-btn {extraClass}"
    aria-label={finalAriaLabel}
    aria-disabled={disabled ? 'true' : undefined}
    title={title || finalAriaLabel}
>
    <svg
        class="w-6 h-6"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
    >
        <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d={chevronPath}
        />
    </svg>
</button>
