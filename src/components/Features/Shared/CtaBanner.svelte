<script>
    // Full-width illustrated CTA banner shared across Keymoji pages.
    // Reuses .feature-frame + Keymoji blog-style background artwork with
    // generous inner padding and consistent 56px .hero-button pills.
    import { Link } from 'svelte-routing';

    export let id = 'keymoji-cta-heading';
    export let heading = 'Generate a unique password now.';
    export let body = '100% local Web Crypto. Zero storage.';
    export let primaryLabel = 'Generate Password';
    export let primaryEmoji = '🔑';
    export let primaryHref = '/';
    export let primaryAction = null;
    export let secondaryLabel = 'Get Extension';
    export let secondaryEmoji = '🧩';
    export let secondaryHref = '/extension/';
    export let centered = false;
    export let compact = false;

    $: hasSecondary = Boolean(secondaryLabel && secondaryHref);
</script>

<section
    aria-labelledby={id}
    class="cta-banner feature-frame relative overflow-hidden w-full"
    class:text-center={centered}
    class:text-left={!centered}
    style="--card-image: url('/images/cta-keymoji-banner.webp')"
>
    <div
        class="cta-banner-inner relative z-10 {compact ? 'p-6 md:px-6 md:py-8' : 'p-8 md:p-12'} flex flex-col gap-6 {centered ? 'mx-auto items-center max-w-xl' : 'md:max-w-xl'}"
    >
        <div class="space-y-2 {centered ? 'text-center' : ''}">
            <h2 {id} class="text-2xl md:text-3xl font-bold leading-tight text-white">
                {heading}
            </h2>
            {#if body}
                <p class="text-sm md:text-base text-gray-200 leading-relaxed">
                    {body}
                </p>
            {/if}
        </div>
        <div class="flex flex-wrap items-center gap-3 {centered ? 'w-full justify-center' : ''}">
            {#if primaryAction}
                <button
                    type="button"
                    on:click={primaryAction}
                    class="hero-button hero-button-primary {centered && !hasSecondary ? 'w-full max-w-sm mx-auto' : ''}"
                >
                    {#if primaryEmoji}
                        <span aria-hidden="true" class="text-lg leading-none">{primaryEmoji}</span>
                    {/if}
                    {primaryLabel}
                </button>
            {:else}
                <Link
                    to={primaryHref}
                    class="hero-button hero-button-primary {centered && !hasSecondary ? 'w-full max-w-sm mx-auto' : ''}"
                >
                    {#if primaryEmoji}
                        <span aria-hidden="true" class="text-lg leading-none">{primaryEmoji}</span>
                    {/if}
                    {primaryLabel}
                </Link>
            {/if}
            {#if hasSecondary}
                <Link to={secondaryHref} class="hero-button cta-secondary-button">
                    {#if secondaryEmoji}
                        <span aria-hidden="true" class="text-lg leading-none">{secondaryEmoji}</span>
                    {/if}
                    {secondaryLabel}
                </Link>
            {/if}
        </div>
    </div>
</section>

<style>
    .cta-banner {
        --card-fill: #1b1629;
        box-shadow: 0 18px 42px -18px rgba(14, 30, 48, 0.55);
    }

    .cta-banner::before {
        content: '';
        position: absolute;
        inset: 0;
        background-image: var(--card-image, none);
        background-size: cover;
        background-position: right center;
        transform: scale(1.01);
        transition: transform 600ms ease;
    }

    .cta-banner::after {
        content: '';
        position: absolute;
        inset: 0;
        background: linear-gradient(
            95deg,
            rgba(20, 15, 34, 0.92) 0%,
            rgba(24, 18, 40, 0.78) 52%,
            rgba(20, 26, 46, 0.28) 100%
        );
    }

    .cta-banner:hover::before {
        transform: scale(1.05);
    }

    .cta-banner :global(.cta-secondary-button) {
        background: rgba(255, 255, 255, 0.14);
        color: #ffffff;
        border: 1px solid rgba(255, 255, 255, 0.32);
        backdrop-filter: blur(6px);
    }

    .cta-banner :global(.cta-secondary-button:hover) {
        background: rgba(255, 255, 255, 0.24);
    }

    @media (prefers-reduced-motion: reduce) {
        .cta-banner::before {
            transition: none;
        }
        .cta-banner:hover::before {
            transform: scale(1.01);
        }
    }
</style>
