<script>
    // Screenshot slider for the /extension/ hero. CSS scroll snap does the
    // sliding (touch, trackpad, keyboard on the focused track); the round
    // buttons and dots only scroll to a slide. No autoplay (WCAG 2.2.2).
    // Images: scripts/generate-extension-store-assets.js, 1040x1140 WebP.
    import { onMount } from 'svelte';

    export let slides = [];
    export let label = 'Screenshots';
    // Slide shown first (0-based); clamped to the available slides.
    export let initialSlide = 0;

    const IMAGE_WIDTH = 1040;
    const IMAGE_HEIGHT = 1140;

    let track;
    let current = 0;

    function scrollToSlide(index, animate = true) {
        if (!track) return;
        const target = Math.max(0, Math.min(slides.length - 1, index));
        const smooth = animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        track.scrollTo({ left: target * track.clientWidth, behavior: smooth ? 'smooth' : 'auto' });
    }

    function updateCurrent() {
        if (!track || !track.clientWidth) return;
        current = Math.round(track.scrollLeft / track.clientWidth);
    }

    onMount(() => {
        scrollToSlide(initialSlide, false);
        updateCurrent();
    });
</script>

{#if slides.length}
    <div class="w-full" role="region" aria-roledescription="carousel" aria-label={label}>
        <div class="slider-stage relative">
            <div
                bind:this={track}
                on:scroll={updateCurrent}
                class="slider-track flex overflow-x-auto rounded-card"
                aria-label={label}
            >
                {#each slides as slide, slideIndex (slideIndex)}
                    <figure
                        class="slider-slide flex-shrink-0 w-full flex flex-col items-center gap-2.5"
                        role="group"
                        aria-roledescription="slide"
                        aria-label="{slideIndex + 1} / {slides.length}"
                    >
                        <img
                            src={slide.image}
                            alt={slide.alt}
                            width={IMAGE_WIDTH}
                            height={IMAGE_HEIGHT}
                            loading={slideIndex === initialSlide ? 'eager' : 'lazy'}
                            decoding="async"
                            class="slider-media w-full h-auto rounded-card"
                        />
                        <figcaption class="px-2 text-sm text-gray-800 dark:text-gray-200 leading-relaxed text-center">
                            {slide.caption}
                        </figcaption>
                    </figure>
                {/each}
            </div>

            {#if slides.length > 1}
                <button
                    type="button"
                    class="slider-button slider-button-prev"
                    aria-label="Previous"
                    disabled={current === 0}
                    on:click={() => scrollToSlide(current - 1)}
                >
                    <span aria-hidden="true">←</span>
                </button>
                <button
                    type="button"
                    class="slider-button slider-button-next"
                    aria-label="Next"
                    disabled={current === slides.length - 1}
                    on:click={() => scrollToSlide(current + 1)}
                >
                    <span aria-hidden="true">→</span>
                </button>
            {/if}
        </div>

        {#if slides.length > 1}
            <div class="slider-controls flex items-center justify-center">
                <ol class="flex items-center gap-2">
                    {#each slides as _slide, dotIndex (dotIndex)}
                        <li>
                            <button
                                type="button"
                                class="slider-dot {dotIndex === current ? 'slider-dot-active' : ''}"
                                aria-label="{dotIndex + 1} / {slides.length}"
                                aria-current={dotIndex === current ? 'true' : undefined}
                                on:click={() => scrollToSlide(dotIndex)}
                            ></button>
                        </li>
                    {/each}
                </ol>
            </div>
        {/if}
    </div>
{/if}

<style>
    .slider-track {
        scroll-snap-type: x mandatory;
        scrollbar-width: none;
    }

    .slider-track::-webkit-scrollbar {
        display: none;
    }

    .slider-track:focus-visible {
        outline: 2px solid #facc15;
        outline-offset: 4px;
    }

    .slider-slide {
        scroll-snap-align: center;
    }

    /* Desktop: ~9% smaller hero image so the 56px slider controls align
       between FixedMenu and the desktop Donation button. */
    @media (min-width: 768px) {
        .slider-media {
            width: 91%;
            margin-left: auto;
            margin-right: auto;
        }
    }

    .slider-controls {
        position: relative;
        z-index: 10;
        margin-top: 0.25rem;
    }

    .slider-button {
        position: absolute;
        top: 44%;
        z-index: 20;
        width: 3.5rem;
        height: 3.5rem;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        border-radius: 9999px;
        background: #ffffff;
        color: #111827;
        font-size: 1.25rem;
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.22);
        transform: translateY(-50%);
        transition: transform 150ms ease, box-shadow 150ms ease;
    }

    .slider-button-prev {
        left: 0.5rem;
    }

    .slider-button-next {
        right: 0.5rem;
    }

    .slider-button:hover:not(:disabled) {
        transform: translateY(-50%) scale(1.06);
    }

    /* Desktop: half on / half off the left and right edges of the 91% image. */
    @media (min-width: 768px) {
        .slider-button-prev {
            left: 4.5%;
            transform: translate(-50%, -50%);
        }

        .slider-button-next {
            right: 4.5%;
            transform: translate(50%, -50%);
        }

        .slider-button-prev:hover:not(:disabled) {
            transform: translate(-50%, -50%) scale(1.06);
        }

        .slider-button-next:hover:not(:disabled) {
            transform: translate(50%, -50%) scale(1.06);
        }
    }

    .slider-button:focus-visible {
        outline: 2px solid #facc15;
        outline-offset: 2px;
    }

    .slider-button:disabled {
        opacity: 0.4;
        cursor: not-allowed;
    }

    :global(.dark) .slider-button {
        background: #0e1e30;
        color: #ffffff;
    }

    .slider-dot {
        width: 0.625rem;
        height: 0.625rem;
        border-radius: 9999px;
        background: rgba(17, 24, 39, 0.25);
        transition: width 200ms ease, background-color 200ms ease;
    }

    .slider-dot-active {
        width: 1.5rem;
        background: #eab308;
    }

    :global(.dark) .slider-dot:not(.slider-dot-active) {
        background: rgba(255, 255, 255, 0.3);
    }

    .slider-dot:focus-visible {
        outline: 2px solid #facc15;
        outline-offset: 2px;
    }

    @media (prefers-reduced-motion: reduce) {
        .slider-button,
        .slider-dot {
            transition: none;
        }
    }
</style>
