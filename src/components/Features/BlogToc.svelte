<!-- src/components/Features/BlogToc.svelte -->
<!-- Neumorphisches E-E-A-T-S Inhaltsverzeichnis für Blog-Artikel:
     Desktop (lg+): fixed left soft-3D neumorphic rail.
     Mobile/Tablet (< lg): schwebender neumorphischer 56x56 Trigger + Slide-Up-Sheet.
     Speist zudem den 4px-Lesefortschritts-Rahmen um #fixed-menu-nav. -->
<script>
    import { onMount, onDestroy, tick } from 'svelte';
    import { fade, fly } from 'svelte/transition';
    import { setReadingProgress, resetReadingProgress } from '../../stores/readingProgressStore.js';

    export let headings = [];

    $: items = (Array.isArray(headings) ? headings : []).filter(
        (h) => h && h.depth === 2 && h.id && h.text
    );

    let activeId = '';
    let mobileOpen = false;
    let observer = null;

    function updateProgress() {
        if (typeof window === 'undefined') return;
        const doc = document.documentElement;
        const scrollable = doc.scrollHeight - window.innerHeight;
        if (scrollable <= 0) {
            setReadingProgress(0);
            return;
        }
        const pct = Math.max(0, Math.min(100, (window.scrollY / scrollable) * 100));
        setReadingProgress(pct);
    }

    function setupObserver() {
        if (observer) {
            observer.disconnect();
            observer = null;
        }
        if (typeof window === 'undefined' || !items.length) return;
        if (!('IntersectionObserver' in window)) return;

        activeId = items[0].id;
        observer = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter((entry) => entry.isIntersecting)
                    .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
                if (visible.length > 0 && visible[0].target.id) {
                    activeId = visible[0].target.id;
                }
            },
            {
                rootMargin: '-110px 0px -65% 0px',
                threshold: [0, 1]
            }
        );

        items.forEach((item) => {
            const el = document.getElementById(item.id);
            if (el) observer.observe(el);
        });
    }

    function handleKeydown(event) {
        if (event.key === 'Escape' && mobileOpen) {
            mobileOpen = false;
        }
    }

    function jumpTo(id) {
        mobileOpen = false;
        activeId = id;
    }

    $: if (items.length && typeof window !== 'undefined') {
        tick().then(() => {
            setupObserver();
            updateProgress();
        });
    }

    onMount(() => {
        updateProgress();
        window.addEventListener('scroll', updateProgress, { passive: true });
        window.addEventListener('resize', updateProgress, { passive: true });
        document.addEventListener('keydown', handleKeydown);
        tick().then(() => setupObserver());
    });

    onDestroy(() => {
        if (observer) observer.disconnect();
        if (typeof window !== 'undefined') {
            window.removeEventListener('scroll', updateProgress);
            window.removeEventListener('resize', updateProgress);
            document.removeEventListener('keydown', handleKeydown);
        }
        resetReadingProgress();
    });
</script>

{#if items.length >= 2}
    <!-- Desktop Fixed Left Neumorphic TOC (lg+) -->
    <aside
        aria-label="Table of contents"
        class="blog-toc-fixed hidden lg:block fixed left-4 xl:left-6 top-28 z-30 w-48 xl:w-56"
    >
        <nav
            aria-labelledby="blog-toc-heading"
            class="km-neumorphic rounded-card p-4"
        >
            <p
                id="blog-toc-heading"
                class="km-neumorphic-heading text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-orange-400 mb-3 px-1"
            >
                On this page
            </p>
            <ol class="blog-toc-list space-y-1 text-xs leading-snug overflow-y-auto pr-1">
                {#each items as item (item.id)}
                    <li>
                        <a
                            href={`#${item.id}`}
                            on:click={() => (activeId = item.id)}
                            class="block py-1.5 px-2.5 rounded-xl transition-all {activeId === item.id
                                ? 'km-neumorphic-inset text-gray-900 dark:text-orange-400 font-semibold'
                                : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-yellow-400'}"
                            aria-current={activeId === item.id ? 'location' : undefined}
                        >
                            {item.text}
                        </a>
                    </li>
                {/each}
            </ol>
        </nav>
    </aside>

    <!-- Mobile/Tablet Floating Neumorphic 56x56 TOC Trigger (< lg) -->
    <div class="lg:hidden fixed left-4 bottom-24 z-40">
        <button
            type="button"
            on:click={() => (mobileOpen = !mobileOpen)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-blog-toc-sheet"
            aria-label={mobileOpen ? 'Close table of contents' : 'Open table of contents'}
            title="On this page"
            class="km-neumorphic icon-button-56 text-gray-900 dark:text-orange-400 text-lg font-semibold"
        >
            <span aria-hidden="true">{mobileOpen ? '✕' : '📑'}</span>
        </button>
    </div>

    {#if mobileOpen}
        <div
            class="lg:hidden fixed inset-0 z-50 bg-black bg-opacity-40 backdrop-blur-sm flex items-end justify-center px-4 pb-24"
            on:click|self={() => (mobileOpen = false)}
            transition:fade={{ duration: 160 }}
        >
            <nav
                id="mobile-blog-toc-sheet"
                aria-label="Table of contents"
                class="km-neumorphic rounded-card w-full max-w-md p-5"
                transition:fly={{ y: 24, duration: 200 }}
            >
                <div class="flex items-center justify-between mb-3">
                    <p class="km-neumorphic-heading text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-orange-400">
                        On this page
                    </p>
                    <button
                        type="button"
                        on:click={() => (mobileOpen = false)}
                        aria-label="Close table of contents"
                        class="text-xs font-semibold px-2.5 py-1 rounded-full text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                    >
                        ✕
                    </button>
                </div>
                <ol class="blog-toc-mobile-list space-y-1.5 text-sm overflow-y-auto pr-1">
                    {#each items as item (item.id)}
                        <li>
                            <a
                                href={`#${item.id}`}
                                on:click={() => jumpTo(item.id)}
                                class="block py-2 px-3 rounded-xl transition-all {activeId === item.id
                                    ? 'km-neumorphic-inset text-gray-900 dark:text-orange-400 font-semibold'
                                    : 'text-gray-700 dark:text-gray-200 hover:text-yellow-700 dark:hover:text-yellow-400'}"
                                aria-current={activeId === item.id ? 'location' : undefined}
                            >
                                {item.text}
                            </a>
                        </li>
                    {/each}
                </ol>
            </nav>
        </div>
    {/if}
{/if}

<style>
    .blog-toc-list {
        max-height: calc(100vh - 18rem);
    }

    .blog-toc-mobile-list {
        max-height: 48vh;
    }
</style>
