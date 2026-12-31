<script>
    import { onDestroy } from 'svelte';
    import { Link } from 'svelte-routing';
    import PageLayout from '../components/Layout/PageLayout.svelte';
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
    let length = 6;
    let asciiCharset = 'printable';
    let includeTwoDigits = true;

    let sampleInput = '';
    let revealSample = false;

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
        if (nextFormat === 'emoji') length = 6;
        else if (nextFormat === 'xkcd') length = 5;
        else if (nextFormat === 'passphrase-256') length = 4;
        else length = 16;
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
    }

    function clearSample() {
        sampleInput = '';
        revealSample = false;
    }

    function handleSampleInput(event) {
        sampleInput = event.currentTarget.value;
    }

    function handleSampleBlur() {
        revealSample = false;
    }

    $: bounds = FORMAT_BOUNDS[activeFormat] || FORMAT_BOUNDS.emoji;
    $: metrics = calculateFormatMetrics({
        format: activeFormat,
        length,
        asciiCharset,
        includeTwoDigits
    });
    $: inspection = inspectPatternLocally(sampleInput);

    onDestroy(() => {
        sampleInput = '';
        revealSample = false;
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

            <p class="inline-flex items-center gap-2 text-xs md:text-sm font-medium px-3 py-1.5 rounded-full bg-green-100 text-green-900 dark:bg-green-900 dark:text-green-100">
                <span aria-hidden="true">🔒</span>
                100% local · Zero network · Zero storage
            </p>

            <div class="flex flex-wrap gap-3">
                <Link to="/" class="hero-button hero-button-primary">
                    Generate Password
                </Link>
                <Link to="/extension/" class="hero-button hero-button-secondary">
                    Get Extension
                </Link>
            </div>
        </div>

        <!-- Mode 1: Format & XKCD Comparator -->
        <div
            aria-labelledby="entropy-comparator-heading"
            class="feature-frame min-w-0 p-5 md:p-6 space-y-4 shadow-xl"
        >
            <div class="flex items-center justify-between gap-2">
                <h2
                    id="entropy-comparator-heading"
                    class="text-base md:text-lg font-semibold text-gray-900 dark:text-white"
                >
                    Format &amp; XKCD Comparator
                </h2>
                <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-yellow-200 text-gray-900">
                    {metrics.rating.label}
                </span>
            </div>

            <div class="flex flex-wrap gap-1.5" role="group" aria-label="Quick password presets">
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

            <div class="grid gap-3 sm:grid-cols-2">
                <div class="space-y-1">
                    <label
                        for="entropy-format-select"
                        class="block text-xs font-medium text-gray-700 dark:text-gray-300"
                    >
                        Format
                    </label>
                    <select
                        id="entropy-format-select"
                        value={activeFormat}
                        on:change={event => selectFormat(event.currentTarget.value)}
                        class="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-aubergine-900 text-gray-900 dark:text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    >
                        <option value="emoji">{FORMAT_BOUNDS.emoji.label}</option>
                        <option value="xkcd">{FORMAT_BOUNDS.xkcd.label}</option>
                        <option value="passphrase-256">{FORMAT_BOUNDS['passphrase-256'].label}</option>
                        <option value="ascii">{FORMAT_BOUNDS.ascii.label}</option>
                    </select>
                </div>

                <div class="space-y-1">
                    <div class="flex items-center justify-between text-xs">
                        <label
                            for="entropy-length-slider"
                            class="font-medium text-gray-700 dark:text-gray-300"
                        >
                            Length
                        </label>
                        <span class="font-semibold text-gray-900 dark:text-yellow-400">
                            {length} {bounds.unit}
                        </span>
                    </div>
                    <input
                        id="entropy-length-slider"
                        type="range"
                        min={bounds.min}
                        max={bounds.max}
                        bind:value={length}
                        class="w-full cursor-pointer mt-2"
                    />
                </div>
            </div>

            {#if activeFormat === 'ascii'}
                <div class="space-y-1">
                    <label
                        for="entropy-charset-select"
                        class="block text-xs font-medium text-gray-700 dark:text-gray-300"
                    >
                        Character set
                    </label>
                    <select
                        id="entropy-charset-select"
                        bind:value={asciiCharset}
                        class="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-aubergine-900 text-gray-900 dark:text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    >
                        <option value="lower">{ASCII_CHARSETS.lower.label}</option>
                        <option value="alnum">{ASCII_CHARSETS.alnum.label}</option>
                        <option value="printable">{ASCII_CHARSETS.printable.label}</option>
                    </select>
                </div>
            {/if}

            {#if activeFormat === 'passphrase-256'}
                <label class="inline-flex items-center gap-2 text-xs text-gray-700 dark:text-gray-300 cursor-pointer">
                    <input
                        type="checkbox"
                        bind:checked={includeTwoDigits}
                        class="rounded border-gray-300"
                    />
                    Add 2-digit suffix (10-99, +6.49 bits)
                </label>
            {/if}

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
        <!-- Mode 2: Local Pattern & UTF-16/UTF-8 Compatibility Inspector -->
        <section aria-labelledby="entropy-inspector-heading" class="feature-frame p-6 md:p-8 space-y-4 shadow-lg">
            <div class="space-y-1">
                <h2
                    id="entropy-inspector-heading"
                    class="text-xl md:text-2xl font-semibold text-gray-900 dark:text-white"
                >
                    UTF-16 &amp; bcrypt Compatibility Check
                </h2>
                <p class="text-sm text-gray-700 dark:text-gray-300">
                    Test a non-real sample pattern (e.g.
                    <code class="px-1 py-0.5 rounded bg-gray-100 dark:bg-aubergine-800 text-xs">Cedar-Lantern-River42</code>)
                    strictly in RAM.
                </p>
            </div>

            <!-- 56px input aligned with circular 56x56 icon-only Reveal & Clear buttons -->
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
                    placeholder="Paste a non-real sample pattern..."
                    class="flex-1 min-w-0 h-14 rounded-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-aubergine-900 text-gray-900 dark:text-white px-5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
                <button
                    type="button"
                    on:click={() => (revealSample = !revealSample)}
                    aria-label={revealSample ? 'Hide sample pattern' : 'Reveal sample pattern'}
                    title={revealSample ? 'Hide sample pattern' : 'Reveal sample pattern'}
                    class="icon-button-56 border border-gray-300 dark:border-gray-600 bg-white dark:bg-aubergine-800 text-gray-800 dark:text-gray-100 hover:border-yellow-500 text-lg"
                >
                    <span aria-hidden="true">{revealSample ? '🙈' : '👁️'}</span>
                </button>
                <button
                    type="button"
                    on:click={clearSample}
                    disabled={inspection.isEmpty}
                    aria-label="Clear sample pattern"
                    title="Clear sample pattern"
                    class="icon-button-56 border border-gray-300 dark:border-gray-600 bg-white dark:bg-aubergine-800 text-gray-800 dark:text-gray-100 hover:border-yellow-500 text-lg"
                >
                    <span aria-hidden="true">✕</span>
                </button>
            </div>

            <div class="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                <div class="home-tile">
                    <div class="text-xs text-gray-500 dark:text-gray-400">Graphemes</div>
                    <div class="text-xl font-bold text-gray-900 dark:text-white mt-0.5">
                        {inspection.graphemes}
                    </div>
                </div>
                <div class="home-tile">
                    <div class="text-xs text-gray-500 dark:text-gray-400">UTF-16 (maxlength)</div>
                    <div class="text-xl font-bold text-gray-900 dark:text-white mt-0.5">
                        {inspection.utf16Units}
                    </div>
                </div>
                <div class="home-tile">
                    <div class="text-xs text-gray-500 dark:text-gray-400">UTF-8 (max {BCRYPT_UTF8_BYTE_LIMIT}B)</div>
                    <div class="text-xl font-bold text-gray-900 dark:text-white mt-0.5">
                        {inspection.utf8Bytes}
                    </div>
                </div>
                <div class="home-tile">
                    <div class="text-xs text-gray-500 dark:text-gray-400">Charset bits</div>
                    <div class="text-xl font-bold text-gray-900 dark:text-white mt-0.5">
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
                    {inspection.exceedsBcrypt72 ? '⚠ Over 72B bcrypt' : '✓ Under 72B bcrypt'}
                </span>
                <span class="px-2.5 py-1 rounded-full font-medium border border-gray-300 dark:border-gray-600 bg-white dark:bg-aubergine-900 text-gray-800 dark:text-gray-100">
                    {inspection.asciiOnly ? '✓ 7-bit ASCII' : 'Unicode / Emoji'}
                </span>
            </div>

            <p class="text-xs md:text-sm text-gray-700 dark:text-gray-300">
                {inspection.recommendation}
            </p>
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
        <CtaBanner id="entropy-cta-heading" />
    </div>
</PageLayout>
