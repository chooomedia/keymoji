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
    import { currentLanguage, showShareMenu, translations } from '../../stores/contentStore.js';
    import { onMount } from 'svelte';
    import { fade } from 'svelte/transition';
    import { cubicInOut } from 'svelte/easing';
    import { Link, navigate } from 'svelte-routing';
    import { updateSeo } from '../../stores/seoStore';
    import { fetchBlogPost, fetchBlogPosts } from '../../utils/blogApi';
    import { getBlogUrl, getBlogShareUrl, getHomeUrl } from '../../utils/blogNavigation';
    import { blogLikesStore } from '../../stores/blogLikesStore';
    import BlogLikeButton from './BlogLikeButton.svelte';
    import PageLayout from '../Layout/PageLayout.svelte';
    import BlogPostImage from './BlogPostImage.svelte';
    import BlogPostMeta from './BlogPostMeta.svelte';
    import HeartAnimation from './HeartAnimation.svelte';
    import ShareButtons from './ShareButtons.svelte';
    import { formatCanonicalUrl } from '../../utils/seo';
    import { BLOG_CATEGORIES, pillarUrl } from '../../data/blogCategories';
    import BlogPostSkeleton from './BlogPostSkeleton.svelte';
    import { navigateToBlogPost } from '../../utils/blogNavigation';
  
    export let slug;
    
    let post = null;
    let loading = true;
    let error = null;
    let shareUrl = '';
    let showHeartAnimation = false;
    let allPosts = [];
    let previousPost = null;
    let nextPost = null;
    let isTransitioning = false;
    let isMounted = false;

    $: sanitizedContent = post?.content
        ? DOMPurify.sanitize(post.content, { USE_PROFILES: { html: true } })
        : '';

    // Related Articles (Paket C): 2 bis 5 Treffer nach Kategorie (+2) und
    // gemeinsamen Tags (+1 je Tag), absteigend nach Score, dann Neu-zu-Alt.
    // Unter zwei Treffern greift im Template der Fallback auf die vier
    // Pillar-Seiten (seo-cluster-Regel: keine Waisen, bidirektionale Links).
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
  
    // Translations for 404 page
    $: backToPostsText = (() => {
        const lang = $currentLanguage || 'en';
        if (lang === 'de') return 'Zurück zu Posts';
        if (lang === 'en') return 'Back to Posts';
        return 'Back to Posts'; // Fallback for all other languages
    })();
    
    $: postNotFoundText = (() => {
        const lang = $currentLanguage || 'en';
        if (lang === 'de') return 'Post nicht gefunden';
        if (lang === 'en') return 'Post not found';
        return 'Post not found'; // Fallback for all other languages
    })();
  
    function navigateBack() {
        const lang = $currentLanguage || 'en';
        const blogPath = lang === 'en' ? '/blog' : `/${lang}/blog`;
        navigate(blogPath, { replace: true });
    }
  
    onMount(async () => {
        isMounted = true;
        // Inhalt zuerst; Likes asynchron initialisieren (localStorage-Cache,
        // Slug-Keying), damit ein Fehler die Seite nie stoppt.
        loadPost();
        blogLikesStore.initialize().catch((err) => {
            console.warn('⚠️ [BlogPost] Likes-Initialisierung fehlgeschlagen:', err);
        });
    });
    
    function navigateToPrevious() {
        if (!previousPost || !previousPost.slug || isTransitioning || loading) return;
        isTransitioning = true;
        loading = true; // Show skeleton during navigation
        window.scrollTo({ top: 0, behavior: 'smooth' });
        navigateToBlogPost(previousPost.slug, false);
    }
    
    function navigateToNext() {
        if (!nextPost || !nextPost.slug || isTransitioning || loading) return;
        isTransitioning = true;
        loading = true; // Show skeleton during navigation
        window.scrollTo({ top: 0, behavior: 'smooth' });
        navigateToBlogPost(nextPost.slug, false);
    }
    
    // Reload post when slug changes (for navigation between posts)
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
            
            // Statische Manifest-Datei für Previous/Next-Navigation.
            allPosts = await fetchBlogPosts();

        const fetchedPost = await fetchBlogPost(slug);
        
        if (fetchedPost) {
          post = fetchedPost;
          shareUrl = getBlogShareUrl(post.slug || slug);
                
                // Finde Previous/Next Post im Array (Manifest ist nach Datum sortiert).
                const currentIndex = allPosts.findIndex(p => p.slug === post.slug);
                
                if (currentIndex !== -1) {
                    // Previous Post (höherer Index = neuer)
                    previousPost = currentIndex < allPosts.length - 1 ? allPosts[currentIndex + 1] : null;
                    // Next Post (niedrigerer Index = älter)
                    nextPost = currentIndex > 0 ? allPosts[currentIndex - 1] : null;
                }
        
        // Update SEO for blog post
          const canonicalUrl = formatCanonicalUrl(window.location.pathname);
          updateSeo({
            title: post.title,
            description: post.excerpt || (post.content ? post.content.replace(/<[^>]*>/g, '').substring(0, 160) : ''),
            url: window.location.pathname,
            pageType: 'blog',
            image: post.image,
            canonical: canonicalUrl
          });
          
          // JSON-LD (BlogPosting + BreadcrumbList) steht bereits im statischen
          // Shell-HTML (scripts/generate-blog-static.js, scripts/lib/schema.js);
          // die Runtime injiziert keine Structured Data mehr (P1, E5).
        } else {
          // Post nicht gefunden - 404
          post = null;
          error = postNotFoundText; // Verwende übersetzten Text
          console.warn('⚠️ [BlogPost] Post not found with slug:', slug);
          
          // Update SEO for 404 page. noindex als Defense in Depth: der
          // Server liefert bei unbekannten Slugs 404/410, aber wenn die SPA
          // diesen Zweig je mit HTTP 200 erreicht, darf die Seite nicht
          // indexiert werden (E1).
          updateSeo({
            title: postNotFoundText,
            description: postNotFoundText,
            url: window.location.pathname,
            pageType: 'blog',
            canonical: formatCanonicalUrl(window.location.pathname),
            noindex: true
          });
        }
      } catch (err) {
        console.error('❌ [BlogPost] Error fetching post:', err);
        post = null;
        error = err.message || postNotFoundText; // Verwende übersetzten Text als Fallback
      } finally {
        loading = false;
      }
    }
  
