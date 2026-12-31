<!-- src/components/Features/BlogPostMeta.svelte -->
<!-- Wiederverwendbare Komponente für Blog-Post-Meta-Informationen -->

<script>
    import { formatDate, calculateReadTime } from '../../utils/blogApi';
    import { currentLanguage } from '../../stores/contentStore.js';
    import { AUTHOR } from '../../data/author';
    import AuthorLinkedInLink from '../UI/AuthorLinkedInLink.svelte';

    export let isodate = null;
    export let date = null;
    export let dateModified = null;
    export let creator = '';
    export let category = '';
    export let readingTime = null;
    export let content = '';
    export let showCreator = true;
    export let variant = 'grid'; // 'grid' | 'detail' | 'overlay'
    export let truncateAuthor = null;
    export let showCategory = true;
    export let linkAuthor = true;

    $: finalReadingTime = readingTime || (content ? calculateReadTime(content) : null);
    $: rawPublished = isodate || date || '';
    $: formattedDate = formatDate(rawPublished, $currentLanguage);
    $: hasUpdatedDate =
        Boolean(dateModified) &&
        String(dateModified).slice(0, 10) !== String(rawPublished).slice(0, 10);
    $: formattedUpdated = hasUpdatedDate ? formatDate(dateModified, $currentLanguage) : '';

    function defaultTruncateAuthor(author) {
        if (!author) return 'Unknown';
        const text = String(author);
        return text.length > 20 ? text.substring(0, 17) + '...' : text;
    }

    $: displayCreator = truncateAuthor && creator
        ? truncateAuthor(creator)
        : (creator ? defaultTruncateAuthor(creator) : 'Unknown');

    $: isOverlay = variant === 'overlay';
    $: containerClass = isOverlay
        ? 'inline-flex flex-wrap items-center gap-x-2 gap-y-0.5 px-3 py-1 rounded-full text-xs font-medium bg-creme-500 bg-opacity-90 dark:bg-aubergine-900 dark:bg-opacity-90 text-gray-900 dark:text-powder-50 backdrop-blur-md shadow-md border border-white border-opacity-60 dark:border-aubergine-700'
        : `pb-3 px-2 flex flex-wrap items-center justify-center gap-2 text-xs ${
              variant === 'detail'
                  ? 'text-gray-600 dark:text-gray-300 py-3'
                  : 'text-gray-500 dark:text-gray-400'
          }`;
    $: separatorClass = isOverlay
        ? 'text-gray-500 dark:text-gray-400'
        : 'text-gray-400 dark:text-gray-500';
</script>

<div class={containerClass}>
    {#if formattedDate}
        <time datetime={rawPublished} class="flex items-center whitespace-nowrap">
            📅 {formattedDate}
        </time>
        {#if formattedUpdated && (variant === 'detail' || isOverlay)}
            <span class={separatorClass} aria-hidden="true">·</span>
            <span class="hidden sm:inline-flex items-center whitespace-nowrap">
                Updated <time datetime={dateModified} class="ml-1">{formattedUpdated}</time>
            </span>
        {/if}
        {#if (showCreator && creator) || (showCategory && category) || finalReadingTime}
            <span class={separatorClass} aria-hidden="true">·</span>
        {/if}
    {/if}

    {#if showCreator && creator}
        {#if !creator || creator === AUTHOR.name}
            <span class="inline-flex items-center gap-1 whitespace-nowrap">
                <span aria-hidden="true">👤</span>
                <AuthorLinkedInLink label={displayCreator} linked={linkAuthor} />
            </span>
        {:else}
            <span class="flex items-center whitespace-nowrap" title={creator || 'Unknown'}>
                👤 {displayCreator}
            </span>
        {/if}
        {#if (showCategory && category) || finalReadingTime}
            <span class={separatorClass} aria-hidden="true">·</span>
        {/if}
    {/if}

    {#if showCategory && category}
        <span class="bg-yellow-500 text-black px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap">
            {category || 'uncategorized'}
        </span>
        {#if finalReadingTime}
            <span class={separatorClass} aria-hidden="true">·</span>
        {/if}
    {/if}

    {#if finalReadingTime}
        <span class="flex items-center whitespace-nowrap">
            ⏱️ {finalReadingTime} {variant === 'grid' ? 'min read' : 'min'}
        </span>
    {/if}
</div>
