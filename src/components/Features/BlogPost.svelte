<script context="module">
    import DOMPurify from 'dompurify';

    // Registered once per module, not once per component instance.
    DOMPurify.addHook('afterSanitizeAttributes', node => {
        if (node.tagName === 'A' && node.getAttribute('target') === '_blank') {
            node.setAttribute('rel', 'noopener noreferrer');
        }
    });
</script>

<script>
    import { currentLanguage } from '../../stores/contentStore.js';
    import { onMount } from 'svelte';
    import { fade } from 'svelte/transition';
    import { cubicInOut } from 'svelte/easing';
    import { Link, navigate } from 'svelte-routing';
    import { setPageMeta } from '../../stores/seoStore';
    import { blogDocumentTitle } from '../../utils/blogTitle';
    import { fetchBlogPost, fetchBlogPosts } from '../../utils/blogApi';
    import { getBlogUrl, getBlogShareUrl, getHomeUrl, navigateToBlogPost } from '../../utils/blogNavigation';
    import { blogLikesStore } from '../../stores/blogLikesStore';
    import BlogLikeButton from './BlogLikeButton.svelte';
    import PageLayout from '../Layout/PageLayout.svelte';
    import BlogPostImage from './BlogPostImage.svelte';
    import BlogToc from './BlogToc.svelte';
    import ShareButtons from './ShareButtons.svelte';
    import CtaBanner from './Shared/CtaBanner.svelte';
    import NavChevronButton from '../UI/NavChevronButton.svelte';
    import AuthorLinkedInLink from '../UI/AuthorLinkedInLink.svelte';
    import { BLOG_CATEGORIES, pillarUrl } from '../../data/blogCategories';
    import { AUTHOR } from '../../data/author';
    import BlogPostSkeleton from './BlogPostSkeleton.svelte';

    export let slug;

    let post = null;
    let loading = true;
    let error = null;
    let shareUrl = '';
    let allPosts = [];
    let previousPost = null;
    let nextPost = null;
    let isTransitioning = false;
    let isMounted = false;

    $: sanitizedContent = post?.content
        ? DOMPurify.sanitize(post.content, {
              USE_PROFILES: { html: true },
              ADD_ATTR: ['target']
          })
        : '';

    function parseSource(entry) {
        const raw = String(entry || '').trim();
        const urlMatch = raw.match(/https?:\/\/[^\s)]+/i);
        if (!urlMatch) {
            return { label: raw, url: '', suffix: '' };
        }
        const url = urlMatch[0].replace(/[.,;]+$/, '');
        const idx = raw.indexOf(url);
        const before = raw.slice(0, idx).replace(/[\s\-:]+$/, '').trim();
        const after = raw.slice(idx + url.length).replace(/^[\s,;]+/, '').trim();
        const cleanHost = url.replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/$/, '');
        const shortUrl = cleanHost.length > 38 ? `${cleanHost.slice(0, 35)}...` : cleanHost;
        return {
            label: before || shortUrl,
            url,
            suffix: after
        };
    }

    $: parsedSources = (Array.isArray(post?.sources) ? post.sources : [])
        .map(parseSource)
        .filter((s) => s.label);

    // Related Articles (Paket C): 2 bis 5 Treffer nach Kategorie (+2) und
    // gemeinsamen Tags (+1 je Tag), absteigend nach Score, dann Neu-zu-Alt.
    $: relatedPosts = (() => {
        if (!post) return [];
        const myTags = new Set(Array.isArray(post.tags) ? post.tags : []);
        return allPosts
            .filter((p) => p && p.slug && p.slug !== post.slug)
            .map((p) => {
                let score = 0;
                if (post.category && p.category === post.category) score += 2;
                const pTags = Array.isArray(p.tags) ? p.tags : [];
                for (const tag of pTags) {
                    if (myTags.has(tag)) score += 1;
                }
                return { post: p, score };
            })
            .filter((entry) => entry.score > 0)
            .sort((a, b) => {
                if (b.score !== a.score) return b.score - a.score;
                const dateA = String(a.post.isodate || a.post.datePublished || '');
                const dateB = String(b.post.isodate || b.post.datePublished || '');
                return dateB.localeCompare(dateA);
            })
            .slice(0, 5)
            .map((entry) => entry.post);
    })();

    $: backToPostsText = (() => {
        const lang = $currentLanguage || 'en';
        if (lang === 'de' || lang === 'de-CH') return 'Zurück zu Posts';
        return 'Back to Posts';
    })();

    $: postNotFoundText = (() => {
        const lang = $currentLanguage || 'en';
        if (lang === 'de' || lang === 'de-CH') return 'Post nicht gefunden';
        return 'Post not found';
    })();

    function navigateBack() {
        navigate('/blog/', { replace: false });
    }

    onMount(async () => {
        isMounted = true;
        loadPost();
        blogLikesStore.initialize().catch((err) => {
            console.warn('⚠️ [BlogPost] Likes-Initialisierung fehlgeschlagen:', err);
        });
    });

    function navigateToPrevious() {
        if (!previousPost || !previousPost.slug || isTransitioning || loading) return;
        isTransitioning = true;
        loading = true;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        navigateToBlogPost(previousPost.slug, false);
    }

    function navigateToNext() {
        if (!nextPost || !nextPost.slug || isTransitioning || loading) return;
        isTransitioning = true;
        loading = true;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        navigateToBlogPost(nextPost.slug, false);
    }

    $: if (slug && isMounted) {
        loadPost();
    }

    async function loadPost() {
        if (!slug) {
            error = 'Invalid post slug';
            loading = false;
            return;
        }

        try {
            loading = true;
            error = null;
            isTransitioning = false;

            allPosts = await fetchBlogPosts();
            const fetchedPost = await fetchBlogPost(slug);

            if (fetchedPost) {
                post = fetchedPost;
                shareUrl = getBlogShareUrl(post.slug || slug);

                const currentIndex = allPosts.findIndex((p) => p.slug === post.slug);
                if (currentIndex !== -1) {
                    previousPost = currentIndex < allPosts.length - 1 ? allPosts[currentIndex + 1] : null;
                    nextPost = currentIndex > 0 ? allPosts[currentIndex - 1] : null;
                }

                setPageMeta({
                    path: window.location.pathname,
                    title: blogDocumentTitle(post.title),
                    description:
                        post.excerpt ||
                        (post.content ? post.content.replace(/<[^>]*>/g, '').substring(0, 160) : '')
                });
            } else {
                post = null;
                error = postNotFoundText;
                console.warn('⚠️ [BlogPost] Post not found with slug:', slug);

                setPageMeta({
                    path: window.location.pathname,
                    title: postNotFoundText,
                    description: postNotFoundText,
                    noindex: true
                });
            }
        } catch (err) {
            console.error('❌ [BlogPost] Error fetching post:', err);
            post = null;
            error = err.message || postNotFoundText;
        } finally {
            loading = false;
        }
    }
