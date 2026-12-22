<script>
    import { onMount, onDestroy } from 'svelte';
    import { Link } from 'svelte-routing';
    import { fetchBlogPosts, getPrerenderedBlogPosts } from '../../utils/blogApi';
    import { getBlogUrl, getBlogShareUrl } from '../../utils/blogNavigation';
    import { translations } from '../../stores/contentStore.js';
    import { BLOG_CATEGORIES } from '../../data/blogCategories';

    import PageLayout from '../Layout/PageLayout.svelte';
    import { updateSeo } from '../../stores/seoStore';
    import BlogPostImage from './BlogPostImage.svelte';
    import BlogPostMeta from './BlogPostMeta.svelte';
    import HeartAnimation from './HeartAnimation.svelte';
    import BigHeartAnimation from './BigHeartAnimation.svelte';
    import Pagination from '../UI/Pagination.svelte';
    import BlogPostSkeleton from './BlogPostSkeleton.svelte';
    import ShareButtons from './ShareButtons.svelte';
    import BlogLikeButton from './BlogLikeButton.svelte';
    import { formatCanonicalUrl } from '../../utils/seo';
    import { blogLikesStore } from '../../stores/blogLikesStore';
    import { slide, fade } from 'svelte/transition';
    import { cubicInOut } from 'svelte/easing';
    
    // Prerender-Startpunkt (Hotfix 21.12.2026): Der Build injiziert die
    // Manifest-Einträge als <script type="application/json" id="blog-prerender">
    // in build/blog/index.html. Existieren die Daten, rendert die Liste sofort
    // statt erst nach dem Manifest-Fetch (Hydration statt Ersetzen). Ohne
    // Prerender-Daten (z. B. Dev-Server) gilt der bisherige Async-Pfad.
    const prerenderedPosts = getPrerenderedBlogPosts();
    let posts = prerenderedPosts !== null ? prerenderedPosts : [];
    let showHeartAnimation = false;
    let loading = prerenderedPosts === null;
    let error = null;
    let selectedCategory = 'all';
    let currentPage = 1;
    let isLoadingMore = false;
    let isTransitioning = false;
    let isDropdownOpen = false;
    let dropdownRef = null;
    let buttonRef = null;
    let showBigHeartAnimation = false; // Große zentrierte Herz-Animation für Success
    // Step 1b (22.12.2026): Die Listen-Bloecke (:413/:479) haben JS-animierte
    // Slide-Intros (Höhe 0 -> voll über 400 ms). Jeder Animationsframe ist ein
    // Layout-Shift; da .main-content min-h-screen + justify-center setzt,
    // zentriert die Seite bei jedem Frame neu und schiebt Header und
    // Content-Wrapper mit (Live-Befund: ~0.30 CLS auf /blog/ unter Slow 4G,
    // davon ~0.17 Erst-Mount-Intro und ~0.13 um den Manifest-Fetch herum).
    // Bis der erste Fetch settled, laufen die Transitionen als No-op;
    // danach (Seitenwechsel) animieren sie regulär.
    let transitionsEnabled = false;

    function gatedSlide(node, params) {
        if (!transitionsEnabled) return { duration: 0 };
        return slide(node, params);
    }
    
    // Feste Kategorieliste aus src/data/blogCategories.ts (Paket C): keine
    // Freitexte mehr. Kategorien ohne Artikel werden nicht angezeigt (leerer
    // Blog => nur "All").
    $: categoriesWithCounts = (() => {
        const countsByCategory = new Map();
        posts.forEach(post => {
            if (post.category) {
                countsByCategory.set(post.category, (countsByCategory.get(post.category) || 0) + 1);
            }
        });

        const entries = [{ category: 'all', label: 'All', count: posts.length }];
        for (const category of BLOG_CATEGORIES) {
            const count = countsByCategory.get(category.slug) || 0;
            if (count > 0) {
                entries.push({ category: category.slug, label: category.label, count });
            }
        }
        return entries;
    })();

    $: categories = categoriesWithCounts.map(c => c.category);

    $: selectedCategoryItem =
        categoriesWithCounts.find(c => c.category === selectedCategory) ||
        { category: 'all', label: 'All', count: 0 };
    
    $: filteredPosts = (() => {
        let filtered = posts;
        
        if (selectedCategory !== 'all') {
            filtered = filtered.filter(p => p.category === selectedCategory);
        }
        
        filtered = [...filtered].sort((a, b) => {
            const dateA = new Date(a.isodate || a.datePublished || 0);
            const dateB = new Date(b.isodate || b.datePublished || 0);
            return dateB - dateA;
        });
        
        return filtered;
    })();
    
    // 1 Newest Post + 3 weitere Posts = 4 Posts pro Seite
    const POSTS_PER_PAGE = 4;
    const INITIAL_POSTS = 1; // 1 Newest Post immer prominent
    
    $: totalPages = (() => {
        if (filteredPosts.length === 0) return 0;
        return Math.ceil(filteredPosts.length / POSTS_PER_PAGE);
    })();
    
    $: displayedPosts = (() => {
        if (filteredPosts.length === 0) return [];
        
        const startIndex = (currentPage - 1) * POSTS_PER_PAGE;
        const endIndex = startIndex + POSTS_PER_PAGE;
        return filteredPosts.slice(startIndex, endIndex);
    })();
    
    // Trenne newest Post von anderen Posts für besseres Layout
    $: newestPosts = currentPage === 1 ? displayedPosts.slice(0, INITIAL_POSTS) : [];
    $: otherPosts = currentPage === 1 ? displayedPosts.slice(INITIAL_POSTS) : displayedPosts;
    
    function truncateAuthor(author) {
        if (!author) return 'Unknown';
        const text = String(author);
        return text.length > 24 ? text.substring(0, 21) + '...' : text;
    }
    
    // Like-Erfolg/-Fehler vom geteilten BlogLikeButton: Herz-Animationen.
    function handleLikeSuccess() {
        showHeartAnimation = true;
        setTimeout(() => { showHeartAnimation = false; }, 1200);
        showBigHeartAnimation = true;
        setTimeout(() => { showBigHeartAnimation = false; }, 2000);
    }

    async function goToPage(page) {
        if (page < 1 || page > totalPages || page === currentPage || loading || isTransitioning) return;

        isTransitioning = true;
        isLoadingMore = true;
        currentPage = page;

        // Smooth scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });

        setTimeout(() => {
            isLoadingMore = false;
            isTransitioning = false;
        }, 400);
    }

    function handlePageChange(page) {
        goToPage(page);
    }
    
    function previousPage() {
        if (currentPage > 1) {
            goToPage(currentPage - 1);
        }
    }
    
    function nextPage() {
        if (currentPage < totalPages) {
            goToPage(currentPage + 1);
        }
    }
    
    function handleClickOutside(event) {
        if (isDropdownOpen && 
            !event.target.closest('#category-dropdown-menu') && 
            !event.target.closest('#category-toggle-button') &&
            !event.target.closest('#language-dropdown-menu') &&
            !event.target.closest('#language-toggle-button') &&
            !event.target.closest('#fixed-menu') &&
            !event.target.closest('[data-menu-type="donate"]')) {
            isDropdownOpen = false;
        }
    }
    
    function handleKeydown(event) {
        if (!isDropdownOpen) return;
        
        switch (event.key) {
            case 'Escape':
                isDropdownOpen = false;
                buttonRef?.focus();
                break;
            case 'ArrowDown':
                event.preventDefault();
                const firstMenuItem = dropdownRef?.querySelector('[role="menuitem"]');
                firstMenuItem?.focus();
                break;
        }
    }
    
    $: if (selectedCategory) {
        currentPage = 1;
        isDropdownOpen = false;
        setTimeout(() => {
        }, 100);
    }
    
    // Paket B (22.12.2026): Handoff des Pre-Screens auf dem Blog-Index. Der
    // Content-Slot #preload-content gehört hier (src/index.js lässt ihn auf
    // /^\/blog\/?$/ stehen): die statische Liste wird erst entfernt, wenn die
    // interaktive Liste bereit ist, damit eine crashende App nie eine leere
    // Seite hinter dem statischen Inhalt hinterlässt (#59-Vertrag). Mit
    // Prerender-Daten ist die Liste beim Mount bereit - die Entfernung läuft
    // dann synchron im Mount-Task und vor dem ersten Paint des Grids. Damit
    // entfällt der Listen→Grid-Shift (Live-Befund CLS 1.171) ohne min-height-
    // Reservierung; ohne Prerender-Daten (Dev-Server) bleibt der Async-Pfad.
    function removePreloadScreen() {
        const loader = document.getElementById('preload-loader');
        if (loader) loader.remove();
        const content = document.getElementById('preload-content');
        if (content) content.remove();
        const screen = document.getElementById('preload-screen');
        if (screen) screen.remove();
    }

    onMount(async () => {
        error = null;

        const handoffReady = prerenderedPosts !== null;
        if (handoffReady) removePreloadScreen();

        // 1. Inhalt zuerst (kritischer Pfad): Der Manifest-Fetch gleicht die
        //    Liste mit den Builds-Daten ab. Ein Fehler wird nur gesetzt, wenn
        //    kein Inhalt verfügbar ist (Prerender oder alter Fetch) - dann
        //    bleibt die statische Liste stehen, die Seite wird nie leer.
        try {
            const fetchedPosts = await fetchBlogPosts();
            if (Array.isArray(fetchedPosts)) {
                posts = fetchedPosts;
            } else if (posts.length === 0) {
                error = 'Failed to load blog posts.';
            }
        } catch (err) {
            console.error('❌ [BlogGrid] Error loading posts:', err);
            if (posts.length === 0) {
                error = err.message || 'Failed to load blog posts';
            }
        }

        loading = false;

        // Step 1b: erst jetzt, wo der erste Fetch settled (oder gesichert
        // gescheitert ist), Listentransitionen für Seitenwechsel freigeben.
        transitionsEnabled = true;

        // 2. Handoff ohne Prerender-Daten: erst nach dem Fetch entfernen,
        //    bei einem Fehler bleibt der statische Inhalt sichtbar.
        if (!error && !handoffReady) removePreloadScreen();

        // 3. Likes asynchron initialisieren (localStorage-Cache, Slug-Keying).
        //    Ein Fehler darf die Liste nie stoppen - der Like-Button zeigt in
        //    dem Fall 0 und funktioniert trotzdem (addLike hat eigenen Fehler-
        //    pfad).
        blogLikesStore.initialize().catch((err) => {
            console.warn('⚠️ [BlogGrid] Likes-Initialisierung fehlgeschlagen:', err);
        });

        try {
            const canonicalUrl = formatCanonicalUrl(window.location.pathname);
            updateSeo({
                title: $translations?.blog?.title || 'Blog',
                description: $translations?.blog?.description || 'Read our latest blog posts about emoji passwords, security, and more.',
                url: window.location.pathname,
                pageType: 'blog',
                canonical: canonicalUrl
            });

            document.addEventListener('click', handleClickOutside);
            document.addEventListener('keydown', handleKeydown);
        } catch (seoError) {
            console.warn('⚠️ [BlogGrid] SEO-Update fehlgeschlagen:', seoError);
        }
    });

    onDestroy(() => {
        document.removeEventListener('click', handleClickOutside);
        document.removeEventListener('keydown', handleKeydown);
    });
    
    $: pageTitle = $translations?.blog?.title || 'Blog';
    $: pageDescription = $translations?.blog?.description || 'Read our latest blog posts about emoji passwords, security, and more.';
