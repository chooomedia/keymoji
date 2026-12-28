<script>
    // Web-app CTA: brings the visitor back to the generator on this page.
    export let copy;

    const GENERATOR_ID = 'emoji-password-generator';

    function goToGenerator() {
        const target = document.getElementById(GENERATOR_ID);
        if (!target) return;
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
        // Move keyboard focus to the generator without a second scroll jump.
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
    }
</script>

<section
    aria-labelledby="home-cta-heading"
    class="home-card w-full md:w-27 mx-auto flex flex-col gap-4 text-left"
>
    <div class="space-y-1">
        <h2 id="home-cta-heading" class="text-lg md:text-xl font-semibold text-gray-900 dark:text-white">
            {copy.heading}
        </h2>
        <p class="text-sm text-gray-800 dark:text-gray-200 leading-relaxed">{copy.body}</p>
    </div>
    <a
        href={'#' + GENERATOR_ID}
        on:click|preventDefault={goToGenerator}
        class="inline-flex w-full items-center justify-center px-5 py-2.5 rounded-full bg-yellow-500 hover:bg-yellow-600 text-black text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-yellow-400"
    >
        {copy.button}
    </a>
</section>
