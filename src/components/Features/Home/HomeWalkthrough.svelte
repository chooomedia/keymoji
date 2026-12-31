<script>
    // Extension walk-through: non-linear 3-column desktop bento with stepped
    // editorial rhythm, subtle watermark step numerals, and .feature-frame
    // hover depth matching HomePrivacy.
    import { Link } from 'svelte-routing';
    import HomeSection from './HomeSection.svelte';
    import { localizedPath } from '../../../utils/sharedHelpers';

    export let copy;
    export let lang = 'en';
</script>

<HomeSection id="home-walkthrough-heading" heading={copy.heading} lead={copy.lead}>
    <ol class="walkthrough-grid grid gap-5 md:grid-cols-3 md:items-start">
        {#each copy.steps as step, index (index)}
            <li class="walkthrough-card feature-frame relative overflow-hidden p-6 text-left flex flex-col gap-4">
                <span class="walkthrough-numeral" aria-hidden="true">0{index + 1}</span>
                <div class="walkthrough-icon-chip" aria-hidden="true">
                    <span class="text-2xl leading-none">{step.icon}</span>
                </div>
                <div class="relative z-10 space-y-2">
                    <h3 class="text-base md:text-lg font-semibold text-gray-900 dark:text-white leading-snug">
                        {step.title}
                    </h3>
                    <p class="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                        {step.body}
                    </p>
                </div>
            </li>
        {/each}
    </ol>
    <div class="mt-8 flex justify-center">
        <Link
            to={localizedPath(lang, '/extension/')}
            class="hero-button hero-button-secondary"
        >
            <span aria-hidden="true" class="text-lg leading-none">🧩</span>
            {copy.linkLabel}
        </Link>
    </div>
</HomeSection>

<style>
    .walkthrough-card {
        min-height: 12.5rem;
        box-shadow: 0 10px 28px -14px rgba(0, 0, 0, 0.16);
        transition: transform 240ms ease, box-shadow 240ms ease;
    }

    :global(.dark) .walkthrough-card {
        box-shadow: 0 12px 30px -14px rgba(0, 0, 0, 0.55);
    }

    .walkthrough-card:hover {
        transform: translateY(-4px);
        box-shadow: 0 18px 36px -14px rgba(234, 179, 8, 0.42);
    }

    /* Non-linear editorial desktop stagger (Kevin Powell / CSS Grid rhythm). */
    @media (min-width: 768px) {
        .walkthrough-card:nth-child(2) {
            margin-top: 1.5rem;
        }
        .walkthrough-card:nth-child(3) {
            margin-top: 3rem;
        }
    }

    .walkthrough-numeral {
        position: absolute;
        top: 0.5rem;
        right: 1rem;
        font-size: 3.25rem;
        font-weight: 800;
        line-height: 1;
        letter-spacing: -0.04em;
        color: rgba(234, 179, 8, 0.18);
        pointer-events: none;
        user-select: none;
    }

    :global(.dark) .walkthrough-numeral {
        color: rgba(250, 204, 21, 0.16);
    }

    .walkthrough-icon-chip {
        width: 3rem;
        height: 3rem;
        border-radius: 9999px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background: #fef9c3;
        box-shadow: 0 4px 12px rgba(234, 179, 8, 0.2);
    }

    :global(.dark) .walkthrough-icon-chip {
        background: rgba(234, 179, 8, 0.16);
    }

    @media (prefers-reduced-motion: reduce) {
        .walkthrough-card {
            transition: none;
        }
        .walkthrough-card:hover {
            transform: none;
        }
    }
</style>
