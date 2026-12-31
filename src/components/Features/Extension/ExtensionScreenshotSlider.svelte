<script>
    // Screenshot slider for the /extension/ hero. CSS scroll snap does the
    // sliding (touch, trackpad, keyboard on the focused track); the shared
    // 56px NavChevronButton controls and dots scroll to a slide. No autoplay (WCAG 2.2.2).
    // Images: scripts/generate-extension-store-assets.js, 1040x1140 WebP.
    import { onMount } from 'svelte';
    import NavChevronButton from '../../UI/NavChevronButton.svelte';

    export let slides = [];
    export let label = 'Screenshots';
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
                <div class="slider-nav-slot slider-nav-prev">
                    <NavChevronButton
                        direction="prev"
                        ariaLabel="Previous"
                        disabled={current === 0}
                        on:click={() => scrollToSlide(current - 1)}
                    />
                </div>
                <div class="slider-nav-slot slider-nav-next">
                    <NavChevronButton
                        direction="next"
                        ariaLabel="Next"
                        disabled={current === slides.length - 1}
                        on:click={() => scrollToSlide(current + 1)}
                    />
                </div>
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

    .slider-nav-slot {
        position: absolute;
        top: 44%;
        z-index: 20;
        transform: translateY(-50%);
    }

    .slider-nav-prev {
        left: 0.5rem;
    }

    .slider-nav-next {
        right: 0.5rem;
    }

    /* Desktop: half on / half off the left and right edges of the 91% image. */
    @media (min-width: 768px) {
        .slider-nav-prev {
            left: 4.5%;
            transform: translate(-50%, -50%);
        }

        .slider-nav-next {
            right: 4.5%;
            transform: translate(50%, -50%);
        }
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
        .slider-dot {
            transition: none;
        }
    }
</style>
