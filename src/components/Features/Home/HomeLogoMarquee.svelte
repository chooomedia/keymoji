<script>
    // Single-line logo marquee, moving left to right, of services that accepted
    // emoji passwords in published tests (src/data/emojiPasswordSites.ts).
    // A11y: real list for screen readers, duplicate track aria-hidden, pause
    // button (WCAG 2.2.2), no motion with prefers-reduced-motion.
    import HomeSection from './HomeSection.svelte';
    import { EMOJI_PASSWORD_SITES } from '../../../data/emojiPasswordSites';

    export let copy;

    let paused = false;
</script>

{#if EMOJI_PASSWORD_SITES.length > 0}
    <HomeSection id="home-providers-heading" heading={copy.heading} lead={copy.lead}>
        <div class="marquee relative overflow-hidden" class:paused>
            <div class="marquee-track flex w-max">
                {#each [0, 1] as copyIndex}
                    <ul
                        class="flex flex-shrink-0 items-center gap-12 pr-12"
                        aria-label={copyIndex === 0 ? copy.listLabel : undefined}
                        aria-hidden={copyIndex === 1 ? 'true' : undefined}
                    >
                        {#each EMOJI_PASSWORD_SITES as site}
                            <li class="flex-shrink-0">
                                {#if site.logo}
                                    <img
                                        src={site.logo}
                                        alt={copyIndex === 0 ? site.name : ''}
                                        class="h-8 w-auto"
                                        loading="lazy"
                                        decoding="async"
                                    />
                                {:else}
                                    <span class="text-lg md:text-xl font-semibold whitespace-nowrap text-gray-700 dark:text-gray-200">
                                        {site.name}
                                    </span>
                                {/if}
                            </li>
                        {/each}
                    </ul>
                {/each}
            </div>
        </div>
        <div class="mt-4 flex justify-center">
            <button
                type="button"
                class="pause-button text-xs font-semibold underline text-yellow-800 dark:text-yellow-400 hover:text-yellow-900 dark:hover:text-yellow-300"
                aria-pressed={paused}
                on:click={() => (paused = !paused)}
            >
                {paused ? copy.play : copy.pause}
            </button>
        </div>
    </HomeSection>
{/if}

<style>
    .marquee {
        -webkit-mask-image: linear-gradient(to right, transparent, #000 8%, #000 92%, transparent);
        mask-image: linear-gradient(to right, transparent, #000 8%, #000 92%, transparent);
    }

    /* Two identical lists: shifting from -50% to 0 moves the row left to right
       and loops seamlessly. */
    .marquee-track {
        animation: marquee-ltr 40s linear infinite;
    }

    .marquee:hover .marquee-track,
    .marquee:focus-within .marquee-track,
    .marquee.paused .marquee-track {
        animation-play-state: paused;
    }

    @keyframes marquee-ltr {
        from {
            transform: translateX(-50%);
        }
        to {
            transform: translateX(0);
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .marquee {
            overflow-x: auto;
            -webkit-mask-image: none;
            mask-image: none;
        }
        .marquee-track {
            animation: none;
        }
        /* Second copy only exists for the loop. */
        .marquee-track > :global(ul:last-child) {
            display: none;
        }
        .pause-button {
            display: none;
        }
    }
</style>
