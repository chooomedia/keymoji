<!-- src/components/Features/BlogLikeButton.svelte -->
<!-- Like-Button für Blog-Artikel (Paket P1, E7: drei kopierte Blöcke in
     BlogGrid und BlogPost werden durch diese eine Komponente ersetzt).
     Keying auf Artikel-Slug; Zustand und Persistenz laufen über
     blogLikesStore (localStorage-Cache + Antwort des Like-Endpoints).

     Paket L (22.12.2026), freigegebenes Mockup:
     - Klick füllt das Herz sofort (🤍 -> ❤️) mit Pop 1.0 -> 1.3 -> 1.0 über
       300 ms; Partikel-Burst in einer eigenen fixed-Ebene (z-heart) als
       body-Kind außerhalb der Karte; Count erhöht sich am Platz mit dezitem
       Tick. Kein Spinner, kein Check/Kreuz.
     - Liked-Zustand: gefülltes Herz, Akzent-Rahmen und -Hintergrund
       (Light #dc2626, Dark #f87171), volle Deckkraft, aria-pressed="true",
       nicht disabled-Optik; weitere Klicks ignoriert ohne optisches Feedback.
     - Fehler: Herz und Count zurück (Store-Rollback), kurzer Shake, Meldung
       als sichtbare Textzeile, absolut unter dem Button positioniert (kein
       Layout-Shift) und per aria-live="polite" angekündigt. Paket 1
       (23.12.): Die Zeile stand vorher mit reservierter Höhe (16 px) im
       Wrapper-Flow - die Footer-Zeile zentrierte damit Wrapper (48 px)
       gegen die Share-Buttons (32 px) und der Like-Button saß 8 px höher.
       Jetzt: Button im 48px-Wrapper zentriert (Boxhöhe unverändert,
       Layout-Regression bleibt gültig), Fehlerzeile absolut darunter
       (Beleg: scripts/lib/footer-alignment.test.js).
     - prefers-reduced-motion: keine Partikel/Pop/Shake, nur State-Wechsel.
     - Touch-Target 44x44 über ::before ohne Änderung der visuellen Größe;
       sichtbarer Fokus-Ring; Button bleibt fokussierbar (kein disabled).
     - Count-Variante (a): Count erst ab bekanntem Wert (eigener Like oder
       Cache); davor nur das Herz ohne "0". -->

<script>
    import { onDestroy } from 'svelte';
    import { blogLikesStore, getPostLikes } from '../../stores/blogLikesStore';
    import ButtonHeartParticles from './ButtonHeartParticles.svelte';

    /** Artikel-Slug (Manifest-/post.json-Schlüssel). */
    export let slug;

    let liking = false; // Request läuft (optistischer Like schon sichtbar)
    let popping = false; // Herz-Pop-Animation
    let shaking = false; // Fehler-Shake
    let ticking = false; // Count-Tick
    let errorMessage = ''; // sichtbare Fehlerzeile (reservierte Höhe)
    let buttonElement = null;
    let particlesInstance = null;

    // Hotfix 21.12.2026: getPostLikes ist eine Store-Factory, kein Store selbst.
    // $ darf nur auf Store-Variablen, nie direkt aufrufe ($getPostLikes(slug)
    // warf "'getPostLikes' is not a store with a 'subscribe' method" und riss
    // den gesamten Blog-Grid-Baum). Erst den Readable in eine Variable
    // speichern, dann abonnieren; Defensive-default gegen leere Emissionen.
    $: likeStore = getPostLikes(slug);
    $: likeStatus = $likeStore || { liked: false, likes: 0 };
    $: userLiked = likeStatus.liked;
    // Variante (a): Count nur ab bekanntem Wert (eigener Like oder Cache).
    $: countKnown = userLiked || likeStatus.likes > 0;
    $: displayLikes = likeStatus.likes;

    function reducedMotion() {
        return (
            typeof window !== 'undefined' &&
            window.matchMedia &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        );
    }

    function destroyParticles() {
        if (particlesInstance) {
            particlesInstance.$destroy();
            particlesInstance = null;
        }
    }

    function spawnParticles() {
        if (reducedMotion() || !buttonElement || particlesInstance) return;
        particlesInstance = new ButtonHeartParticles({
            target: document.body,
            props: {
                buttonElement,
                count: 6,
                ondone: destroyParticles
            }
        });
    }

    onDestroy(() => destroyParticles());

    async function handleClick() {
        // Doppelsklick und Klick im Liked-Zustand: ignoriert ohne Feedback.
        if (!slug || userLiked || liking) return;

        liking = true;
        errorMessage = '';

        // Optistisches Feedback sofort: Herz füllt sich (Store-Update), Pop,
        // Partikel, Count-Tick.
        if (!reducedMotion()) {
            popping = true;
            ticking = true;
            setTimeout(() => { popping = false; }, 320);
            setTimeout(() => { ticking = false; }, 260);
        }
        spawnParticles();

        const result = await blogLikesStore.addLike(slug, true);
        liking = false;

        if (result && result.success) {
            return;
        }

        // Fehler: Store hat zurückgerollt; Herz und Count springen zurück.
        errorMessage = (result && result.error) || 'Like failed';
        if (!reducedMotion()) {
            shaking = true;
            setTimeout(() => { shaking = false; }, 450);
        }
        setTimeout(() => {
            if (errorMessage) errorMessage = '';
        }, 4000);
    }
</script>

<!-- h-12 (48px) = Button (h-8, 2rem) + die ehemalige reservierte
         Fehlerzeile (1rem): die Card-Box bleibt identisch zum Vorher-Stand
         (Layout-Regression-Referenz 474c012 misst Card-/Footer-Boxen),
         der Button wird aber im Wrapper zentriert und liegt damit auf der
         Centerline der Share-Buttons (32px, items-center). -->
<div class="relative inline-flex h-12 items-center">
    <button
        data-like-button-id={slug}
        bind:this={buttonElement}
        on:click|stopPropagation={handleClick}
        aria-label={userLiked ? 'You already liked this post' : 'Like the blog post'}
        title={userLiked ? 'Already liked' : 'Like'}
        aria-pressed={userLiked ? 'true' : 'false'}
        class="like-button inline-flex items-center gap-1.5 px-3 py-1.5 h-8 bg-white dark:bg-aubergine-800 border border-gray-200 dark:border-gray-700 rounded-full text-xs font-medium hover:bg-gray-50 dark:hover:bg-aubergine-700 transition-all transform hover:scale-105 focus:scale-105 active:scale-95 focus:ring-2 focus:ring-red-300 focus:ring-offset-1 relative overflow-visible {userLiked ? 'like-active' : ''} {shaking ? 'like-shake' : ''}"
    >
        <span class="text-base relative inline-block {popping ? 'like-pop' : ''}">{userLiked ? '❤️' : '🤍'}</span>
        {#if countKnown}
            <span class="text-gray-700 dark:text-gray-300 {ticking ? 'like-tick' : ''}">{displayLikes}</span>
        {/if}
    </button>
    <!-- Fehlerzeile: absolut unter dem Button (nimmt keine Höhe im
         Footer-Flow ein -> Like- und Share-Buttons bleiben auf einer
         Centerline); aria-live kündigt die Meldung weiterhin an. -->
    <span class="like-error-line" aria-live="polite">{errorMessage}</span>
</div>

<style>
    /* Touch-Target 44x44 über Pseudo-Element, visuelle Größe bleibt 32px. */
    .like-button::before {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 44px;
        height: 44px;
    }

    /* Liked-Zustand: Akzent-Rahmen und -Hintergrund, volle Deckkraft. */
    .like-button.like-active {
        border-color: #dc2626;
        background-color: rgba(220, 38, 38, 0.08);
    }

    :global(html.dark) .like-button.like-active {
        border-color: #f87171;
        background-color: rgba(248, 113, 113, 0.12);
    }

    /* Fehlerzeile: absolut unter dem 48px-Wrapper - nimmt keine eigene
       Höhe ein (der Wrapper bleibt über h-12 auf 48 px, Card-Box unverändert)
       und blockiert keine Klicks. Akzent-Farbe, kein Farb-only-Signal
       (Text ist vorhanden, wenn ein Fehler vorlag). */
    .like-error-line {
        position: absolute;
        top: 100%;
        left: 0;
        margin-top: 0.25rem;
        white-space: nowrap;
        z-index: 10;
        pointer-events: none;
        font-size: 0.75rem;
        color: #dc2626;
    }

    :global(html.dark) .like-error-line {
        color: #f87171;
    }

    .like-pop {
        animation: like-pop 300ms ease-out;
    }

    @keyframes like-pop {
        0% { transform: scale(1); }
        50% { transform: scale(1.3); }
        100% { transform: scale(1); }
    }

    .like-shake {
        animation: like-shake 400ms ease-in-out;
    }

    @keyframes like-shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-3px); }
        50% { transform: translateX(3px); }
        75% { transform: translateX(-2px); }
    }

    .like-tick {
        display: inline-block;
        animation: like-tick 220ms ease-out;
    }

    @keyframes like-tick {
        0% { transform: scale(1); }
        40% { transform: scale(1.18); }
        100% { transform: scale(1); }
    }

    /* prefers-reduced-motion: nur State-Wechsel, keine Bewegung. */
    @media (prefers-reduced-motion: reduce) {
        .like-pop,
        .like-shake,
        .like-tick {
            animation: none;
        }
    }
</style>