<script>
    import { Link } from 'svelte-routing';
    import { AUTHOR } from '../../../data/author';
    import AuthorLinkedInLink from '../../UI/AuthorLinkedInLink.svelte';

    export let copy;
</script>

<aside class="h-full flex flex-col items-center justify-center text-center space-y-4 p-4" aria-label={copy.profileLabel}>
    <img
        src={AUTHOR.image}
        alt={AUTHOR.imageAlt}
        width="147"
        height="147"
        loading="lazy"
        decoding="async"
        class="author-portrait rounded-full object-cover shadow-xl border-4 border-yellow-400"
    />
    <div>
        <p class="text-sm text-gray-600 dark:text-gray-300">{copy.label}</p>
        <p class="text-xl md:text-2xl font-semibold text-gray-900 dark:text-white">
            <AuthorLinkedInLink label={AUTHOR.name} />
        </p>
        <p class="text-base text-gray-700 dark:text-gray-300">{AUTHOR.jobTitle}</p>
    </div>
    <Link
        to={AUTHOR.url}
        class="text-base font-semibold underline text-yellow-800 dark:text-yellow-400 hover:text-yellow-900 dark:hover:text-yellow-300"
    >
        {copy.profileLabel}
    </Link>
</aside>

<style>
    /* ~8% smaller than w-32/md:w-40 (118px mobile, 147px desktop). */
    .author-portrait {
        width: 7.375rem;
        height: 7.375rem;
    }

    @media (min-width: 768px) {
        .author-portrait {
            width: 9.2rem;
            height: 9.2rem;
        }
    }
</style>