</script>

<PageLayout {pageTitle} {pageDescription}>
{#if loading || isTransitioning}
    <div in:fade={{duration: 200, easing: cubicInOut}} out:fade={{duration: 150, easing: cubicInOut}}>
    <BlogPostSkeleton count={6} />
    </div>
    {:else if error}
        <div class="flex flex-col justify-center items-center py-12">
            <p class="text-red-500 dark:text-red-400 mb-4">❌ {error}</p>
            <button 
                on:click={() => window.location.reload()} 
                class="px-4 py-2 bg-yellow text-black rounded-full hover:scale-105 transition-transform">
                Retry
            </button>
        </div>
    {:else if posts.length === 0}
        <!-- Leer-Zustand: Manifest ohne Einträge (Build ohne freigegebene
             Artikel). Englischer Text: der Blog ist Englisch-only. -->
        <div class="flex flex-col justify-center items-center py-12 text-center">
            <p class="text-gray-500 dark:text-gray-400 mb-4">No articles published yet.</p>
            <a
                href="/"
                class="px-4 py-2 bg-yellow text-black rounded-full hover:scale-105 transition-transform"
            >
                Generate a memorable emoji password
            </a>
        </div>
{:else}
        {#if totalPages > 1}
            <Pagination 
                {currentPage}
                {totalPages}
                onPageChange={handlePageChange}
                isLoading={isLoadingMore || isTransitioning}
            />
        {/if}
        

        <div class="w-full mb-6 flex justify-center">
            <div class="relative inline-block w-full max-w-md">
                <button
                    id="category-toggle-button"
                    bind:this={buttonRef}
                    on:click={() => {
                        if (!isDropdownOpen) {
                            const languageMenu = document.querySelector('#language-dropdown-menu');
                            if (languageMenu) {
                                const languageButton = document.querySelector('#language-toggle-button');
                                if (languageButton && languageButton.getAttribute('aria-expanded') === 'true') {
                                    languageButton.click();
                                }
                            }
                        }
                        isDropdownOpen = !isDropdownOpen;
                    }}
                    class="w-full inline-flex items-center justify-between gap-3 px-6 py-3 h-14 bg-powder-50 text-black dark:bg-aubergine-900 dark:text-powder-50 rounded-full font-medium transition-all transform hover:scale-105 focus:scale-105 active:scale-95 focus:ring-2 focus:ring-yellow-50 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:focus:scale-100 disabled:active:scale-100"
                    aria-label="Filter by category"
                    aria-expanded={isDropdownOpen}
                    aria-haspopup="true"
                    aria-controls="category-dropdown-menu"
                >
                    <span class="truncate">
                        {selectedCategoryItem.label} ({selectedCategoryItem.count})
                    </span>
                    <svg 
                        class="w-4 h-4 flex-shrink-0 transition-transform duration-200 {isDropdownOpen ? 'transform rotate-180' : ''}" 
                        fill="none" 
                        stroke="currentColor" 
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                    >
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                    </svg>
                </button>
                
                {#if isDropdownOpen}
                    <div
                        id="category-dropdown-menu"
                        bind:this={dropdownRef}
                        class="absolute z-50 mt-2 w-full bg-white dark:bg-aubergine-900 rounded-xl shadow-xl overflow-hidden"
                        role="menu"
                        aria-orientation="vertical"
                        aria-labelledby="category-toggle-button"
                        aria-label="Category selection menu"
                    >
                        <div class="max-h-96 overflow-y-auto custom-scrollbar">
                            {#each categoriesWithCounts as item}
                                <button
                                    on:click={() => {
                                        selectedCategory = item.category;
                                        isDropdownOpen = false;
                                    }}
                                    on:keydown={(e) => {
                                        switch (e.key) {
                                            case 'Enter':
                                            case ' ':
                                                e.preventDefault();
                                                selectedCategory = item.category;
                                                isDropdownOpen = false;
                                                break;
                                            case 'ArrowDown':
                                                e.preventDefault();
                                                const nextItem = e.target.parentElement?.nextElementSibling?.querySelector('[role="menuitem"]');
                                                nextItem?.focus();
                                                break;
                                            case 'ArrowUp':
                                                e.preventDefault();
                                                const prevItem = e.target.parentElement?.previousElementSibling?.querySelector('[role="menuitem"]');
                                                prevItem?.focus();
                                                break;
                                        }
                                    }}
                                    class="w-full text-left px-6 py-3 text-sm font-medium transition-colors
                                        {selectedCategory === item.category
                                            ? 'bg-yellow-500 text-black dark:bg-yellow-500 dark:text-black'
                                            : 'text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-aubergine-800'}"
                                    role="menuitem"
                                    tabindex="-1"
                                    aria-label="Filter by {item.category === 'all' ? 'all categories' : item.label}"
                                >
                                    <div class="flex items-center justify-between gap-3">
                                        <span class="truncate">{item.label}</span>
                                        <span class="text-xs opacity-75 flex-shrink-0">({item.count})</span>
                                    </div>
                                </button>
                            {/each}
                        </div>
                    </div>
                {/if}
            </div>
        </div>


        <!-- Posts Container mit Transition -->
        <div class="w-full max-w-7xl mx-auto space-y-8 relative">
            {#key currentPage}
                {#if isTransitioning && isLoadingMore}
                    <!-- Skeleton während Transition -->
                    <div in:fade={{ duration: 200, easing: cubicInOut }} out:fade={{ duration: 150, easing: cubicInOut }}>
                        <BlogPostSkeleton count={4} />
                    </div>
                {:else}
                    <!-- Newest Post (prominent, nur auf Seite 1) -->
        {#if newestPosts.length > 0}
                        <div class="w-full space-y-8 mb-8" in:gatedSlide={{ duration: 400, easing: cubicInOut }} out:gatedSlide={{ duration: 300, easing: cubicInOut }}>
                {#each newestPosts as post (post.slug)}
                    {@const shareUrl = getBlogShareUrl(post.slug)}
                    {@const shareText = `${post.title} - ${shareUrl}`}

                    <article
                        itemscope
                        itemtype="https://schema.org/BlogPosting"
                        class="bg-white dark:bg-aubergine-900 rounded-xl shadow-md overflow-hidden transform transition-all duration-300 hover:shadow-xl group
                        w-full max-w-4xl lg:max-w-5xl xl:max-w-6xl mx-auto"
                    >
                        <Link to={getBlogUrl(post.slug)} class="block">
                            <BlogPostImage
                                image={post.image}
                                title={post.title}
                                category={post.category}
                                isFeatured={true}
                                size="featured"
                                showCategory={true}
                                showFeaturedBadge={true}
                            />

                            <div class="p-4 md:p-4 lg:p-6">
                                <BlogPostMeta
                                    isodate={post.isodate}
                                    creator={post.creator}
                                    category={post.category}
                                    readingTime={post.readingTime}
                                    showCreator={true}
                                    showCategory={false}
                                    variant="grid"
                                    truncateAuthor={truncateAuthor}
                                />

                                <h2
                                    itemprop="headline"
                                    class="text-2xl md:text-3xl lg:text-4xl font-bold mb-3 text-black dark:text-white group-hover:text-yellow transition-colors">
                                    {post.title}
                                </h2>

                                <p
                                    itemprop="description"
                                    class="text-gray-600 dark:text-gray-300 text-base md:text-lg lg:text-xl leading-relaxed">
                                    {post.excerpt}
                                </p>
                            </div>
                        </Link>

                        <!-- Like and Share Buttons as Chips - Same style as Detail View -->
                        <div class="px-4 md:px-4 lg:px-5 pb-2 md:pb-6 flex justify-between items-center border-t border-gray-100 dark:border-gray-800 pt-6 mt-8">
                            <BlogLikeButton slug={post.slug} on:likeSuccess={handleLikeSuccess} />

                            <ShareButtons
                                {shareUrl}
                                {shareText}
                                title={post.title}
                                showNativeShare={true}
                            />
                        </div>
                    </article>
    {/each}
            </div>
        {/if}
        
                    <!-- Other Posts -->
                    {#if otherPosts.length > 0}
                        <div class="w-full space-y-8" in:gatedSlide={{ duration: 400, easing: cubicInOut }} out:gatedSlide={{ duration: 300, easing: cubicInOut }}>
            {#each otherPosts as post (post.slug)}
                    {@const shareUrl = getBlogShareUrl(post.slug)}
                    {@const shareText = `${post.title} - ${shareUrl}`}

                    <article
                        itemscope
                        itemtype="https://schema.org/BlogPosting"
                        class="bg-white dark:bg-aubergine-900 rounded-xl shadow-md overflow-hidden transform transition-all duration-300 hover:shadow-xl group"
                    >
                        <Link to={getBlogUrl(post.slug)} class="block">
                            <BlogPostImage
                                image={post.image}
                                title={post.title}
                                category={post.category}
                                isFeatured={false}
                                size="regular"
                                showCategory={true}
                                showFeaturedBadge={false}
                            />

                            <div class="p-6">
                                <BlogPostMeta
                                    isodate={post.isodate}
                                    creator={post.creator}
                                    category={post.category}
                                    readingTime={post.readingTime}
                                    showCreator={true}
                                    showCategory={false}
                                    variant="grid"
                                    truncateAuthor={truncateAuthor}
                                />

                                <h2
                                    itemprop="headline"
                                    class="text-xl md:text-2xl font-bold mb-3 text-black dark:text-white group-hover:text-yellow transition-colors">
                                    {post.title}
                                </h2>

                                <p
                                    itemprop="description"
                                    class="text-gray-600 dark:text-gray-300 text-sm md:text-base leading-relaxed">
                                    {post.excerpt}
                                </p>
                            </div>
                        </Link>

                        <div class="px-6 pb-6 flex justify-between items-center border-t border-gray-100 dark:border-gray-800 pt-6 mt-2">
                            <BlogLikeButton slug={post.slug} on:likeSuccess={handleLikeSuccess} />

                            <ShareButtons
                                {shareUrl}
                                {shareText}
                                title={post.title}
                                showNativeShare={true}
                            />
                        </div>
                    </article>
            {/each}
                        </div>
            {/if}
                {/if}
            {/key}
        </div>
{/if}

<HeartAnimation show={showHeartAnimation} count={5} />

    <!-- Back to Top -->
    <div class="w-full text-center mt-4 mb-2">
        <button
            on:click={() => {
                const container = document.querySelector('.app-container');
                if (container) {
                    container.scrollTo({ top: 0, behavior: 'smooth' });
                } else {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                }
            }}
            class="flex w-full items-center justify-center gap-2 py-4 rounded-full font-medium transition-all transform hover:scale-105 focus:scale-105 active:scale-95 bg-powder-200 dark:bg-aubergine-950 text-black dark:text-powder-50 border border-transparent hover:border-yellow-300 focus:border-yellow-300 active:border-yellow-400 focus:ring-2 focus:ring-yellow-50 focus:ring-offset-2 focus:outline-none"
            aria-label={$translations?.versionHistory?.backToTop || 'Back to top'}
            title={$translations?.versionHistory?.backToTop || 'Back to top'}
        >
            <span class="text-xl">↑</span>
            <span>{$translations?.versionHistory?.backToTop || 'Back to top'}</span>
        </button>
    </div>
</PageLayout>

<!-- Fixed Navigation Buttons (Left/Right) - Outside PageLayout like FixedMenu -->
{#if totalPages > 1 && !loading && !error}
<nav 
    itemscope 
    itemtype="https://schema.org/SiteNavigationElement"
    aria-label="Blog pagination navigation"
    class="fixed left-4 top-1/2 -translate-y-1/2 z-50 hidden md:block"
>
    <span itemprop="name" class="sr-only">Previous page navigation</span>
    <button
        on:click={previousPage}
        disabled={currentPage === 1 || isLoadingMore || isTransitioning}
        class="btn border-4 p-4 border-creme-500 dark:border-aubergine-800 dark:text-white bg-powder-300 dark:bg-aubergine-900 w-16 h-16 rounded-full flex items-center justify-center transition-all transform hover:scale-105 focus:scale-105 active:scale-95 focus:ring-2 focus:ring-yellow-50 focus:ring-offset-2 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:focus:scale-100 disabled:active:scale-100"
        aria-label="Go to previous page, page {currentPage - 1} of {totalPages}"
        aria-disabled={currentPage === 1 || isLoadingMore || isTransitioning}
        title="Previous page (Page {currentPage - 1} of {totalPages})"
        type="button"
    >
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
    </button>
</nav>

<nav 
    itemscope 
    itemtype="https://schema.org/SiteNavigationElement"
    aria-label="Blog pagination navigation"
    class="fixed right-4 top-1/2 -translate-y-1/2 z-50 hidden md:block"
>
    <span itemprop="name" class="sr-only">Next page navigation</span>
    <button
        on:click={nextPage}
        disabled={currentPage === totalPages || isLoadingMore || isTransitioning}
        class="btn border-4 p-4 border-creme-500 dark:border-aubergine-800 dark:text-white bg-powder-300 dark:bg-aubergine-900 w-16 h-16 rounded-full flex items-center justify-center transition-all transform hover:scale-105 focus:scale-105 active:scale-95 focus:ring-2 focus:ring-yellow-50 focus:ring-offset-2 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:focus:scale-100 disabled:active:scale-100"
        aria-label="Go to next page, page {currentPage + 1} of {totalPages}"
        aria-disabled={currentPage === totalPages || isLoadingMore || isTransitioning}
        title="Next page (Page {currentPage + 1} of {totalPages})"
        type="button"
    >
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
        </svg>
    </button>
</nav>
{/if}

<!-- Heart Animations -->
<!-- Große fliegende Herzen (wie in BlogPost) -->
<HeartAnimation show={showHeartAnimation} count={5} />

<!-- Große zentrierte Herz-Animation für Success -->
<BigHeartAnimation show={showBigHeartAnimation} />

<!-- Button Heart Particles - Kleine fliegende Herzen um jeden Button -->
