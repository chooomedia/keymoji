<!-- src/components/Features/BlogPostImage.svelte -->
<!-- Wiederverwendbare Komponente für Blog-Post-Bilder inkl. einheitlicher
     Meta- & Kategorie-Leiste im Bild (Detail, Featured Hero & Grid-Karten). -->

<script>
    import BlogPostMeta from './BlogPostMeta.svelte';

    export let image = null;
    export let title = '';
    export let category = '';
    export let isFeatured = false;
    export let size = 'regular'; // 'hero' | 'featured' | 'regular' | 'detail'
    export let showCategory = true;
    export let showFeaturedBadge = false;
    export let showMeta = false;
    export let isodate = null;
    export let dateModified = null;
    export let creator = '';
    export let readingTime = null;
    export let linkAuthor = false;
    export let truncateAuthor = null;
    export let roundedClass = 'rounded-card';

    let imageError = false;

    function normalizeImageUrl(url) {
        if (!url || url === '[empty]' || url.trim() === '') {
            return null;
        }
        if (url.startsWith('http://') || url.startsWith('https://')) {
            return url;
        }
        if (url.startsWith('/')) {
            return url;
        }
        return `/${url}`;
    }

    $: imageUrl = normalizeImageUrl(image);
    $: hasImage = imageUrl && !imageError;

    $: if (imageUrl) {
        imageError = false;
    }

    $: heightClass = (() => {
        if (size === 'hero' || size === 'detail') return 'h-80 sm:h-96';
        if (size === 'featured' || isFeatured) return 'h-64 md:h-96';
        return 'h-48 sm:h-56';
    })();

    $: altText = title || 'Blog post image';
    $: titleAttr = title || 'Blog post';
    $: hasTopBar = (showFeaturedBadge && isFeatured) || showMeta || (showCategory && category);
</script>

<div class="relative overflow-hidden {roundedClass}">
    {#if hasImage}
        <img
            src={imageUrl}
            alt={altText}
            title={titleAttr}
            class="w-full {heightClass} object-cover transition-transform duration-300 group-hover:scale-105 {roundedClass}"
            loading={isFeatured || size === 'hero' ? 'eager' : 'lazy'}
            decoding="async"
            fetchpriority={isFeatured || size === 'hero' ? 'high' : 'auto'}
            referrerpolicy="no-referrer"
            on:error={() => {
                imageError = true;
            }}
        />
    {:else}
        <div class="w-full {heightClass} bg-gray-200 dark:bg-aubergine-900 flex items-center justify-center {roundedClass}">
            <span class="text-8xl opacity-30 transition-transform duration-300 group-hover:scale-110" aria-hidden="true">🔑</span>
        </div>
    {/if}

    {#if hasTopBar}
        <div class="absolute top-4 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap items-center gap-2 min-w-0">
                {#if showFeaturedBadge && isFeatured}
                    <div class="blog-overlay-pill bg-orange-500 bg-opacity-90 dark:bg-orange-600 dark:bg-opacity-90 backdrop-blur-md text-white px-2.5 rounded-full text-xs font-semibold shadow-lg border border-orange-400 border-opacity-60 whitespace-nowrap">
                        ⭐ Newest
                    </div>
                {/if}

                {#if showMeta}
                    <BlogPostMeta
                        {isodate}
                        {dateModified}
                        {creator}
                        category=""
                        {readingTime}
                        showCreator={true}
                        showCategory={false}
                        {linkAuthor}
                        {truncateAuthor}
                        variant="overlay"
                    />
                {/if}
            </div>

            {#if showCategory && category}
                <div class="blog-overlay-pill bg-yellow-500 text-black px-2.5 rounded-full text-xs font-medium shadow-md flex-shrink-0 whitespace-nowrap">
                    {category}
                </div>
            {/if}
        </div>
    {/if}
</div>
