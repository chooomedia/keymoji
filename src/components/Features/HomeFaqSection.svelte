<script>
    import { Link } from 'svelte-routing';
    import { currentLanguage } from '../../stores/contentStore.js';
    import seoMeta from '../../data/seoMeta.json';

    $: langKey = $currentLanguage || 'en';
    $: localizedContent =
        (seoMeta.content && (seoMeta.content[langKey] || seoMeta.content.en)) || null;
    $: faqItems = (localizedContent && localizedContent.faq) || [];
    $: isGerman = langKey === 'de' || langKey === 'de-CH';
    $: faqHeading = isGerman ? 'Häufige Fragen' : 'Frequently Asked Questions';
    $: extBannerTitle = isGerman
        ? 'Browser-Extension für Chrome & Firefox'
        : 'Browser Extension for Chrome & Firefox';
    $: extBannerBody = isGerman
        ? 'Lokal im Passwortfeld: standardmässig maskiert (Klick zum Anzeigen), automatischer ASCII-Passphrase-Fallback, 0 Netzwerkaufrufe.'
        : 'Local inside password fields: masked dots by default (click to reveal), automatic hyphenated passphrase fallback, zero network calls.';
    $: extBannerCta = isGerman ? 'Extension ansehen' : 'Explore extension';
</script>

{#if localizedContent}
    <section
        aria-labelledby="home-faq-heading"
        class="w-full max-w-2xl mx-auto mt-10 mb-6 px-4 text-left space-y-5"
    >
        <div class="p-4 rounded-2xl bg-gray-50 dark:bg-aubergine-900 border border-gray-200 dark:border-gray-700 space-y-3">
            <p class="text-sm text-gray-700 dark:text-gray-200 leading-relaxed">
                {localizedContent.homeIntro}
            </p>
            <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-gray-200 dark:border-gray-700">
                <div class="space-y-0.5">
                    <p class="text-xs font-semibold text-gray-900 dark:text-white">
                        {extBannerTitle}
                    </p>
                    <p class="text-xs text-gray-600 dark:text-gray-300">
                        {extBannerBody}
                    </p>
                </div>
                <Link
                    to="/extension/"
                    class="inline-flex items-center px-3.5 py-1.5 rounded-full bg-yellow-500 hover:bg-yellow-600 text-black text-xs font-semibold transition-colors"
                >
                    {extBannerCta}
                </Link>
            </div>
        </div>

        {#if faqItems.length > 0}
            <div class="space-y-2">
                <h2
                    id="home-faq-heading"
                    class="text-base font-bold text-gray-900 dark:text-white"
                >
                    {faqHeading}
                </h2>
                {#each faqItems as item}
                    <details class="p-3.5 rounded-xl bg-white dark:bg-aubergine-900 border border-gray-200 dark:border-gray-700">
                        <summary class="text-sm font-semibold text-gray-900 dark:text-white cursor-pointer">
                            {item.question}
                        </summary>
                        <p class="mt-2 text-sm text-gray-700 dark:text-gray-200 leading-relaxed">
                            {item.answer}
                        </p>
                    </details>
                {/each}
            </div>
        {/if}
    </section>
{/if}
