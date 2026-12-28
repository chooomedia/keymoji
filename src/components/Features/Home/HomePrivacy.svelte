<script>
    // Privacy bento grid: one featured card plus four cards, each with scope
    // chips (web app / extension) so every claim says where it applies.
    import { onMount } from 'svelte';
    import { Link } from 'svelte-routing';
    import HomeSection from './HomeSection.svelte';
    import emojisData from '../../../../public/emojisArray.json';
    import { secureRandomInt } from '../../../utils/secureRandom';

    export let copy;
    export let lang = 'en';

    // Decorative live sample in the featured card: the same local Web Crypto
    // helper the generator uses, re-rolled every few seconds (not with
    // prefers-reduced-motion).
    const DEMO_LENGTH = 8;
    const DEMO_INTERVAL_MS = 2500;
    const pool = (emojisData && emojisData.emojis) || [];
    let demo = [];

    function rollDemo() {
        if (pool.length === 0) return;
        demo = Array.from({ length: DEMO_LENGTH }, () => pool[secureRandomInt(pool.length)]);
    }

    onMount(() => {
        rollDemo();
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const timer = setInterval(rollDemo, DEMO_INTERVAL_MS);
        return () => clearInterval(timer);
    });

    // Same URL pattern as ConsentModal.svelte (privacy route is language-prefixed).
    $: privacyUrl = lang === 'en' ? '/privacy' : `/${lang}/privacy`;
</script>

<HomeSection id="home-privacy-heading" heading={copy.heading} lead={copy.lead}>
    <ul class="grid gap-4 md:grid-cols-3">
        {#each copy.cards as card}
            <li class="privacy-card flex flex-col gap-3 p-5" class:featured={card.featured}>
                <span class="privacy-icon" aria-hidden="true">{card.icon}</span>
                <h3 class="text-base md:text-lg font-semibold text-gray-900 dark:text-white">{card.title}</h3>
                <p class="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{card.body}</p>
                {#if card.featured && demo.length > 0}
                    <div class="privacy-demo" aria-hidden="true">
                        {#each demo as emoji}
                            <span>{emoji}</span>
                        {/each}
                    </div>
                {/if}
                <ul class="mt-auto flex flex-wrap gap-2" aria-label={card.title}>
                    {#each card.scopes as scope}
                        <li class="privacy-chip">{copy.scopeLabels[scope]}</li>
                    {/each}
                </ul>
            </li>
        {/each}
    </ul>
    <p class="mt-6 text-center">
        <Link
            to={privacyUrl}
            class="text-sm font-semibold underline text-yellow-800 dark:text-yellow-400 hover:text-yellow-900 dark:hover:text-yellow-300"
        >
            {copy.policyLabel}
        </Link>
    </p>
</HomeSection>

<style>
    /* Gradient border via two backgrounds: card fill on the padding box,
       golden gradient on the border box. */
    .privacy-card {
        --card-fill: #ffffff;
        border: 1px solid transparent;
        border-radius: 1.25rem;
        background:
            linear-gradient(var(--card-fill), var(--card-fill)) padding-box,
            linear-gradient(135deg, #facc15, rgba(250, 204, 21, 0.15) 45%, #d0d0d0) border-box;
        box-shadow: 0 10px 30px -12px rgba(0, 0, 0, 0.18);
        transition: transform 0.25s ease, box-shadow 0.25s ease;
    }

    :global(.dark) .privacy-card {
        --card-fill: #0e1e30;
        background:
            linear-gradient(var(--card-fill), var(--card-fill)) padding-box,
            linear-gradient(135deg, #eab308, rgba(234, 179, 8, 0.12) 45%, #253852) border-box;
        box-shadow: 0 10px 30px -12px rgba(0, 0, 0, 0.6);
    }

    .privacy-card:hover {
        transform: translateY(-3px);
        box-shadow: 0 18px 40px -14px rgba(234, 179, 8, 0.45);
    }

    /* Featured card spans two columns and two rows on desktop. */
    @media (min-width: 768px) {
        .privacy-card.featured {
            grid-column: span 2 / span 2;
            grid-row: span 2 / span 2;
            justify-content: center;
            padding: 2rem;
        }
        .privacy-card.featured h3 {
            font-size: 1.5rem;
            line-height: 2rem;
        }
        .privacy-card.featured p {
            font-size: 1rem;
            max-width: 32rem;
        }
        /* 1 featured (2x2) + 2 side cards + last row: 1 + 2 columns. */
        .privacy-card:last-child {
            grid-column: span 2 / span 2;
        }
    }

    .privacy-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 2.75rem;
        height: 2.75rem;
        font-size: 1.4rem;
        border-radius: 0.875rem;
        background: linear-gradient(135deg, #fef08a, #facc15);
        box-shadow: 0 6px 16px -6px rgba(234, 179, 8, 0.6);
    }

    .featured .privacy-icon {
        width: 3.5rem;
        height: 3.5rem;
        font-size: 1.8rem;
    }

    .privacy-demo {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 0.5rem;
        margin: 0.5rem 0;
        padding: 0.875rem 1rem;
        font-size: 1.75rem;
        line-height: 1;
        border-radius: 9999px;
        background: rgba(250, 204, 21, 0.12);
        box-shadow: inset 0 0 0 1px rgba(234, 179, 8, 0.45), 0 0 28px -8px rgba(234, 179, 8, 0.55);
    }

    .privacy-chip {
        padding: 0.125rem 0.625rem;
        border-radius: 9999px;
        font-size: 0.75rem;
        font-weight: 600;
        color: #713f12;
        background: #fef9c3;
    }

    :global(.dark) .privacy-chip {
        color: #fde047;
        background: rgba(234, 179, 8, 0.14);
    }

    @media (prefers-reduced-motion: reduce) {
        .privacy-card {
            transition: none;
        }
        .privacy-card:hover {
            transform: none;
        }
    }
</style>
