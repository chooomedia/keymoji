<script>
    import { onDestroy } from 'svelte';
    import { Link } from 'svelte-routing';
    import PageLayout from '../components/Layout/PageLayout.svelte';
    import HomeEditorialFaq from '../components/Features/Home/HomeEditorialFaq.svelte';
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
        emoji: { min: 3, max: 9, unit: 'emojis', label: 'Keymoji Emoji Password (1,910 pool)' },
        xkcd: { min: 3, max: 8, unit: 'words', label: 'XKCD / EFF Diceware (7,776 words)' },
        'passphrase-256': {
            min: 3,
            max: 6,
            unit: 'words',
            label: 'Keymoji ASCII Fallback (256 words)'
        },
        ascii: { min: 8, max: 32, unit: 'characters', label: 'Random ASCII String' }
    };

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
    const comparisonRows = entropyData.presets.map(preset => ({
        preset,
        result: calculateFormatMetrics({
            format: preset.format,
            length: preset.length,
            includeTwoDigits: preset.includeTwoDigits !== false
        })
    }));
    $: inspection = inspectPatternLocally(sampleInput);
    const authorCopy = getHomeSectionsCopy('en').author;

    onDestroy(() => {
        sampleInput = '';
        revealSample = false;
    });
</script>

<PageLayout showContentWrapper={false}>
    <section
        slot="header"
        aria-labelledby="entropy-hero-heading"
        class="w-full max-w-5xl mx-auto text-left space-y-4"
    >
        <nav aria-label="Breadcrumb" class="text-sm text-gray-600 dark:text-gray-300">
            <Link to="/" class="hover:text-yellow-800 dark:hover:text-yellow-400 underline">
                {entropyData.hero.breadcrumbHome}
            </Link>
            <span aria-hidden="true"> / </span>
            <span aria-current="page" class="text-gray-800 dark:text-gray-100">
                {entropyData.hero.heading}
            </span>
        </nav>

        <h1
            id="entropy-hero-heading"
            class="text-3xl md:text-5xl font-bold leading-tight break-words text-gray-900 dark:text-white"
        >
            {entropyData.hero.heading}
        </h1>

        <p class="text-base md:text-lg text-gray-700 dark:text-gray-200 leading-relaxed max-w-3xl">
            {entropyData.hero.lead}
        </p>

        <p class="inline-flex items-center gap-2 text-xs md:text-sm font-medium px-3 py-1.5 rounded-full bg-green-100 text-green-900 dark:bg-green-900 dark:text-green-100">
            <span aria-hidden="true">🔒</span>
            100% local in your browser · Zero network requests · Zero storage
        </p>
    </section>

    <div slot="after-content" class="w-full max-w-5xl mx-auto mt-6 space-y-6 text-left">
        <!-- Mode 1: Format & XKCD Entropy Comparator -->
        <section aria-labelledby="entropy-comparator-heading" class="home-card space-y-5">
            <div class="space-y-1">
                <h2
                    id="entropy-comparator-heading"
                    class="text-xl md:text-2xl font-semibold text-gray-900 dark:text-white"
                >
                    1. Format &amp; XKCD Entropy Comparator
                </h2>
                <p class="text-sm text-gray-700 dark:text-gray-300">
                    Compare true random search space and encoding footprint without typing any password.
                </p>
            </div>

            <!-- Quick Presets -->
            <div class="flex flex-wrap gap-2" role="group" aria-label="Quick password presets">
                {#each entropyData.presets as preset (preset.id)}
                    <button
                        type="button"
                        on:click={() => applyPreset(preset)}
                        class="px-3 py-1.5 rounded-full text-xs md:text-sm font-medium border transition-colors border-gray-300 dark:border-gray-600 bg-white dark:bg-aubergine-800 text-gray-800 dark:text-gray-100 hover:border-yellow-500"
                    >
                        {preset.label}
                    </button>
                {/each}
            </div>

            <!-- Format Selector -->
            <div class="grid gap-4 md:grid-cols-2">
                <div class="space-y-4">
                    <div class="space-y-1.5">
                        <label
                            for="entropy-format-select"
                            class="block text-sm font-medium text-gray-800 dark:text-gray-200"
                        >
                            Password format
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

                    <div class="space-y-1.5">
                        <div class="flex items-center justify-between text-sm">
                            <label
                                for="entropy-length-slider"
                                class="font-medium text-gray-800 dark:text-gray-200"
                            >
                                Length ({bounds.unit})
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
                            class="w-full cursor-pointer"
                        />
                        <div class="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                            <span>{bounds.min}</span>
                            <span>{bounds.max}</span>
                        </div>
                    </div>

                    {#if activeFormat === 'ascii'}
                        <div class="space-y-1.5">
                            <label
                                for="entropy-charset-select"
                                class="block text-sm font-medium text-gray-800 dark:text-gray-200"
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
                        <label class="inline-flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200 cursor-pointer">
                            <input
                                type="checkbox"
                                bind:checked={includeTwoDigits}
                                class="rounded border-gray-300"
                            />
                            Include random 2-digit suffix (10-99, +6.49 bits)
                        </label>
                    {/if}
                </div>

                <!-- Live Metric Readout -->
                <div class="rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-aubergine-900 p-4 space-y-3">
                    <div class="flex items-baseline justify-between gap-2">
                        <span class="text-xs uppercase tracking-wide font-semibold text-gray-500 dark:text-gray-400">
                            Estimated Entropy
                        </span>
                        <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-yellow-200 text-gray-900">
                            {metrics.rating.label}
                        </span>
                    </div>

                    <div class="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
                        {metrics.entropyBits} bits
                    </div>

                    <p class="text-xs text-gray-600 dark:text-gray-300 font-mono break-all">
                        Formula: {metrics.formulaText}
                    </p>

                    <dl class="grid grid-cols-2 gap-3 pt-2 border-t border-gray-200 dark:border-gray-700 text-xs">
                        <div>
                            <dt class="text-gray-500 dark:text-gray-400">Search space</dt>
                            <dd class="font-semibold text-gray-900 dark:text-white mt-0.5">
                                {metrics.combinationsEstimate}
                            </dd>
                        </div>
                        <div>
                            <dt class="text-gray-500 dark:text-gray-400">ASCII-only forms</dt>
                            <dd class="font-semibold text-gray-900 dark:text-white mt-0.5">
                                {metrics.asciiOnly ? 'Compatible' : 'UTF-8 forms only'}
                            </dd>
                        </div>
                        <div>
                            <dt class="text-gray-500 dark:text-gray-400">UTF-16 (maxlength)</dt>
                            <dd class="font-semibold text-gray-900 dark:text-white mt-0.5">
                                {metrics.utf16Min === metrics.utf16Max
                                    ? `${metrics.utf16Min} units`
                                    : `${metrics.utf16Min}-${metrics.utf16Max} units`}
                            </dd>
                        </div>
                        <div>
                            <dt class="text-gray-500 dark:text-gray-400">UTF-8 bytes (bcrypt 72)</dt>
                            <dd class="font-semibold text-gray-900 dark:text-white mt-0.5">
                                {metrics.utf8Min === metrics.utf8Max
                                    ? `${metrics.utf8Min} bytes`
                                    : `${metrics.utf8Min}-${metrics.utf8Max} bytes`}
                                {#if metrics.exceedsBcrypt72}
                                    (watch 72B cap)
                                {/if}
                            </dd>
                        </div>
                    </dl>

                    <p class="text-xs text-gray-700 dark:text-gray-300 leading-relaxed">
                        {metrics.rating.guidance}
                    </p>
                </div>
            </div>
        </section>

        <!-- Mode 2: Local Pattern & UTF-16/UTF-8 Compatibility Inspector -->
        <section aria-labelledby="entropy-inspector-heading" class="home-card space-y-4">
            <div class="space-y-1">
                <h2
                    id="entropy-inspector-heading"
                    class="text-xl md:text-2xl font-semibold text-gray-900 dark:text-white"
                >
                    2. Local Pattern &amp; UTF-16 / UTF-8 Compatibility Inspector
                </h2>
                <p class="text-sm text-gray-700 dark:text-gray-300">
                    Do not enter a real account password. Test a lookalike pattern (such as
                    <code class="px-1 py-0.5 rounded bg-gray-100 dark:bg-aubergine-900 text-xs">Cedar-Lantern-River42</code>
                    or six sample emojis) to inspect HTML <code class="text-xs">maxlength</code> and 72-byte
                    <code class="text-xs">bcrypt</code> limits locally in RAM.
                </p>
            </div>

            <div class="flex flex-col sm:flex-row gap-2">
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
                    placeholder="Type or paste a non-real sample pattern..."
                    class="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-aubergine-900 text-gray-900 dark:text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
                <button
                    type="button"
                    on:click={() => (revealSample = !revealSample)}
                    class="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-aubergine-800 text-sm font-medium text-gray-800 dark:text-gray-100 hover:border-yellow-500"
                >
                    {revealSample ? 'Hide' : 'Reveal'}
                </button>
                <button
                    type="button"
                    on:click={clearSample}
                    disabled={inspection.isEmpty}
                    class="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-aubergine-800 text-sm font-medium text-gray-800 dark:text-gray-100 hover:border-yellow-500 disabled:opacity-50"
                >
                    Clear
                </button>
            </div>

            <div class="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                <div class="rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-aubergine-900 p-3">
                    <div class="text-xs text-gray-500 dark:text-gray-400">Visible graphemes</div>
                    <div class="text-xl font-bold text-gray-900 dark:text-white mt-0.5">
                        {inspection.graphemes}
                    </div>
                </div>
                <div class="rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-aubergine-900 p-3">
                    <div class="text-xs text-gray-500 dark:text-gray-400">UTF-16 units (maxlength)</div>
                    <div class="text-xl font-bold text-gray-900 dark:text-white mt-0.5">
                        {inspection.utf16Units}
                    </div>
                </div>
                <div class="rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-aubergine-900 p-3">
                    <div class="text-xs text-gray-500 dark:text-gray-400">UTF-8 bytes (limit {BCRYPT_UTF8_BYTE_LIMIT})</div>
                    <div class="text-xl font-bold text-gray-900 dark:text-white mt-0.5">
                        {inspection.utf8Bytes}
                    </div>
                </div>
                <div class="rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-aubergine-900 p-3">
                    <div class="text-xs text-gray-500 dark:text-gray-400">Charset entropy</div>
                    <div class="text-xl font-bold text-gray-900 dark:text-white mt-0.5">
                        {inspection.estimatedBits} bits
                    </div>
                </div>
            </div>

            <div class="flex flex-wrap items-center gap-2 text-xs">
                {#each inspection.maxlengthChecks as check (check.cap)}
                    <span
                        class="px-2.5 py-1 rounded-full font-medium border border-gray-300 dark:border-gray-600 bg-white dark:bg-aubergine-900 text-gray-800 dark:text-gray-100"
                    >
                        {check.fits ? '✓' : '✕'} maxlength={check.cap}
                    </span>
                {/each}
                <span class="px-2.5 py-1 rounded-full font-medium border border-gray-300 dark:border-gray-600 bg-white dark:bg-aubergine-900 text-gray-800 dark:text-gray-100">
                    {inspection.exceedsBcrypt72 ? '⚠ Over 72B bcrypt cap' : '✓ Under 72B bcrypt cap'}
                </span>
                <span class="px-2.5 py-1 rounded-full font-medium border border-gray-300 dark:border-gray-600 bg-white dark:bg-aubergine-900 text-gray-800 dark:text-gray-100">
                    {inspection.asciiOnly ? '✓ 7-bit ASCII' : 'Unicode / Emoji'}
                </span>
            </div>

            <p class="text-xs md:text-sm text-gray-700 dark:text-gray-300">
                {inspection.recommendation}
            </p>
        </section>

        <!-- Side-by-side Reference Table -->
        <section aria-labelledby="entropy-table-heading" class="home-card space-y-4">
            <h2
                id="entropy-table-heading"
                class="text-xl md:text-2xl font-semibold text-gray-900 dark:text-white"
            >
                Quick Reference: Emoji vs. XKCD Passphrase vs. Random ASCII
            </h2>
            <div class="overflow-x-auto">
                <table class="w-full text-sm text-left border-collapse">
                    <thead>
                        <tr class="border-b border-gray-200 dark:border-gray-700 text-xs uppercase text-gray-500 dark:text-gray-400">
                            <th class="py-2 pr-4">Preset</th>
                            <th class="py-2 pr-4">Entropy</th>
                            <th class="py-2 pr-4">UTF-16 units</th>
                            <th class="py-2 pr-4">UTF-8 bytes</th>
                            <th class="py-2">ASCII-only sites</th>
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
                                    {row.result.asciiOnly ? 'Yes' : 'UTF-8 forms'}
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
            copy={{ heading: 'Password Entropy & Compatibility FAQ', lead: 'How bit entropy, UTF-16 maxlength, and UTF-8 bcrypt limits work in practice.' }}
            {authorCopy}
        />

        <!-- CTA -->
        <section aria-labelledby="entropy-cta-heading" class="home-card flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div class="space-y-1">
                <h2
                    id="entropy-cta-heading"
                    class="text-lg md:text-2xl font-semibold text-gray-900 dark:text-white"
                >
                    Ready to generate a unique credential locally?
                </h2>
                <p class="text-sm text-gray-700 dark:text-gray-300">
                    Use the web generator or install the zero-network browser extension for automatic ASCII passphrase fallback.
                </p>
            </div>
            <div class="flex flex-wrap gap-3 flex-shrink-0">
                <Link
                    to="/"
                    class="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-yellow-500 hover:bg-yellow-600 text-black text-sm font-semibold transition-colors"
                >
                    Generate a memorable emoji password
                </Link>
                <Link
                    to="/extension/"
                    class="inline-flex items-center justify-center px-5 py-2.5 rounded-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-aubergine-800 text-gray-900 dark:text-white text-sm font-semibold hover:border-yellow-500 transition-colors"
                >
                    Get Browser Extension
                </Link>
            </div>
        </section>
    </div>
</PageLayout>
