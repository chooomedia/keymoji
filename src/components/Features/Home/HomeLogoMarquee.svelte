<script>
    // Single-line logo marquee, moving left to right, of services that accepted
    // emoji passwords in published tests (src/data/emojiPasswordSites.ts).
    // A11y: real list for screen readers, duplicate track aria-hidden, pauses on
    // hover/focus, no motion with prefers-reduced-motion.
    import HomeSection from './HomeSection.svelte';
    import { EMOJI_PASSWORD_SITES } from '../../../data/emojiPasswordSites';

    export let copy;
    // Heading id, unique per page (homepage and /extension/ both use this).
    export let id = 'home-providers-heading';
    export let sectionClass = '';
</script>

{#if EMOJI_PASSWORD_SITES.length > 0}
    <HomeSection {id} heading={copy.heading} lead={copy.lead} leadPosition="bottom" {sectionClass}>
        <div class="marquee relative overflow-hidden">
            <div class="marquee-track flex w-max">
                {#each [0, 1] as copyIndex (copyIndex)}
                    <ul
                        class="flex flex-shrink-0 items-center gap-12 pr-12"
                        aria-label={copyIndex === 0 ? copy.listLabel : undefined}
                        aria-hidden={copyIndex === 1 ? 'true' : undefined}
                    >
                        {#each EMOJI_PASSWORD_SITES as site, itemIndex (itemIndex)}
                            <li class="flex-shrink-0">
                                {#if site.logo}
                                    <img
                                        src={site.logo}
                                        alt={copyIndex === 0 ? site.name : ''}
                                        width="56"
                                        height="56"
                                        class="w-14 h-14 rounded-full"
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
    .marquee:focus-within .marquee-track {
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
    }
</style>
