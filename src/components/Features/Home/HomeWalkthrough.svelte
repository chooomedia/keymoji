<script>
    // Extension walk-through: three steps stacked, each as wide as the main
    // content wrapper (md:w-27) and shifted a few pixels further right, so the
    // stack reads left to right like a path.
    import { Link } from 'svelte-routing';
    import HomeSection from './HomeSection.svelte';

    export let copy;
</script>

<HomeSection id="home-walkthrough-heading" heading={copy.heading} lead={copy.lead}>
    <ol class="flex flex-col items-center gap-3">
        {#each copy.steps as step, index}
            <li class="walk-step home-tile w-full md:w-27 flex items-start gap-4 text-left">
                <span class="text-3xl flex-shrink-0" aria-hidden="true">{step.icon}</span>
                <div class="space-y-1">
                    <h3 class="text-base font-semibold text-gray-900 dark:text-white">
                        <span class="text-yellow-800 dark:text-yellow-400">{index + 1}.</span>
                        {step.title}
                    </h3>
                    <p class="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{step.body}</p>
                </div>
            </li>
        {/each}
    </ol>
    <p class="mt-5 text-center">
        <Link
            to="/extension/"
            class="text-sm font-semibold underline text-yellow-800 dark:text-yellow-400 hover:text-yellow-900 dark:hover:text-yellow-300"
        >
            {copy.linkLabel}
        </Link>
    </p>
</HomeSection>

<style>
    /* Staggered offset: first step a bit left, last a bit right, centred overall. */
    .walk-step {
        --walk-shift: 6px;
        transition: transform 0.3s ease;
    }
    .walk-step:nth-child(1) {
        transform: translateX(calc(var(--walk-shift) * -1));
    }
    .walk-step:nth-child(3) {
        transform: translateX(var(--walk-shift));
    }
    /* Hover/focus: back to the centred base position (after the offsets, same
       specificity, so it wins). */
    .walk-step:hover,
    .walk-step:focus-within {
        transform: translateX(0);
    }
    @media (min-width: 768px) {
        .walk-step {
            --walk-shift: 18px;
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .walk-step {
            transition: none;
        }
    }
</style>
