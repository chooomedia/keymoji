<!-- src/components/Features/BlogToc.svelte -->
<!-- E-E-A-T-S Inhaltsverzeichnis für Blog-Artikel:
     Desktop (lg+): fixed left rail mit aktivem Abschnitt + Lesefortschritt.
     Mobile/Tablet (< lg): kompaktes klappbares <details> oben im Artikel. -->
<script>
    import { onMount, onDestroy, tick } from 'svelte';

    export let headings = [];
    export let mode = 'fixed'; // 'fixed' | 'inline'

    $: items = (Array.isArray(headings) ? headings : []).filter(
        (h) => h && h.depth === 2 && h.id && h.text
    );

    let activeId = '';
    let readProgress = 0;
    let observer = null;

    function updateProgress() {
        if (typeof window === 'undefined') return;
        const doc = document.documentElement;
        const scrollable = doc.scrollHeight - window.innerHeight;
        if (scrollable <= 0) {
            readProgress = 0;
            return;
        }
        readProgress = Math.max(0, Math.min(100, Math.round((window.scrollY / scrollable) * 100)));
    }

    function setupObserver() {
        if (observer) {
            observer.disconnect();
            observer = null;
        }
        if (mode !== 'fixed' || typeof window === 'undefined' || !items.length) return;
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

    $: if (mode === 'fixed' && items.length && typeof window !== 'undefined') {
        tick().then(() => setupObserver());
    }

    onMount(() => {
        if (mode === 'fixed') {
            updateProgress();
            window.addEventListener('scroll', updateProgress, { passive: true });
            tick().then(() => setupObserver());
        }
    });

    onDestroy(() => {
        if (observer) observer.disconnect();
        if (typeof window !== 'undefined' && mode === 'fixed') {
            window.removeEventListener('scroll', updateProgress);
        }
    });
</script>

{#if items.length >= 2}
    {#if mode === 'fixed'}
        <aside
            aria-label="Table of contents"
            class="blog-toc-fixed hidden lg:block fixed left-4 xl:left-6 top-28 z-30 w-48 xl:w-56"
        >
            <nav
                aria-labelledby="blog-toc-heading"
                class="rounded-card p-4 bg-creme-500 bg-opacity-90 dark:bg-aubergine-900 dark:bg-opacity-90 backdrop-blur-md shadow-lg border border-white border-opacity-70 dark:border-aubergine-700"
            >
                <div class="w-full h-1 rounded-full bg-gray-200 dark:bg-aubergine-800 overflow-hidden mb-3" aria-hidden="true">
                    <div
                        class="h-full bg-yellow-500 dark:bg-orange-400 transition-all duration-150"
                        style="width: {readProgress}%"
                    ></div>
                </div>
                <p
                    id="blog-toc-heading"
                    class="text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-orange-400 mb-2.5"
                >
                    On this page
                </p>
                <ol class="blog-toc-list space-y-1.5 text-xs leading-snug overflow-y-auto pr-1">
                    {#each items as item (item.id)}
                        <li>
                            <a
                                href={`#${item.id}`}
                                class="block py-1 pl-2.5 border-l-2 transition-colors {activeId === item.id
                                    ? 'border-yellow-500 dark:border-orange-400 text-gray-900 dark:text-orange-400 font-semibold'
                                    : 'border-transparent text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-yellow-400 hover:border-gray-300 dark:hover:border-gray-600'}"
                                aria-current={activeId === item.id ? 'location' : undefined}
                            >
                                {item.text}
                            </a>
                        </li>
                    {/each}
                </ol>
            </nav>
        </aside>
    {:else}
        <details class="lg:hidden mb-6 rounded-input bg-white bg-opacity-75 dark:bg-aubergine-900 dark:bg-opacity-80 border border-gray-200 dark:border-aubergine-700 px-4 py-3">
            <summary class="cursor-pointer text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-orange-400 flex items-center justify-between">
                <span>On this page</span>
                <span class="text-xs font-normal text-gray-500 dark:text-gray-400">{items.length} sections</span>
            </summary>
            <ol class="mt-3 space-y-1.5 text-sm pl-4 list-decimal text-gray-700 dark:text-gray-200">
                {#each items as item (item.id)}
                    <li>
                        <a
                            href={`#${item.id}`}
                            class="hover:text-yellow-700 dark:hover:text-yellow-400 transition-colors"
                        >
                            {item.text}
                        </a>
                    </li>
                {/each}
            </ol>
        </details>
    {/if}
{/if}

<style>
    .blog-toc-list {
        max-height: calc(100vh - 18rem);
    }
</style>
