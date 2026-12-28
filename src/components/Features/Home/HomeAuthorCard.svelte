<script>
    import { Link } from 'svelte-routing';
    import { AUTHOR } from '../../../data/author';

    export let copy;
</script>

<aside class="home-tile flex flex-col items-center text-center space-y-3" aria-label={copy.profileLabel}>
    <img
        src={AUTHOR.image}
        alt={AUTHOR.imageAlt}
        width="80"
        height="80"
        loading="lazy"
        decoding="async"
        class="w-20 h-20 rounded-full object-cover"
    />
    <div>
        <p class="text-xs text-gray-600 dark:text-gray-300">{copy.label}</p>
        <p class="text-base font-semibold text-gray-900 dark:text-white">{AUTHOR.name}</p>
        <p class="text-sm text-gray-700 dark:text-gray-300">{AUTHOR.jobTitle}</p>
    </div>
    <Link
        to={AUTHOR.url}
        class="text-sm font-semibold underline text-yellow-800 dark:text-yellow-400 hover:text-yellow-900 dark:hover:text-yellow-300"
    >
        {copy.profileLabel}
    </Link>
</aside>
