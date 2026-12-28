<script>
    import { Link } from 'svelte-routing';

    export let copy;
</script>

<section
    aria-labelledby="home-cta-heading"
    class="home-card flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-left"
>
    <div class="space-y-1">
        <h2 id="home-cta-heading" class="text-lg md:text-xl font-semibold text-gray-900 dark:text-white">
            {copy.heading}
        </h2>
        <p class="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{copy.body}</p>
    </div>
    <Link
        to="/extension/"
        class="inline-flex flex-shrink-0 items-center justify-center px-5 py-2.5 rounded-full bg-yellow-500 hover:bg-yellow-600 text-black text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-yellow-400"
    >
        {copy.button}
    </Link>
</section>
