<!-- src/components/Features/BlogLikeButton.svelte -->
<!-- Like-Button für Blog-Artikel (Paket P1, E7: drei kopierte Blöcke in
     BlogGrid und BlogPost werden durch diese eine Komponente ersetzt).
     Keying auf Artikel-Slug; Zustand und Persistenz laufen über
     blogLikesStore (localStorage-Cache + Antwort des Like-Endpoints). -->

<script>
    import { createEventDispatcher } from 'svelte';
    import { blogLikesStore, getPostLikes } from '../../stores/blogLikesStore';
    import ButtonHeartParticles from './ButtonHeartParticles.svelte';

    /** Artikel-Slug (Manifest-/post.json-Schlüssel). */
    export let slug;

    const dispatch = createEventDispatcher();

    let liking = false;
    let status = null; // 'success' | 'error' | null
    let animating = false;
    let particlesShow = false;
    let buttonElement = null;

    // Hotfix 21.12.2026: getPostLikes ist eine Store-Factory, kein Store selbst.
    // $ darf nur auf Store-Variablen, nie direkt aufrufe ($getPostLikes(slug)
    // warf "'getPostLikes' is not a store with a 'subscribe' method" und riss
    // den gesamten Blog-Grid-Baum). Erst den Readable in eine Variable
    // speichern, dann abonnieren; Defensive-default gegen leere Emissionen.
    $: likeStore = getPostLikes(slug);
    $: likeStatus = $likeStore || { liked: false, likes: 0 };
    $: displayLikes = likeStatus.likes;
    $: userLiked = likeStatus.liked;

    async function handleClick() {
        if (!slug || liking || userLiked) return;

        liking = true;
        status = null;

        // Button-Bounce und Partikel-Animation starten sofort (UI-Feedback).
        animating = true;
        setTimeout(() => { animating = false; }, 600);
        particlesShow = true;
        setTimeout(() => { particlesShow = false; }, 1100);

        try {
            const result = await blogLikesStore.addLike(slug, true);
            liking = false;

            if (result && result.success) {
                status = 'success';
                dispatch('likeSuccess', { slug });
                setTimeout(() => { if (status === 'success') status = null; }, 2000);
            } else {
                status = 'error';
                dispatch('likeError', { slug, error: (result && result.error) || 'Like failed' });
                setTimeout(() => { if (status === 'error') status = null; }, 2000);
            }
        } catch (error) {
            liking = false;
            status = 'error';
            dispatch('likeError', { slug, error: (error && error.message) || 'Like failed' });
            setTimeout(() => { if (status === 'error') status = null; }, 2000);
        }
    }
</script>

<button
    data-like-button-id={slug}
    bind:this={buttonElement}
    on:click|stopPropagation={handleClick}
    aria-label={userLiked ? 'You already liked this post' : 'Like the blog post'}
    title={userLiked ? 'Already liked' : 'Like'}
    disabled={liking || userLiked}
    class="inline-flex items-center gap-1.5 px-3 py-1.5 h-8 bg-white dark:bg-aubergine-800 border border-gray-200 dark:border-gray-700 rounded-full text-xs font-medium hover:bg-gray-50 dark:hover:bg-aubergine-700 transition-all transform hover:scale-105 focus:scale-105 active:scale-95 focus:ring-2 focus:ring-red-300 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed relative overflow-visible"
>
    <span class="text-base relative inline-block {animating ? 'animate-heart-bounce' : ''}">{userLiked ? '❤️' : '🤍'}</span>
    {#if liking}
        <svg class="animate-spin h-4 w-4 text-gray-700 dark:text-gray-300" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
    {:else if status === 'success'}
        <svg class="h-4 w-4 text-green-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
        </svg>
    {:else if status === 'error'}
        <svg class="h-4 w-4 text-red-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
    {:else}
        <span class="text-gray-700 dark:text-gray-300">{displayLikes || 0}</span>
    {/if}
</button>

{#if particlesShow && buttonElement}
    <ButtonHeartParticles show={particlesShow} buttonElement={buttonElement} count={6} />
{/if}