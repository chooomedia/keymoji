<script>
    import { Link } from 'svelte-routing';
    import HomeSection from './HomeSection.svelte';

    export let copy;
</script>

<HomeSection id="home-walkthrough-heading" heading={copy.heading} lead={copy.lead}>
    <ol class="grid gap-4 md:grid-cols-3">
        {#each copy.steps as step, index}
            <li class="home-tile flex flex-col items-center text-center space-y-2">
                <span class="text-3xl" aria-hidden="true">{step.icon}</span>
                <h3 class="text-base font-semibold text-gray-900 dark:text-white">
                    <span class="text-yellow-800 dark:text-yellow-400">{index + 1}.</span>
                    {step.title}
                </h3>
                <p class="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{step.body}</p>
            </li>
        {/each}
    </ol>
    <p class="mt-5 text-center">
        <Link
            to="/extension/"
            class="text-sm font-semibold underline text-yellow-800 dark:text-yellow-400 hover:text-yellow-900 dark:hover:text-yellow-300"
        >
            {copy.linkLabel}
        </Link>
    </p>
</HomeSection>
