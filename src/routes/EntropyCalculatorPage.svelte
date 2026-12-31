<script>
    import { onDestroy } from 'svelte';
    import { Link } from 'svelte-routing';
    import PageLayout from '../components/Layout/PageLayout.svelte';
    import ModularInput from '../components/UI/ModularInput.svelte';
    import HomeEditorialFaq from '../components/Features/Home/HomeEditorialFaq.svelte';
    import CtaBanner from '../components/Features/Shared/CtaBanner.svelte';
    import entropyData from '../data/entropyCalculator.json';
    import { getHomeSectionsCopy } from '../data/homeSections';
    import {
        ASCII_CHARSETS,
        BCRYPT_UTF8_BYTE_LIMIT,
        calculateFormatMetrics,
        inspectPatternLocally
    } from '../utils/entropyCalculator';

    let activeFormat = 'emoji';
    let length = 9;
    let asciiCharset = 'printable';
    let includeTwoDigits = true;

    let sampleInput = '';
    let revealSample = false;
    let activeTrustIndex = null;
    let showPresets = false;
    let comparatorInteracting = false;
    let inspectorInteracting = false;
    let comparatorTimer = null;
    let inspectorTimer = null;

    function pulseComparator() {
        comparatorInteracting = true;
        if (comparatorTimer) clearTimeout(comparatorTimer);
        comparatorTimer = setTimeout(() => {
            comparatorInteracting = false;
            comparatorTimer = null;
        }, 1400);
    }

    function pulseInspector() {
        inspectorInteracting = true;
        if (inspectorTimer) clearTimeout(inspectorTimer);
        inspectorTimer = setTimeout(() => {
            inspectorInteracting = false;
            inspectorTimer = null;
        }, 1400);
    }

    const TRUST_ITEMS = [
        { icon: '🔒', short: '100% local', detail: '100% local in your browser (Web Crypto math)' },
        { icon: '📵', short: 'Zero network', detail: 'Zero network requests or analytics sent' },
        { icon: '🧹', short: 'Zero storage', detail: 'Zero password storage, cleared on exit' }
    ];

    const FORMAT_BOUNDS = {
        emoji: { min: 3, max: 9, unit: 'emojis', label: 'Keymoji Emoji (1,910 pool)' },
        xkcd: { min: 3, max: 8, unit: 'words', label: 'XKCD / EFF Diceware (7,776)' },
        'passphrase-256': {
            min: 3,
            max: 6,
            unit: 'words',
            label: 'ASCII Fallback (256 words)'
        },
        ascii: { min: 8, max: 32, unit: 'chars', label: 'Random ASCII' }
    };

    const FORMAT_SELECT_CONFIG = {
        id: 'entropy-format-select',
        type: 'select',
        icon: '🎛️',
        label: { en: 'Format' },
        class: '',
        options: [
            { value: 'emoji', label: { en: FORMAT_BOUNDS.emoji.label } },
            { value: 'xkcd', label: { en: FORMAT_BOUNDS.xkcd.label } },
            { value: 'passphrase-256', label: { en: FORMAT_BOUNDS['passphrase-256'].label } },
            { value: 'ascii', label: { en: FORMAT_BOUNDS.ascii.label } }
        ]
    };

    const CHARSET_SELECT_CONFIG = {
        id: 'entropy-charset-select',
        type: 'select',
        icon: '🔤',
        label: { en: 'Character set' },
        class: '',
        options: [
            { value: 'lower', label: { en: ASCII_CHARSETS.lower.label } },
            { value: 'alnum', label: { en: ASCII_CHARSETS.alnum.label } },
            { value: 'printable', label: { en: ASCII_CHARSETS.printable.label } }
        ]
    };

    const TWO_DIGIT_TOGGLE_CONFIG = {
        id: 'entropy-two-digits',
        type: 'toggle',
        icon: '🔢',
        color: 'yellow',
        label: { en: '2-digit suffix (+6.49 bits)' }
    };

    const comparisonRows = entropyData.presets.map(preset => ({
        preset,
        result: calculateFormatMetrics({
            format: preset.format,
            length: preset.length,
            includeTwoDigits: preset.includeTwoDigits !== false
        })
    }));
    const authorCopy = getHomeSectionsCopy('en').author;

    function selectFormat(nextFormat) {
        activeFormat = nextFormat;
        if (nextFormat === 'emoji') length = 9;
        else if (nextFormat === 'xkcd') length = 5;
        else if (nextFormat === 'passphrase-256') length = 4;
        else length = 16;
        pulseComparator();
    }

    function applyPreset(preset) {
        activeFormat = preset.format;
        length = preset.length;
        if (preset.format === 'passphrase-256') {
            includeTwoDigits = preset.includeTwoDigits !== false;
        }
        if (preset.format === 'ascii') {
            asciiCharset = 'printable';
        }
        pulseComparator();
    }

    function clearSample() {
        sampleInput = '';
        revealSample = false;
        pulseInspector();
    }

    function handleSampleInput(event) {
        sampleInput = event.currentTarget.value;
        pulseInspector();
    }

    function handleSampleBlur() {
        revealSample = false;
    }

    $: bounds = FORMAT_BOUNDS[activeFormat] || FORMAT_BOUNDS.emoji;
    $: lengthRangeConfig = {
        id: 'entropy-length-slider',
        type: 'range',
        icon: '📏',
        label: { en: `Length (${bounds.unit})` },
        min: bounds.min,
        max: bounds.max,
        step: 1
    };
    $: metrics = calculateFormatMetrics({
        format: activeFormat,
        length,
        asciiCharset,
        includeTwoDigits
    });
    $: inspection = inspectPatternLocally(sampleInput);
    $: trustSummary =
        activeTrustIndex !== null
            ? TRUST_ITEMS[activeTrustIndex].detail
            : TRUST_ITEMS.map(item => item.short).join(' · ');

    onDestroy(() => {
        sampleInput = '';
        revealSample = false;
        if (comparatorTimer) clearTimeout(comparatorTimer);
        if (inspectorTimer) clearTimeout(inspectorTimer);
    });
