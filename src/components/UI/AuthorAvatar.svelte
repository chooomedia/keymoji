<script>
    // Intro avatar shared by /contact and the author page: animated Keymoji
    // face, real photo of the author on hover (decorative swap, both images
    // carry their own alt text).
    import { AUTHOR } from '../../data/author';

    export let animatedSrc = '/images/keymoji-animated-optimize-resize-160x160px.webp';
    export let animatedAlt = 'Keymoji emoji smirking face';

    let showPhoto = false;
</script>

<div
    class="relative w-32 h-32 cursor-pointer rounded-full overflow-hidden border-4 border-yellow-200 dark:border-yellow-600 shadow-lg transform-gpu"
    on:mouseenter={() => (showPhoto = true)}
    on:mouseleave={() => (showPhoto = false)}
>
    <img
        src={animatedSrc}
        alt={animatedAlt}
        width="128"
        height="128"
        class="w-full h-full object-cover rounded-full absolute inset-0 z-0 transition-opacity duration-500 ease-in-out"
        class:opacity-0={showPhoto}
    />
    <img
        src={AUTHOR.image}
        alt={AUTHOR.imageAlt}
        width="128"
        height="128"
        loading="lazy"
        decoding="async"
        class="w-full h-full object-cover rounded-full absolute inset-0 z-10 transition-all duration-500 ease-in-out"
        class:opacity-0={!showPhoto}
        class:scale-105={showPhoto}
    />
</div>
