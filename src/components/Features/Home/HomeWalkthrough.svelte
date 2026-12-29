<script>
    // Extension walk-through: three steps stacked, each as wide as the main
    // content wrapper (md:w-27).
    import { Link } from 'svelte-routing';
    import HomeSection from './HomeSection.svelte';
    import { localizedPath } from '../../../utils/sharedHelpers';

    export let copy;
    export let lang = 'en';
</script>

<HomeSection id="home-walkthrough-heading" heading={copy.heading} lead={copy.lead}>
    <ol class="flex flex-col items-center gap-3">
        {#each copy.steps as step, index (index)}
            <li class="home-tile w-full md:w-27 flex items-start gap-4 text-left">
                <span class="text-3xl flex-shrink-0" aria-hidden="true">{step.icon}</span>
                <div class="space-y-1">
                    <h3 class="text-base font-semibold text-gray-900 dark:text-white">
                        <span class="text-yellow-800 dark:text-yellow-400">{index + 1}.</span>
                        {step.title}
                    </h3>
                    <p class="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{step.body}</p>
                </div>
            </li>
        {/each}
    </ol>
    <p class="mt-5 text-center">
        <Link
            to={localizedPath(lang, '/extension/')}
            class="text-sm font-semibold underline text-yellow-800 dark:text-yellow-400 hover:text-yellow-900 dark:hover:text-yellow-300"
        >
            {copy.linkLabel}
        </Link>
    </p>
</HomeSection>

