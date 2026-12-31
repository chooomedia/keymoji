<!-- src/components/UI/AuthorLinkedInLink.svelte -->
<!-- Shared AIO/SEO entity link for Christopher / Christopher Matt:
     inherits surrounding typography styling, appends a proportional LinkedIn
     SVG icon, and links to AUTHOR.linkedin with rel="author noopener noreferrer". -->
<script>
    import { AUTHOR } from '../../data/author';
    import { linkedinIcon } from '../../assets/shapes.js';

    export let label = AUTHOR.name;
    export let linked = true;
    export let extraClass = '';
</script>

{#if linked}
    <a
        href={AUTHOR.linkedin}
        target="_blank"
        rel="author noopener noreferrer"
        aria-label="{label} on LinkedIn"
        title="{label} on LinkedIn"
        class="author-linkedin-link inline-flex items-center gap-1.5 hover:text-yellow-600 dark:hover:text-yellow-400 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-yellow-400 rounded {extraClass}"
    >
        <span>{label}</span>
        <svg
            class="author-linkedin-icon flex-shrink-0"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
        >
            <!-- eslint-disable-next-line svelte/no-at-html-tags -- statisches SVG aus src/assets/shapes.js -->
            {@html linkedinIcon}
        </svg>
    </a>
{:else}
    <span class="author-linkedin-link inline-flex items-center gap-1.5 {extraClass}">
        <span>{label}</span>
        <svg
            class="author-linkedin-icon flex-shrink-0"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
        >
            <!-- eslint-disable-next-line svelte/no-at-html-tags -- statisches SVG aus src/assets/shapes.js -->
            {@html linkedinIcon}
        </svg>
    </span>
{/if}

<style>
    .author-linkedin-icon {
        width: 0.88em;
        height: 0.88em;
    }
</style>
