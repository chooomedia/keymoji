<script>
    // Live demo of the in-field trigger. It runs the extension's own local
    // generators (src/extension/core), so what visitors see here is what the
    // extension produces. Nothing is stored or sent.
    import { generateKeymoji } from '../../../extension/core/emojiGenerator';
    import { generatePassphrase } from '../../../extension/core/passphraseGenerator';

    export let copy;
    export let badges = [];
    export let version = '';

    let value = '';
    let revealed = false;
    let blockEmojis = false;
    let failed = false;

    function generate() {
        try {
            value = blockEmojis
                ? generatePassphrase({ wordCount: 4, separator: '-' }).value
                : generateKeymoji(9).value;
            revealed = false;
            failed = false;
        } catch (error) {
            value = '';
            failed = true;
        }
    }

    function toggleReveal() {
        if (value) revealed = !revealed;
    }

    function onModeChange() {
        if (value) generate();
    }

    $: status = failed
        ? copy.statusError
        : !value
          ? copy.statusEmpty
          : revealed
            ? copy.statusRevealed
            : copy.statusMasked;
</script>

<section aria-labelledby="ext-demo-heading" class="w-full text-left space-y-4">
    <ul class="flex flex-wrap justify-center gap-2" aria-label="Extension facts">
        {#each badges as badge, itemIndex (itemIndex)}
            <li class="ext-badge">{badge}</li>
        {/each}
        {#if version}
            <li class="ext-badge">v{version}</li>
        {/if}
    </ul>

    <div class="feature-frame shadow-xl p-5 space-y-4">
        <div>
            <h2 id="ext-demo-heading" class="text-base font-semibold text-gray-900 dark:text-white">
                {copy.heading}
            </h2>
            <p class="text-sm text-gray-700 dark:text-gray-300">{copy.caption}</p>
        </div>

        <div class="space-y-1">
            <label for="ext-demo-password" class="text-sm font-medium text-gray-800 dark:text-gray-200">
                {copy.fieldLabel}
            </label>
            <div class="relative">
                <input
                    id="ext-demo-password"
                    type={revealed ? 'text' : 'password'}
                    readonly
                    autocomplete="off"
                    {value}
                    placeholder={copy.placeholder}
                    aria-describedby="ext-demo-status"
                    class="w-full h-12 pl-3 pr-24 rounded-input border-4 bg-white dark:bg-aubergine-800 text-gray-900 dark:text-white text-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 {value
                        ? 'border-yellow-400 dark:border-yellow-600'
                        : 'border-gray-200 dark:border-gray-700'}"
                />
                <button
                    type="button"
                    on:click={toggleReveal}
                    disabled={!value}
                    aria-pressed={revealed}
                    aria-label={revealed ? copy.hideLabel : copy.showLabel}
                    class="absolute top-1/2 right-12 -translate-y-1/2 transform w-9 h-9 rounded-lg flex items-center justify-center text-gray-600 dark:text-gray-300 ext-reveal focus:outline-none focus:ring-2 focus:ring-yellow-400"
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                        <circle cx="12" cy="12" r="3" />
                    </svg>
                </button>
                <button
                    type="button"
                    on:click={generate}
                    aria-label={copy.triggerLabel}
                    class="ext-trigger absolute top-1/2 right-2 -translate-y-1/2 transform w-9 h-9 rounded-full bg-yellow-500 hover:bg-yellow-600 text-black flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-yellow-400"
                >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <circle cx="8" cy="15" r="4" />
                        <path d="M10.8 12.2 20 3" />
                        <path d="m17 6 3 3" />
                        <path d="m15 8 2 2" />
                    </svg>
                </button>
            </div>
            <p id="ext-demo-status" role="status" aria-live="polite" class="text-xs text-gray-700 dark:text-gray-300">
                {status}
            </p>
        </div>

        <label class="flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200 cursor-pointer">
            <input
                type="checkbox"
                bind:checked={blockEmojis}
                on:change={onModeChange}
                class="ext-check w-4 h-4"
            />
            {copy.blockEmojiLabel}
        </label>
    </div>
</section>

<style>
    .ext-badge {
        display: inline-flex;
        align-items: center;
        padding: 0.25rem 0.75rem;
        border-radius: 9999px;
        font-size: 0.75rem;
        font-weight: 600;
        color: #854d0e;
        background: rgba(234, 179, 8, 0.18);
    }

    :global(.dark) .ext-badge {
        color: #fde047;
        background: rgba(234, 179, 8, 0.14);
    }

    .ext-reveal:disabled {
        opacity: 0.4;
        cursor: not-allowed;
    }

    .ext-check {
        accent-color: #eab308;
    }

    .ext-trigger {
        box-shadow: 0 0 0 4px rgba(234, 179, 8, 0.25);
    }
</style>
