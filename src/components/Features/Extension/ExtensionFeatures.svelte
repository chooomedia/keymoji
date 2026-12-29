<script>
    // Feature bento on desktop: trigger (with illustration) and rules span two
    // columns, fallback and clipboard sit beside them. Each card gets a small
    // decorative visual picked by feature.visual; the text carries the meaning.
    import HomeSection from '../Home/HomeSection.svelte';

    export let copy;
    export let features = [];

    const EXAMPLE_RULES = [
        { host: 'mail.example', preset: 'Emoji' },
        { host: 'bank.example', preset: 'Passphrase' },
        { host: 'shop.example', preset: 'Muted' }
    ];
</script>

<HomeSection id="ext-features-heading" heading={copy.heading} lead={copy.lead}>
    <ul class="grid gap-4 md:grid-cols-3">
        {#each features as feature, itemIndex (itemIndex)}
            <li
                class="flex flex-col gap-4 {feature.visual === 'trigger'
                    ? 'feature-frame card-illustration shadow-xl p-5 md:p-8'
                    : 'home-tile'} {feature.visual === 'trigger' || feature.visual === 'rules'
                    ? 'md:col-span-2'
                    : ''}"
                style={feature.image ? `--card-image: url('${feature.image}')` : undefined}
            >
                <div class="space-y-2">
                    <h3 class="font-semibold text-gray-900 dark:text-white {feature.visual === 'trigger'
                        ? 'text-xl md:text-3xl'
                        : 'text-base md:text-lg'}">
                        {feature.title}
                    </h3>
                    <p class="text-sm text-gray-800 dark:text-gray-200 leading-relaxed">{feature.description}</p>
                </div>

                <div class="mt-auto" aria-hidden="true">
                    {#if feature.visual === 'trigger'}
                        <div class="space-y-3">
                            <div class="ext-field">
                                <span class="tracking-widest">••••••••••</span>
                                <span class="ext-dot" />
                            </div>
                            <div class="ext-field is-active">
                                <span>🦊🌈🎲🍀🚀🔐🌙🎈</span>
                                <span class="ext-dot" />
                            </div>
                        </div>
                    {:else if feature.visual === 'fallback'}
                        <div class="flex flex-wrap items-center gap-2 text-sm">
                            <span class="ext-chip">🦊🌈🎲</span>
                            <span class="text-yellow-700 dark:text-yellow-400">→</span>
                            <span class="ext-chip is-active font-mono">Maple-River-Orbit-Cedar-42</span>
                        </div>
                    {:else if feature.visual === 'clipboard'}
                        <div class="flex items-center gap-3">
                            <span class="ext-ring"><span>22s</span></span>
                            <span class="text-xs text-gray-700 dark:text-gray-300">30 · 60 · 120 s</span>
                        </div>
                    {:else if feature.visual === 'rules'}
                        <ul class="grid gap-2 md:grid-cols-3 text-sm">
                            {#each EXAMPLE_RULES as rule, itemIndex (itemIndex)}
                                <li class="ext-chip flex justify-between gap-3">
                                    <span class="text-gray-900 dark:text-white">{rule.host}</span>
                                    <span class="text-yellow-800 dark:text-yellow-400">{rule.preset}</span>
                                </li>
                            {/each}
                        </ul>
                    {/if}
                </div>
            </li>
        {/each}
    </ul>
</HomeSection>

<style>
    .ext-field,
    .ext-chip {
        border: 2px solid #e5e7eb;
        background: #f9fafb;
        border-radius: 0.75rem;
    }

    :global(.dark) .ext-field,
    :global(.dark) .ext-chip {
        border-color: #374151;
        background: rgba(0, 0, 0, 0.2);
    }

    .ext-field {
        position: relative;
        display: flex;
        align-items: center;
        height: 3rem;
        padding: 0 3rem 0 1rem;
        font-size: 1.125rem;
        color: #111827;
        overflow: hidden;
        white-space: nowrap;
    }

    :global(.dark) .ext-field {
        color: #ffffff;
    }

    .ext-chip {
        padding: 0.375rem 0.75rem;
    }

    .ext-field.is-active,
    .ext-chip.is-active {
        border-color: #eab308;
    }

    .ext-dot {
        position: absolute;
        right: 0.75rem;
        width: 1.75rem;
        height: 1.75rem;
        border-radius: 9999px;
        background: #eab308;
    }

    .ext-ring {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 4rem;
        height: 4rem;
        border-radius: 9999px;
        background: conic-gradient(#eab308 0 72%, #e5e7eb 72% 100%);
    }

    :global(.dark) .ext-ring {
        background: conic-gradient(#eab308 0 72%, #253852 72% 100%);
    }

    .ext-ring > span {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 3rem;
        height: 3rem;
        border-radius: 9999px;
        background: #ffffff;
        font-size: 0.875rem;
        font-weight: 600;
        color: #111827;
    }

    :global(.dark) .ext-ring > span {
        background: #111827;
        color: #ffffff;
    }
</style>