</script>

<PageLayout pageTitle={post?.title || ''} pageDescription={post?.excerpt || ''} variant="blog">
    <!-- Golden-Ratio Featured Image (md:w-golden = 700px vs content-wrapper md:w-27 = 432px)
         mit nahtloser 35px-Konkav-Brücke (.blog-hero-bridge, 0px bei gap: 1rem) und
         exakt 50/50 auf der Trennlinie zentriertem 56px Back-to-Posts-Button. -->
    <div slot="before-content" class="relative w-full flex flex-col items-center {post && !loading && !error ? 'blog-hero-bridge' : ''}">
        {#if !loading && !error && post}
            <div class="relative w-full md:w-golden max-w-full">
                <div data-blog-hero-image class="w-full rounded-t-card rounded-b-none md:rounded-card shadow-xl overflow-hidden">
                    <BlogPostImage
                        image={post.image}
                        title={post.title}
                        category={post.category}
                        size="hero"
                        showCategory={true}
                        showFeaturedBadge={false}
                        showMeta={true}
                        isodate={post.isodate || post.datePublished}
                        dateModified={post.dateModified}
                        creator={post.creator}
                        readingTime={post.readingTime}
                        roundedClass="rounded-none"
                    />
                </div>

                <button
                    type="button"
                    on:click={navigateBack}
                    class="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1/2 z-20 inline-flex items-center justify-center gap-2 h-14 px-6 bg-yellow-500 hover:bg-yellow-600 text-black rounded-full font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 focus:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:ring-offset-2 whitespace-nowrap"
                    aria-label={backToPostsText}
                    title={backToPostsText}
                >
                    <span aria-hidden="true" class="text-lg leading-none">←</span>
                    <span>{backToPostsText}</span>
                </button>
            </div>
        {/if}
    </div>

    {#if loading || isTransitioning}
        <div in:fade={{ duration: 200, easing: cubicInOut }} out:fade={{ duration: 150, easing: cubicInOut }}>
            <BlogPostSkeleton count={1} />
        </div>
    {:else if error || !post}
        <div class="flex flex-col justify-center items-center py-12 notfound-min">
            <div class="text-center">
                <h1 class="text-4xl font-bold text-gray-900 dark:text-white mb-4">404</h1>
                <p class="text-red-500 dark:text-red-400 mb-6 text-lg">❌ {error || postNotFoundText}</p>
                <Link
                    to={getBlogUrl()}
                    class="hero-button hero-button-primary"
                    aria-label={backToPostsText}
                    title={backToPostsText}
                >
                    <span aria-hidden="true" class="text-lg leading-none">←</span>
                    <span>{backToPostsText}</span>
                </Link>
            </div>
        </div>
    {:else}
        <div class="container mx-auto pt-10 pb-4">
            <div class="w-full">
                <!-- Breadcrumbs matching BreadcrumbList JSON-LD -->
                <nav aria-label="Breadcrumb" class="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mb-4">
                    <Link to={getHomeUrl()} class="hover:text-yellow-600 dark:hover:text-yellow-400">Home</Link>
                    <span aria-hidden="true"> / </span>
                    <Link to={getBlogUrl()} class="hover:text-yellow-600 dark:hover:text-yellow-400">Blog</Link>
                    <span aria-hidden="true"> / </span>
                    <span aria-current="page" class="text-gray-700 dark:text-gray-200">{post.title}</span>
                </nav>

                <!-- Post Content -->
                <article
                    itemscope
                    itemtype="https://schema.org/BlogPosting"
                    class="prose max-w-none mb-6"
                >
                    <meta itemprop="headline" content={post.title} />
                    <div itemprop="articleBody">
                        <!-- eslint-disable-next-line svelte/no-at-html-tags -- mit DOMPurify bereinigt -->
                        {@html sanitizedContent}
                    </div>
                </article>

                <!-- Structured E-E-A-T Sources Block (Cookielier pattern) -->
                {#if parsedSources.length > 0}
                    <section
                        aria-labelledby="blog-sources-heading"
                        class="mb-6 p-4 rounded-input bg-white bg-opacity-75 dark:bg-aubergine-900 dark:bg-opacity-80 border border-gray-200 dark:border-aubergine-700"
                    >
                        <h2
                            id="blog-sources-heading"
                            class="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-orange-400 mb-2.5"
                        >
                            Sources & References
                        </h2>
                        <ol class="space-y-1.5 pl-4 list-decimal text-xs sm:text-sm text-gray-700 dark:text-gray-200">
                            {#each parsedSources as source, idx (idx)}
                                <li class="break-words">
                                    {#if source.url}
                                        <a
                                            href={source.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            title={source.url}
                                            class="text-yellow-700 dark:text-yellow-400 hover:underline km-external-link"
                                        >
                                            {source.label}
                                        </a>
                                    {:else}
                                        <span>{source.label}</span>
                                    {/if}
                                    {#if source.suffix}
                                        <span class="text-gray-500 dark:text-gray-400"> {source.suffix}</span>
                                    {/if}
                                </li>
                            {/each}
                        </ol>
                    </section>
                {/if}

                <!-- Compact Author E-E-A-T Card -->
                <aside
                    aria-label="About the author"
                    class="mb-6 p-4 rounded-input bg-white bg-opacity-75 dark:bg-aubergine-900 dark:bg-opacity-80 border border-gray-200 dark:border-aubergine-700 flex items-center gap-3.5"
                >
                    <img
                        src={AUTHOR.image}
                        alt={AUTHOR.imageAlt}
                        width="52"
                        height="52"
                        loading="lazy"
                        decoding="async"
                        class="w-12 h-12 rounded-full object-cover flex-shrink-0 border-2 border-yellow-400"
                    />
                    <div class="min-w-0 text-xs sm:text-sm leading-snug">
                        <p class="font-semibold text-gray-900 dark:text-white flex flex-wrap items-center gap-x-1.5">
                            <span>Written by</span>
                            <AuthorLinkedInLink label={AUTHOR.name} />
                            <span class="text-gray-400 font-normal" aria-hidden="true">·</span>
                            <Link
                                to={AUTHOR.url}
                                class="text-xs font-medium text-yellow-700 dark:text-yellow-400 hover:underline"
                            >
                                Author profile
                            </Link>
                        </p>
                        <p class="text-gray-600 dark:text-gray-300 mt-0.5">
                            {AUTHOR.jobTitle} · Creator of Keymoji (Switzerland).
                        </p>
                    </div>
                </aside>

                <!-- Shared Illustrated CTA Banner (compact md:px-6 & centered for narrow blog column) -->
                <div class="mb-8">
                    <CtaBanner
                        id="blog-post-cta-heading"
                        heading="Generate a unique password locally."
                        body="100% local Web Crypto. Zero storage."
                        primaryLabel="Try Generator"
                        primaryEmoji="🔑"
                        primaryHref={getHomeUrl()}
                        secondaryLabel="Entropy Check"
                        secondaryEmoji="🧮"
                        secondaryHref="/entropy/"
                        centered={true}
                        compact={true}
                    />
                </div>

                <!-- Related Articles -->
                <section class="mt-6" aria-label="Related articles">
                    {#if relatedPosts.length >= 2}
                        <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-3">Related articles</h2>
                        <ul class="space-y-2 text-sm">
                            {#each relatedPosts as related (related.slug)}
                                <li>
                                    <Link to={getBlogUrl(related.slug)} class="text-yellow-800 dark:text-yellow-400 hover:underline">
                                        {related.title}
                                    </Link>
                                </li>
                            {/each}
                        </ul>
                    {:else}
                        <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-3">More topics</h2>
                        <ul class="space-y-2 text-sm">
                            {#each BLOG_CATEGORIES as category (category.slug)}
                                <li>
                                    <Link to={pillarUrl(category)} class="text-yellow-800 dark:text-yellow-400 hover:underline">
                                        {category.label}
                                    </Link>
                                </li>
                            {/each}
                        </ul>
                    {/if}
                </section>

                <!-- Mobile Prev/Next Pager (< md) -->
                {#if previousPost || nextPost}
                    <div class="md:hidden grid grid-cols-2 gap-3 mt-6 pt-4 border-t border-gray-100 dark:border-gray-800">
                        <div>
                            {#if previousPost}
                                <button
                                    type="button"
                                    on:click={navigateToPrevious}
                                    disabled={isTransitioning}
                                    class="w-full h-14 px-3 rounded-full bg-powder-200 dark:bg-aubergine-900 text-xs font-semibold text-gray-900 dark:text-white flex items-center justify-center gap-1.5 shadow"
                                >
                                    <span aria-hidden="true">←</span>
                                    <span class="truncate">Previous</span>
                                </button>
                            {/if}
                        </div>
                        <div>
                            {#if nextPost}
                                <button
                                    type="button"
                                    on:click={navigateToNext}
                                    disabled={isTransitioning}
                                    class="w-full h-14 px-3 rounded-full bg-powder-200 dark:bg-aubergine-900 text-xs font-semibold text-gray-900 dark:text-white flex items-center justify-center gap-1.5 shadow"
                                >
                                    <span class="truncate">Next</span>
                                    <span aria-hidden="true">→</span>
                                </button>
                            {/if}
                        </div>
                    </div>
                {/if}

                <!-- Like and Share Buttons -->
                {#if !loading && !error && post}
                    {@const shareText = `${post.title} - ${shareUrl}`}
                    <div class="flex justify-between items-center border-t border-gray-100 dark:border-gray-800 pt-6 mt-8">
                        <BlogLikeButton slug={post.slug} />

                        <ShareButtons
                            {shareUrl}
                            {shareText}
                            title={post.title}
                            showNativeShare={true}
                        />
                    </div>
                {/if}
            </div>
        </div>
    {/if}
</PageLayout>

<!-- Desktop Fixed Left + Mobile Floating Neumorphic TOC -->
{#if !loading && !error && post?.headings?.length}
    <BlogToc headings={post.headings} />
{/if}

<!-- Desktop Fixed Navigation Buttons (bottom-24 so left rail stays clean for TOC) -->
{#if !loading && !error && post && (previousPost || nextPost)}
    {#if previousPost}
        <nav
            itemscope
            itemtype="https://schema.org/SiteNavigationElement"
            aria-label="Blog post navigation"
            class="fixed left-4 xl:left-6 bottom-24 z-40 hidden md:block"
        >
            <span itemprop="name" class="sr-only">Previous blog post navigation</span>
            <NavChevronButton
                direction="prev"
                disabled={isTransitioning}
                ariaLabel="Go to previous blog post: {previousPost.title}"
                title="Previous post: {previousPost.title}"
                on:click={navigateToPrevious}
            />
        </nav>
    {/if}

    {#if nextPost}
        <nav
            itemscope
            itemtype="https://schema.org/SiteNavigationElement"
            aria-label="Blog post navigation"
            class="fixed right-4 xl:right-6 bottom-24 z-40 hidden md:block"
        >
            <span itemprop="name" class="sr-only">Next blog post navigation</span>
            <NavChevronButton
                direction="next"
                disabled={isTransitioning}
                ariaLabel="Go to next blog post: {nextPost.title}"
                title="Next post: {nextPost.title}"
                on:click={navigateToNext}
            />
        </nav>
    {/if}
{/if}

<style>
    .notfound-min {
        min-height: 60vh;
    }

    a.km-external-link::after {
        content: '↗';
        display: inline-block;
        margin-left: 0.22em;
        font-size: 0.8em;
        line-height: 1;
        text-decoration: none;
        opacity: 0.85;
    }
</style>