</script>

<PageLayout showContentWrapper={false}>
    <!-- Half-half desktop hero matching /extension/: intro left, live comparator right -->
    <section
        slot="header"
        aria-labelledby="entropy-hero-heading"
        class="w-full max-w-5xl mx-auto grid gap-8 md:gap-10 md:grid-cols-2 items-center text-left"
    >
        <div class="min-w-0 space-y-5">
            <nav aria-label="Breadcrumb" class="text-sm text-gray-600 dark:text-gray-300">
                <Link to="/" class="hover:text-yellow-800 dark:hover:text-yellow-400 underline">
                    {entropyData.hero.breadcrumbHome}
                </Link>
                <span aria-hidden="true"> / </span>
                <span aria-current="page" class="text-gray-800 dark:text-gray-100">
                    Entropy Calculator
                </span>
            </nav>

            <h1
                id="entropy-hero-heading"
                class="text-3xl md:text-5xl font-bold leading-tight break-words text-gray-900 dark:text-white"
            >
                {entropyData.hero.heading}
            </h1>

            <p class="text-base md:text-lg text-gray-700 dark:text-gray-200 leading-relaxed">
                {entropyData.hero.lead}
            </p>

            <!-- Overlapping 3-icon privacy strip (matching /extension/ browser avatars) -->
            <div class="flex items-center gap-3">
                <ul class="flex -space-x-2 flex-shrink-0" aria-label="Privacy guarantees">
                    {#each TRUST_ITEMS as item, index (item.short)}
                        <li>
                            <button
                                type="button"
                                class="trust-avatar {activeTrustIndex === index ? 'trust-avatar-active' : ''}"
                                aria-label={item.detail}
                                title={item.detail}
                                on:mouseenter={() => (activeTrustIndex = index)}
                                on:mouseleave={() => (activeTrustIndex = null)}
                                on:focus={() => (activeTrustIndex = index)}
                                on:blur={() => (activeTrustIndex = null)}
                                on:click={() => (activeTrustIndex = activeTrustIndex === index ? null : index)}
                            >
                                <span aria-hidden="true" class="text-xl leading-none">{item.icon}</span>
                            </button>
                        </li>
                    {/each}
                </ul>
                <p class="text-xs md:text-sm font-medium text-gray-700 dark:text-gray-200" aria-live="polite">
                    {trustSummary}
                </p>
            </div>

            <div class="flex flex-wrap gap-3">
                <Link to="/" class="hero-button hero-button-primary">
                    <span aria-hidden="true" class="text-lg leading-none">🔑</span>
                    Generate Password
                </Link>
                <Link to="/extension/" class="hero-button hero-button-secondary">
                    <span aria-hidden="true" class="text-lg leading-none">🧩</span>
                    Get Extension
                </Link>
            </div>
        </div>

        <!-- Mode 1: Format & XKCD Comparator using AccountManager's ModularInput -->
        <div
            aria-labelledby="entropy-comparator-heading"
            class="feature-frame feature-frame-interactive min-w-0 p-5 md:p-6 space-y-4 shadow-xl"
            class:is-interacting={comparatorInteracting}
        >
            <div class="flex items-center justify-between gap-2">
                <h2
                    id="entropy-comparator-heading"
                    class="text-base md:text-lg font-semibold text-gray-900 dark:text-white"
                >
                    Format &amp; XKCD Comparator
                </h2>
                <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-yellow-200 text-gray-900 flex-shrink-0">
                    {metrics.rating.label}
                </span>
            </div>

            <div class="space-y-2">
                <button
                    type="button"
                    on:click={() => (showPresets = !showPresets)}
                    aria-expanded={showPresets}
                    aria-controls="entropy-presets-panel"
                    class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white dark:bg-aubergine-800 text-gray-800 dark:text-gray-100 shadow hover:text-yellow-800 dark:hover:text-yellow-400 transition-colors focus:outline-none focus:ring-2 focus:ring-yellow-400"
                >
                    <span aria-hidden="true">⚡</span>
                    {showPresets ? 'Hide presets' : 'Quick presets'}
                </button>

                {#if showPresets}
                    <div
                        id="entropy-presets-panel"
                        class="flex flex-wrap gap-1.5 pt-1"
                        role="group"
                        aria-label="Quick password presets"
                    >
                        {#each entropyData.presets as preset (preset.id)}
                            <button
                                type="button"
                                on:click={() => applyPreset(preset)}
                                class="px-2.5 py-1 rounded-full text-xs font-medium border transition-colors border-gray-300 dark:border-gray-600 bg-white dark:bg-aubergine-800 text-gray-800 dark:text-gray-100 hover:border-yellow-500"
                            >
                                {preset.label}
                            </button>
                        {/each}
                    </div>
                {/if}
            </div>

            <div class="space-y-3">
                <ModularInput
                    config={FORMAT_SELECT_CONFIG}
                    currentLanguage="en"
                    currentValue={activeFormat}
                    onValueChange={val => selectFormat(val)}
                />

                <ModularInput
                    config={lengthRangeConfig}
                    currentLanguage="en"
                    currentValue={length}
                    onValueChange={val => {
                        length = Number(val);
                        pulseComparator();
                    }}
                />

                {#if activeFormat === 'ascii'}
                    <ModularInput
                        config={CHARSET_SELECT_CONFIG}
                        currentLanguage="en"
                        currentValue={asciiCharset}
                        onValueChange={val => {
                            asciiCharset = val;
                            pulseComparator();
                        }}
                    />
                {/if}

                {#if activeFormat === 'passphrase-256'}
                    <ModularInput
                        config={TWO_DIGIT_TOGGLE_CONFIG}
                        currentLanguage="en"
                        currentValue={includeTwoDigits}
                        onValueChange={val => {
                            includeTwoDigits = Boolean(val);
                            pulseComparator();
                        }}
                    />
                {/if}
            </div>

            <div class="rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-aubergine-800 p-4 space-y-2.5">
                <div class="flex items-baseline justify-between gap-2">
                    <div class="text-3xl font-bold text-gray-900 dark:text-white">
                        {metrics.entropyBits} bits
                    </div>
                    <div class="text-xs font-semibold text-gray-600 dark:text-gray-300">
                        {metrics.combinationsEstimate}
                    </div>
                </div>

                <p class="text-xs text-gray-600 dark:text-gray-300 font-mono break-all">
                    {metrics.formulaText}
                </p>

                <dl class="grid grid-cols-3 gap-2 pt-2 border-t border-gray-200 dark:border-gray-700 text-xs">
                    <div>
                        <dt class="text-gray-500 dark:text-gray-400">UTF-16</dt>
                        <dd class="font-semibold text-gray-900 dark:text-white">
                            {metrics.utf16Min === metrics.utf16Max
                                ? `${metrics.utf16Min}`
                                : `${metrics.utf16Min}-${metrics.utf16Max}`}
                        </dd>
                    </div>
                    <div>
                        <dt class="text-gray-500 dark:text-gray-400">UTF-8</dt>
                        <dd class="font-semibold text-gray-900 dark:text-white">
                            {metrics.utf8Min === metrics.utf8Max
                                ? `${metrics.utf8Min}B`
                                : `${metrics.utf8Min}-${metrics.utf8Max}B`}
                        </dd>
                    </div>
                    <div>
                        <dt class="text-gray-500 dark:text-gray-400">Forms</dt>
                        <dd class="font-semibold text-gray-900 dark:text-white">
                            {metrics.asciiOnly ? 'All ASCII' : 'UTF-8'}
                        </dd>
                    </div>
                </dl>
            </div>
        </div>
    </section>

    <div slot="after-content" class="w-full max-w-5xl mx-auto mt-8 space-y-8 text-left">
        <!-- Mode 2: Browser-Window Mockup for UTF-16 & bcrypt Compatibility Check -->
        <section
            aria-labelledby="entropy-inspector-heading"
            class="feature-frame feature-frame-interactive overflow-hidden shadow-xl"
            class:is-interacting={inspectorInteracting}
        >
            <!-- Simulated Browser Chrome -->
            <div class="browser-chrome px-4 py-3 flex items-center justify-between gap-3 border-b border-gray-200 dark:border-gray-700">
                <div class="flex items-center gap-2 flex-shrink-0" aria-hidden="true">
                    <span class="w-3 h-3 rounded-full bg-red-400"></span>
                    <span class="w-3 h-3 rounded-full bg-yellow-400"></span>
                    <span class="w-3 h-3 rounded-full bg-green-400"></span>
                </div>
                <div class="flex-1 max-w-md mx-auto px-3 py-1 rounded-full bg-white dark:bg-aubergine-900 border border-gray-200 dark:border-gray-700 text-xs text-gray-600 dark:text-gray-300 text-center truncate">
                    🔒 keymoji.wtf/entropy · local RAM only
                </div>
                <span class="hidden sm:inline-flex text-xs font-semibold text-yellow-800 dark:text-yellow-400 flex-shrink-0">
                    0 requests
                </span>
            </div>

            <!-- Browser Viewport -->
            <div class="p-6 md:p-8 space-y-5">
                <div class="flex flex-wrap items-baseline justify-between gap-2">
                    <h2
                        id="entropy-inspector-heading"
                        class="text-lg md:text-2xl font-semibold text-gray-900 dark:text-white"
                    >
                        UTF-16 &amp; bcrypt Compatibility Check
                    </h2>
                    <span class="text-xs text-gray-600 dark:text-gray-300">
                        Sample patterns only · never real passwords
                    </span>
                </div>

                <!-- 56px ModularInput-matched input + circular 56x56 Reveal & Clear buttons -->
                <div class="flex items-center gap-3">
                    <label for="entropy-pattern-input" class="sr-only">Sample pattern to inspect locally</label>
                    <input
                        id="entropy-pattern-input"
                        type={revealSample ? 'text' : 'password'}
                        value={sampleInput}
                        on:input={handleSampleInput}
                        on:blur={handleSampleBlur}
                        autocomplete="off"
                        autocorrect="off"
                        autocapitalize="off"
                        spellcheck="false"
                        placeholder="e.g. Cedar-Lantern-River42 or 🔑🔥✨🚀🌟🎯🔒🍀🌙"
                        class="flex-1 min-w-0 h-14 rounded-input border border-gray-light dark:border-aubergine-700 bg-white dark:bg-aubergine-900 text-gray-900 dark:text-white px-4 text-sm transition-all duration-200 focus:outline-none focus:ring-1 focus:ring-yellow-50 focus:border-transparent"
                    />
                    <button
                        type="button"
                        on:click={() => (revealSample = !revealSample)}
                        aria-label={revealSample ? 'Hide sample pattern' : 'Reveal sample pattern'}
                        title={revealSample ? 'Hide sample pattern' : 'Reveal sample pattern'}
                        class="icon-button-56 border border-gray-light dark:border-aubergine-700 bg-white dark:bg-aubergine-800 text-gray-900 dark:text-white hover:border-yellow-500 text-xl"
                    >
                        <span aria-hidden="true">{revealSample ? '🙈' : '👁️'}</span>
                    </button>
                    <button
                        type="button"
                        on:click={clearSample}
                        disabled={inspection.isEmpty}
                        aria-label="Clear sample pattern"
                        title="Clear sample pattern"
                        class="icon-button-56 border border-gray-light dark:border-aubergine-700 bg-white dark:bg-aubergine-800 text-gray-900 dark:text-white hover:border-yellow-500 text-xl"
                    >
                        <span aria-hidden="true">🧹</span>
                    </button>
                </div>

                <div class="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                    <div class="home-tile">
                        <div class="text-xs text-gray-500 dark:text-gray-400">Graphemes</div>
                        <div class="text-xl font-bold text-gray-900 dark:text-white mt-0.5 tabular-nums">
                            {inspection.graphemes}
                        </div>
                    </div>
                    <div class="home-tile">
                        <div class="text-xs text-gray-500 dark:text-gray-400">UTF-16 (maxlength)</div>
                        <div class="text-xl font-bold text-gray-900 dark:text-white mt-0.5 tabular-nums">
                            {inspection.utf16Units}
                        </div>
                    </div>
                    <div class="home-tile">
                        <div class="text-xs text-gray-500 dark:text-gray-400">UTF-8 (max {BCRYPT_UTF8_BYTE_LIMIT}B)</div>
                        <div class="text-xl font-bold text-gray-900 dark:text-white mt-0.5 tabular-nums">
                            {inspection.utf8Bytes}
                        </div>
                    </div>
                    <div class="home-tile">
                        <div class="text-xs text-gray-500 dark:text-gray-400">Charset bits</div>
                        <div class="text-xl font-bold text-gray-900 dark:text-white mt-0.5 tabular-nums">
                            {inspection.estimatedBits}
                        </div>
                    </div>
                </div>

                <div class="flex flex-wrap items-center gap-2 text-xs">
                    {#each inspection.maxlengthChecks as check (check.cap)}
                        <span class="px-2.5 py-1 rounded-full font-medium border border-gray-300 dark:border-gray-600 bg-white dark:bg-aubergine-900 text-gray-800 dark:text-gray-100">
                            {check.fits ? '✓' : '✕'} maxlength={check.cap}
                        </span>
                    {/each}
                    <span class="px-2.5 py-1 rounded-full font-medium border border-gray-300 dark:border-gray-600 bg-white dark:bg-aubergine-900 text-gray-800 dark:text-gray-100">
                        {inspection.exceedsBcrypt72 ? '⚠ >72B bcrypt' : '✓ ≤72B bcrypt'}
                    </span>
                    <span class="px-2.5 py-1 rounded-full font-medium border border-gray-300 dark:border-gray-600 bg-white dark:bg-aubergine-900 text-gray-800 dark:text-gray-100">
                        {inspection.asciiOnly ? '✓ 7-bit ASCII' : 'Unicode / Emoji'}
                    </span>
                </div>
            </div>
        </section>

        <!-- Reference Table -->
        <section aria-labelledby="entropy-table-heading" class="home-section space-y-4">
            <h2
                id="entropy-table-heading"
                class="text-xl md:text-3xl font-semibold text-gray-900 dark:text-white"
            >
                Emoji vs. XKCD vs. Random ASCII
            </h2>
            <div class="home-tile overflow-x-auto">
                <table class="w-full text-sm text-left border-collapse">
                    <thead>
                        <tr class="border-b border-gray-200 dark:border-gray-700 text-xs uppercase text-gray-500 dark:text-gray-400">
                            <th class="py-2 pr-4">Preset</th>
                            <th class="py-2 pr-4">Entropy</th>
                            <th class="py-2 pr-4">UTF-16</th>
                            <th class="py-2 pr-4">UTF-8</th>
                            <th class="py-2">ASCII forms</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-gray-200 dark:divide-gray-700">
                        {#each comparisonRows as row (row.preset.id)}
                            <tr>
                                <td class="py-2.5 pr-4 font-medium text-gray-900 dark:text-white">
                                    {row.preset.label}
                                </td>
                                <td class="py-2.5 pr-4 text-gray-800 dark:text-gray-200">
                                    {row.result.entropyBits} bits
                                </td>
                                <td class="py-2.5 pr-4 text-gray-700 dark:text-gray-300">
                                    {row.result.utf16Min === row.result.utf16Max
                                        ? row.result.utf16Min
                                        : `${row.result.utf16Min}-${row.result.utf16Max}`}
                                </td>
                                <td class="py-2.5 pr-4 text-gray-700 dark:text-gray-300">
                                    {row.result.utf8Min === row.result.utf8Max
                                        ? row.result.utf8Min
                                        : `${row.result.utf8Min}-${row.result.utf8Max}`}
                                </td>
                                <td class="py-2.5 text-gray-700 dark:text-gray-300">
                                    {row.result.asciiOnly ? 'Yes' : 'UTF-8 only'}
                                </td>
                            </tr>
                        {/each}
                    </tbody>
                </table>
            </div>
        </section>

        <!-- FAQ (matches visible FAQPage JSON-LD) -->
        <HomeEditorialFaq
            faqItems={entropyData.faq}
            copy={{ heading: 'Password Entropy FAQ' }}
            {authorCopy}
        />

        <!-- Full-Width Illustrated CTA Banner -->
        <CtaBanner id="entropy-cta-heading" primaryEmoji="🔑" secondaryEmoji="🧩" />
    </div>
</PageLayout>

<style>
    /* Overlapping white circular trust badges matching .browser-avatar on /extension/. */
    .trust-avatar {
        width: 2.5rem;
        height: 2.5rem;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border-radius: 9999px;
        background: #ffffff;
        border: 2px solid #fefefa;
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
        position: relative;
        transition: transform 150ms ease, box-shadow 150ms ease, z-index 150ms ease;
    }

    :global(.dark) .trust-avatar {
        border-color: #0e1e30;
    }

    .trust-avatar:hover,
    .trust-avatar:focus-visible,
    .trust-avatar-active {
        transform: translateY(-2px) scale(1.08);
        box-shadow: 0 4px 12px rgba(234, 179, 8, 0.45);
        z-index: 10;
        outline: none;
    }

    .browser-chrome {
        background: rgba(243, 244, 246, 0.9);
    }

    :global(.dark) .browser-chrome {
        background: rgba(14, 30, 48, 0.92);
    }

    @media (prefers-reduced-motion: reduce) {
        .trust-avatar {
            transition: none;
        }
        .trust-avatar:hover,
        .trust-avatar:focus-visible,
        .trust-avatar-active {
            transform: none;
        }
    }
</style>
