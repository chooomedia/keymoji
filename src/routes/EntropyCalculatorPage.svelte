<script>
    import { onDestroy } from 'svelte';
    import { Link } from 'svelte-routing';
    import { currentLanguage } from '../stores/contentStore.js';
    import PageLayout from '../components/Layout/PageLayout.svelte';
    import ModularInput from '../components/UI/ModularInput.svelte';
    import HomeEditorialFaq from '../components/Features/Home/HomeEditorialFaq.svelte';
    import CtaBanner from '../components/Features/Shared/CtaBanner.svelte';
    import baseEntropyData from '../data/entropyCalculator.json';
    import { mergeEntropyCalculator, toSwissGermanEntropy } from '../utils/entropyCalculatorI18n';
    import { getHomeSectionsCopy } from '../data/homeSections';
    import { localizedPath } from '../utils/sharedHelpers';
    import {
        ASCII_CHARSETS,
        BCRYPT_UTF8_BYTE_LIMIT,
        calculateFormatMetrics,
        inspectPatternLocally
    } from '../utils/entropyCalculator';

    let entropyData = baseEntropyData;
    let localeRequestId = 0;
    let destroyed = false;

    function importEntropyOverlay(file) {
        return import(
            /* webpackChunkName: "entropy-i18n-[request]" */ `../data/i18n/entropy/${file}.json`
        ).then(module => module.default || module);
    }

    async function loadEntropyOverlay(lang) {
        if (lang !== 'de-CH') return importEntropyOverlay(lang);
        return toSwissGermanEntropy(await importEntropyOverlay('de'));
    }

    async function applyEntropyLanguage(lang) {
        const id = ++localeRequestId;
        let nextData = baseEntropyData;
        if (lang && lang !== 'en') {
            try {
                nextData = mergeEntropyCalculator(baseEntropyData, await loadEntropyOverlay(lang));
            } catch (error) {
                console.warn('EntropyCalculatorPage: no translation for', lang, error);
            }
        }
        if (destroyed || id !== localeRequestId) return;
        entropyData = nextData;
    }

    $: lang = $currentLanguage || 'en';
    $: applyEntropyLanguage(lang);
    $: homeHref = localizedPath(lang, '/');
    $: extensionHref = localizedPath(lang, '/extension/');
    $: ui = entropyData.ui;
    $: trustItems = entropyData.hero.trustItems || [];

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

    $: formatBounds = {
        emoji: { min: 3, max: 9, unit: ui.units.emoji, label: ui.formats.emoji },
        xkcd: { min: 3, max: 8, unit: ui.units.xkcd, label: ui.formats.xkcd },
        'passphrase-256': { min: 3, max: 6, unit: ui.units['passphrase-256'], label: ui.formats['passphrase-256'] },
        ascii: { min: 8, max: 32, unit: ui.units.ascii, label: ui.formats.ascii }
    };

    $: formatSelectConfig = {
        id: 'entropy-format-select',
        type: 'select',
        icon: '🎛️',
        label: { en: ui.formatLabel },
        class: '',
        options: [
            { value: 'emoji', label: { en: formatBounds.emoji.label } },
            { value: 'xkcd', label: { en: formatBounds.xkcd.label } },
            { value: 'passphrase-256', label: { en: formatBounds['passphrase-256'].label } },
            { value: 'ascii', label: { en: formatBounds.ascii.label } }
        ]
    };

    $: charsetSelectConfig = {
        id: 'entropy-charset-select',
        type: 'select',
        icon: '🔤',
        label: { en: ui.charsetLabel },
        class: '',
        options: [
            { value: 'lower', label: { en: ASCII_CHARSETS.lower.label } },
            { value: 'alnum', label: { en: ASCII_CHARSETS.alnum.label } },
            { value: 'printable', label: { en: ASCII_CHARSETS.printable.label } }
        ]
    };

    $: twoDigitToggleConfig = {
        id: 'entropy-two-digits',
        type: 'toggle',
        icon: '🔢',
        color: 'yellow',
        label: { en: ui.twoDigitLabel }
    };

    $: comparisonRows = entropyData.presets.map(preset => ({
        preset,
        result: calculateFormatMetrics({
            format: preset.format,
            length: preset.length,
            includeTwoDigits: preset.includeTwoDigits !== false
        })
    }));
    $: authorCopy = getHomeSectionsCopy(lang).author;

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

    $: bounds = formatBounds[activeFormat] || formatBounds.emoji;
    $: lengthRangeConfig = {
        id: 'entropy-length-slider',
        type: 'range',
        icon: '📏',
        label: { en: `${ui.lengthLabel} (${bounds.unit})` },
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
        activeTrustIndex !== null && trustItems[activeTrustIndex]
            ? trustItems[activeTrustIndex].detail
            : trustItems.map(item => item.short).join(' · ');

    onDestroy(() => {
        destroyed = true;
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
                <Link to={homeHref} class="hover:text-yellow-800 dark:hover:text-yellow-400 underline">
                    {entropyData.hero.breadcrumbHome}
                </Link>
                <span aria-hidden="true"> / </span>
                <span aria-current="page" class="text-gray-800 dark:text-gray-100">
                    {entropyData.hero.breadcrumbCurrent}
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
                <ul class="flex -space-x-2 flex-shrink-0" aria-label={entropyData.hero.privacyLabel}>
                    {#each trustItems as item, index (index)}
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
                <Link to={homeHref} class="hero-button hero-button-primary">
                    <span aria-hidden="true" class="text-lg leading-none">🔑</span>
                    {entropyData.hero.primaryCta}
                </Link>
                <Link to={extensionHref} class="hero-button hero-button-secondary">
                    <span aria-hidden="true" class="text-lg leading-none">🧩</span>
                    {entropyData.hero.secondaryCta}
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
                    {ui.comparatorHeading}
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
                    {showPresets ? ui.hidePresets : ui.showPresets}
                </button>

                {#if showPresets}
                    <div
                        id="entropy-presets-panel"
                        class="flex flex-wrap gap-1.5 pt-1"
                        role="group"
                        aria-label={ui.presetsAria}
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
                    config={formatSelectConfig}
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
                        config={charsetSelectConfig}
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
                        config={twoDigitToggleConfig}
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
                        <dt class="text-gray-500 dark:text-gray-400">{ui.formsLabel}</dt>
                        <dd class="font-semibold text-gray-900 dark:text-white">
                            {metrics.asciiOnly ? ui.allAscii : 'UTF-8'}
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
                    {ui.browserAddress}
                </div>
                <span class="hidden sm:inline-flex text-xs font-semibold text-yellow-800 dark:text-yellow-400 flex-shrink-0">
                    {ui.zeroRequests}
                </span>
            </div>

            <!-- Browser Viewport -->
            <div class="p-6 md:p-8 space-y-5">
                <div class="flex flex-wrap items-baseline justify-between gap-2">
                    <h2
                        id="entropy-inspector-heading"
                        class="text-lg md:text-2xl font-semibold text-gray-900 dark:text-white"
                    >
                        {ui.inspectorHeading}
                    </h2>
                    <span class="text-xs text-gray-600 dark:text-gray-300">
                        {ui.inspectorNotice}
                    </span>
                </div>

                <!-- 56px ModularInput-matched input + circular 56x56 Reveal & Clear buttons -->
                <div class="flex items-center gap-3">
                    <label for="entropy-pattern-input" class="sr-only">{ui.sampleInputLabel}</label>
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
                        placeholder={ui.samplePlaceholder}
                        class="flex-1 min-w-0 h-14 rounded-input border border-gray-light dark:border-aubergine-700 bg-white dark:bg-aubergine-900 text-gray-900 dark:text-white px-4 text-sm transition-all duration-200 focus:outline-none focus:ring-1 focus:ring-yellow-50 focus:border-transparent"
                    />
                    <button
                        type="button"
                        on:click={() => (revealSample = !revealSample)}
                        aria-label={revealSample ? ui.hideSample : ui.revealSample}
                        title={revealSample ? ui.hideSample : ui.revealSample}
                        class="icon-button-56 border border-gray-light dark:border-aubergine-700 bg-white dark:bg-aubergine-800 text-gray-900 dark:text-white hover:border-yellow-500 text-xl"
                    >
                        <span aria-hidden="true">{revealSample ? '🙈' : '👁️'}</span>
                    </button>
                    <button
                        type="button"
                        on:click={clearSample}
                        disabled={inspection.isEmpty}
                        aria-label={ui.clearSample}
                        title={ui.clearSample}
                        class="icon-button-56 border border-gray-light dark:border-aubergine-700 bg-white dark:bg-aubergine-800 text-gray-900 dark:text-white hover:border-yellow-500 text-xl"
                    >
                        <span aria-hidden="true">🧹</span>
                    </button>
                </div>

                <div class="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                    <div class="home-tile">
                        <div class="text-xs text-gray-500 dark:text-gray-400">{ui.graphemesLabel}</div>
                        <div class="text-xl font-bold text-gray-900 dark:text-white mt-0.5 tabular-nums">
                            {inspection.graphemes}
                        </div>
                    </div>
                    <div class="home-tile">
                        <div class="text-xs text-gray-500 dark:text-gray-400">{ui.utf16Label}</div>
                        <div class="text-xl font-bold text-gray-900 dark:text-white mt-0.5 tabular-nums">
                            {inspection.utf16Units}
                        </div>
                    </div>
                    <div class="home-tile">
                        <div class="text-xs text-gray-500 dark:text-gray-400">{ui.utf8Label}</div>
                        <div class="text-xl font-bold text-gray-900 dark:text-white mt-0.5 tabular-nums">
                            {inspection.utf8Bytes}
                        </div>
                    </div>
                    <div class="home-tile">
                        <div class="text-xs text-gray-500 dark:text-gray-400">{ui.charsetBitsLabel}</div>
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
                        {inspection.exceedsBcrypt72 ? `⚠ >${BCRYPT_UTF8_BYTE_LIMIT}B bcrypt` : `✓ ≤${BCRYPT_UTF8_BYTE_LIMIT}B bcrypt`}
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
                {ui.tableHeading}
            </h2>
            <div class="home-tile overflow-x-auto">
                <table class="w-full text-sm text-left border-collapse">
                    <thead>
                        <tr class="border-b border-gray-200 dark:border-gray-700 text-xs uppercase text-gray-500 dark:text-gray-400">
                            <th class="py-2 pr-4">{ui.tablePreset}</th>
                            <th class="py-2 pr-4">{ui.tableEntropy}</th>
                            <th class="py-2 pr-4">UTF-16</th>
                            <th class="py-2 pr-4">UTF-8</th>
                            <th class="py-2">{ui.tableAsciiForms}</th>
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
                                    {row.result.asciiOnly ? ui.yes : ui.utf8Only}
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
            copy={{ heading: ui.faqHeading }}
            {authorCopy}
        />

        <!-- Full-Width Illustrated CTA Banner -->
        <CtaBanner
            id="entropy-cta-heading"
            heading={ui.ctaHeading}
            body={ui.ctaBody}
            primaryLabel={entropyData.hero.primaryCta}
            primaryEmoji="🔑"
            primaryHref={homeHref}
            secondaryLabel={entropyData.hero.secondaryCta}
            secondaryEmoji="🧩"
            secondaryHref={extensionHref}
        />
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
