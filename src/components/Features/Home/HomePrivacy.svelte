<script>
    // Privacy bento grid: Story mode as featured card (2x2 on desktop) plus three
    // cards. Each card has a background illustration, a readable overlay and
    // scope chips (web app / extension) so every claim says where it applies.
    import { Link } from 'svelte-routing';
    import HomeSection from './HomeSection.svelte';

    export let copy;
    export let lang = 'en';

    // Same URL pattern as ConsentModal.svelte (privacy route is language-prefixed).
    $: privacyUrl = lang === 'en' ? '/privacy' : `/${lang}/privacy`;
</script>

<HomeSection id="home-privacy-heading" heading={copy.heading} lead={copy.lead}>
    <ul class="grid gap-4 md:grid-cols-3">
        {#each copy.cards as card}
            <li
                class="privacy-card"
                class:featured={card.featured}
                style={card.image ? `--card-image: url('${card.image}')` : undefined}
            >
                <div class="privacy-content flex flex-col gap-3 p-5 h-full">
                    <span class="privacy-icon" aria-hidden="true">{card.icon}</span>
                    <h3 class="text-base md:text-lg font-semibold text-gray-900 dark:text-white">{card.title}</h3>
                    <p class="text-sm text-gray-800 dark:text-gray-200 leading-relaxed">{card.body}</p>
                    <ul class="mt-auto flex flex-wrap gap-2" aria-label={card.title}>
                        {#each card.scopes as scope}
                            <li class="privacy-chip">{copy.scopeLabels[scope]}</li>
                        {/each}
                    </ul>
                </div>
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
       golden gradient on the border box. The illustration sits in ::before,
       a fill-coloured overlay in ::after keeps the text readable. */
    .privacy-card {
        --card-fill: #ffffff;
        --card-fill-rgb: 255, 255, 255;
        position: relative;
        overflow: hidden;
        border: 1px solid transparent;
        border-radius: 1.25rem;
        background:
            linear-gradient(var(--card-fill), var(--card-fill)) padding-box,
            linear-gradient(135deg, #facc15, rgba(250, 204, 21, 0.15) 45%, #d0d0d0) border-box;
        box-shadow: 0 10px 30px -12px rgba(0, 0, 0, 0.18);
        transition: transform 0.25s ease, box-shadow 0.25s ease;
        display: flex;
    }

    :global(.dark) .privacy-card {
        --card-fill: #0e1e30;
        --card-fill-rgb: 14, 30, 48;
        background:
            linear-gradient(var(--card-fill), var(--card-fill)) padding-box,
            linear-gradient(135deg, #eab308, rgba(234, 179, 8, 0.12) 45%, #253852) border-box;
        box-shadow: 0 10px 30px -12px rgba(0, 0, 0, 0.6);
    }

    .privacy-card::before {
        content: '';
        position: absolute;
        inset: 0;
        background-image: var(--card-image, none);
        background-size: cover;
        background-position: center;
        transform: scale(1.02);
        transition: transform 0.6s ease;
    }

    .privacy-card::after {
        content: '';
        position: absolute;
        inset: 0;
        background: linear-gradient(
            160deg,
            rgba(var(--card-fill-rgb), 0.96) 0%,
            rgba(var(--card-fill-rgb), 0.9) 45%,
            rgba(var(--card-fill-rgb), 0.55) 100%
        );
    }

    .privacy-content {
        position: relative;
        z-index: 1;
        flex: 1 1 auto;
    }

    .privacy-card:hover {
        transform: translateY(-3px);
        box-shadow: 0 18px 40px -14px rgba(234, 179, 8, 0.45);
    }

    .privacy-card:hover::before {
        transform: scale(1.07);
    }

    @media (min-width: 768px) {
        /* Featured: two columns, two rows. Last card: full row. */
        .privacy-card.featured {
            grid-column: span 2 / span 2;
            grid-row: span 2 / span 2;
        }
        .privacy-card.featured {
            min-height: 26rem;
        }
        .privacy-card.featured .privacy-content {
            justify-content: flex-end;
            padding: 2rem;
        }
        /* Featured: text block sits at the bottom, chips right below it. */
        .privacy-card.featured .privacy-content > ul {
            margin-top: 0.25rem;
        }
        .privacy-card.featured h3 {
            font-size: 1.5rem;
            line-height: 2rem;
        }
        .privacy-card.featured p {
            font-size: 1rem;
            max-width: 34rem;
        }
        .privacy-card.featured::after {
            background: linear-gradient(
                0deg,
                rgba(var(--card-fill-rgb), 0.97) 0%,
                rgba(var(--card-fill-rgb), 0.88) 50%,
                rgba(var(--card-fill-rgb), 0.25) 100%
            );
        }
        .privacy-card:last-child {
            grid-column: span 3 / span 3;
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
        background: rgba(234, 179, 8, 0.18);
    }

    @media (prefers-reduced-motion: reduce) {
        .privacy-card,
        .privacy-card::before {
            transition: none;
        }
        .privacy-card:hover,
        .privacy-card:hover::before {
            transform: none;
        }
    }
</style>
