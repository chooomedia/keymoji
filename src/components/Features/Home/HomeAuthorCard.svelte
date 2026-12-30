<script>
    import { Link } from 'svelte-routing';
    import { AUTHOR } from '../../../data/author';

    export let copy;
</script>

<aside class="h-full flex flex-col items-center justify-center text-center space-y-4 p-4" aria-label={copy.profileLabel}>
    <img
        src={AUTHOR.image}
        alt={AUTHOR.imageAlt}
        width="160"
        height="160"
        loading="lazy"
        decoding="async"
        class="w-32 h-32 md:w-40 md:h-40 rounded-full object-cover shadow-xl border-4 border-yellow-400"
    />
    <div>
        <p class="text-sm text-gray-600 dark:text-gray-300">{copy.label}</p>
        <p class="text-xl md:text-2xl font-semibold text-gray-900 dark:text-white">{AUTHOR.name}</p>
        <p class="text-base text-gray-700 dark:text-gray-300">{AUTHOR.jobTitle}</p>
    </div>
    <Link
        to={AUTHOR.url}
        class="text-base font-semibold underline text-yellow-800 dark:text-yellow-400 hover:text-yellow-900 dark:hover:text-yellow-300"
    >
        {copy.profileLabel}
    </Link>
</aside>