</script>
  
    <PageLayout pageTitle={post?.title || ''} pageDescription={post?.excerpt || ''}>
    <!-- Back Button - Liegt ZUR HÄLFTE auf content-wrapper Rand -->
    <div slot="before-content" class="relative w-full flex justify-center -mb-14">
        {#if !loading && !error && post}
            <button 
                on:click={navigateBack}
                class="inline-flex items-center gap-2 px-6 py-3 bg-yellow-500 text-black rounded-full font-medium shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 focus:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:ring-offset-2 z-20"
                aria-label={backToPostsText}
                title={backToPostsText}
            >
                <span class="text-lg">←</span>
                <span class="font-semibold">{backToPostsText}</span>
            </button>
        {/if}
    </div>

    {#if loading || isTransitioning}
        <div in:fade={{duration: 200, easing: cubicInOut}} out:fade={{duration: 150, easing: cubicInOut}}>
            <BlogPostSkeleton count={1} />
        </div>
    {:else if error || !post}
        <!-- 404 Error Page - Übersetzt -->
        <div class="flex flex-col justify-center items-center py-12 min-h-[60vh]">
            <div class="text-center">
                <h1 class="text-4xl font-bold text-gray-900 dark:text-white mb-4">404</h1>
                <p class="text-red-500 dark:text-red-400 mb-6 text-lg">❌ {error || postNotFoundText}</p>
            <Link 
                to={getBlogUrl()} 
                    class="inline-flex items-center gap-2 px-6 py-3 bg-yellow-500 text-black rounded-full font-medium shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 focus:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:ring-offset-2"
                    aria-label={backToPostsText}
                    title={backToPostsText}>
                    <span class="text-lg">←</span>
                    <span>{backToPostsText}</span>
            </Link>
            </div>
        </div>
    {:else}
        <!-- Content Container - Filigranes Spacing oben -->
        <div class="container mx-auto py-4">
            <div class="max-w-4xl mx-auto">
                <!-- Breadcrumbs (Paket C): Home > Blog > Article, sichtbares Markup
                     passend zur BreadcrumbList in der JSON-LD -->
                <nav aria-label="Breadcrumb" class="text-sm text-gray-500 dark:text-gray-400 mb-4">
                    <Link to={getHomeUrl()} class="hover:text-yellow-500">Home</Link>
                    <span aria-hidden="true"> / </span>
                    <Link to={getBlogUrl()} class="hover:text-yellow-500">Blog</Link>
                    <span aria-hidden="true"> / </span>
                    <span aria-current="page" class="text-gray-700 dark:text-gray-200">{post.title}</span>
                </nav>

                <!-- Post Meta Information (Date, Creator, Reading Time) - In Content Area with proper spacing -->
                <BlogPostMeta
                    isodate={post.isodate}
                    creator={post.creator}
                    category=""
                    readingTime={post.readingTime}
                    showCreator={true}
                    variant="detail"
                />
                
                <!-- Post Image -->
                <div class="mb-8">
                    <BlogPostImage
                        image={post.image}
                        title={post.title}
                        category={post.category}
                        size="detail"
                        showCategory={true}
                        showFeaturedBadge={false}
                    />
                </div>
  
            <!-- Post Content -->
            <article 
                itemscope 
                itemtype="https://schema.org/BlogPosting"
                class="prose prose-gray dark:prose-invert dark:text-gray-200 max-w-none mb-4">
                <h1 itemprop="headline" class="sr-only">{post.title}</h1>
                <div itemprop="articleBody">
                    {@html sanitizedContent}
                </div>
            </article>
  
            <!-- CTA Section -->
            <section class="bg-white dark:bg-aubergine-900 border border-gray-200 dark:border-gray-700 rounded-xl p-8 text-center">
                <h2 class="text-2xl font-bold mb-4 text-black dark:text-white">Want to create your own secure emoji passwords?</h2>
                <p class="mb-6 text-gray-700 dark:text-gray-300">Try Keymoji now and enhance your online security with unique emoji combinations.</p>
                <Link 
                    to={getHomeUrl()}
                    class="inline-block bg-yellow-500 hover:bg-yellow-600 text-black px-8 py-3 rounded-full font-medium hover:scale-105 focus:scale-105 active:scale-95 transition-all transform focus:ring-2 focus:ring-yellow-400 focus:ring-offset-2"
          aria-label="Generate a memorable emoji password with Keymoji"
          title="Keymoji - Emoji Password Generator"
        >
          Generate a memorable emoji password
                </Link>
      </section>

            <!-- Related Articles (Paket C): 2 bis 5 Treffer nach Kategorie/Tags;
                 Fallback: die vier Pillar-Seiten, damit nie ohne interne
                 Verlinkung dasteht (seo-cluster: keine Waisen). -->
            <section class="mt-8" aria-label="Related articles">
                {#if relatedPosts.length >= 2}
                    <h2 class="text-xl font-semibold text-gray-900 dark:text-white mb-3">Related articles</h2>
                    <ul class="space-y-2">
                        {#each relatedPosts as related (related.slug)}
                            <li>
                                <Link to={getBlogUrl(related.slug)} class="text-yellow-500 hover:underline">{related.title}</Link>
                            </li>
                        {/each}
                    </ul>
                {:else}
                    <h2 class="text-xl font-semibold text-gray-900 dark:text-white mb-3">More topics</h2>
                    <ul class="space-y-2">
                        {#each BLOG_CATEGORIES as category (category.slug)}
                            <li>
                                <Link to={pillarUrl(category)} class="text-yellow-500 hover:underline">{category.label}</Link>
                            </li>
                        {/each}
                    </ul>
                {/if}
            </section>

            <!-- Like and Share Buttons as Chips - Same Style as BlogGrid -->
            {#if !loading && !error && post}
                {@const shareText = `${post.title} - ${shareUrl}`}
                <div class="flex justify-between items-center border-t border-gray-100 dark:border-gray-800 pt-6 mt-8">
                    <BlogLikeButton
                        slug={post.slug}
                        on:likeSuccess={() => {
                            showHeartAnimation = true;
                            setTimeout(() => { showHeartAnimation = false; }, 1200);
                        }}
                    />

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
    
    <!-- Heart Animation -->
    <HeartAnimation show={showHeartAnimation} count={5} />
</PageLayout>

<!-- Fixed Navigation Buttons (Previous/Next Post) - Outside PageLayout -->
{#if !loading && !error && post && (previousPost || nextPost)}
<nav 
    itemscope 
    itemtype="https://schema.org/SiteNavigationElement"
    aria-label="Blog post navigation"
    class="fixed left-4 top-1/2 -translate-y-1/2 z-50 hidden md:block"
>
    {#if previousPost}
        <span itemprop="name" class="sr-only">Previous blog post navigation</span>
        <button
            on:click={navigateToPrevious}
            disabled={isTransitioning}
            class="btn border-4 p-4 border-creme-500 dark:border-aubergine-800 dark:text-white bg-powder-300 dark:bg-aubergine-900 w-16 h-16 rounded-full flex items-center justify-center transition-all transform hover:scale-105 focus:scale-105 active:scale-95 focus:ring-2 focus:ring-yellow-50 focus:ring-offset-2 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:focus:scale-100 disabled:active:scale-100"
            aria-label="Go to previous blog post: {previousPost.title}"
            aria-disabled={isTransitioning}
            title="Previous post: {previousPost.title}"
            type="button"
        >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
            </svg>
        </button>
    {/if}
</nav>

<nav 
    itemscope 
    itemtype="https://schema.org/SiteNavigationElement"
    aria-label="Blog post navigation"
    class="fixed right-4 top-1/2 -translate-y-1/2 z-50 hidden md:block"
>
    {#if nextPost}
        <span itemprop="name" class="sr-only">Next blog post navigation</span>
        <button
            on:click={navigateToNext}
            disabled={isTransitioning}
            class="btn border-4 p-4 border-creme-500 dark:border-aubergine-800 dark:text-white bg-powder-300 dark:bg-aubergine-900 w-16 h-16 rounded-full flex items-center justify-center transition-all transform hover:scale-105 focus:scale-105 active:scale-95 focus:ring-2 focus:ring-yellow-50 focus:ring-offset-2 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:focus:scale-100 disabled:active:scale-100"
            aria-label="Go to next blog post: {nextPost.title}"
            aria-disabled={isTransitioning}
            title="Next post: {nextPost.title}"
            type="button"
        >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
        </button>
    {/if}
</nav>
{/if}
