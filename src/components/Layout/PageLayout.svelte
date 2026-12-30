<!-- src/components/Layout/PageLayout.svelte -->
<script>
    import { currentLanguage, content } from '../../stores/contentStore.js';
    import { darkMode } from 'stores/appStores';
    import { bannerDismissed } from 'stores/bannerStore';
    import Header from './Header.svelte';
    import SkipLink from '../A11y/SkipLink.svelte';
    import ServiceWorkerHandler from '../ServiceWorkerHandler.svelte';
    import AISetupBanner from './AISetupBanner.svelte';
    import FixedMenu from '../../widgets/FixedMenu.svelte';
    
    // Modal-Komponenten hinzufügen
    import Modal from '../UI/Modal.svelte';
    import ModalDebug from '../UI/ModalDebug.svelte';
    import ExtensionPromoModal from '../Features/ExtensionPromoModal.svelte';

    let isVerifyingMagicLink = false;
    let magicLinkStatus = null; // 'verifying', 'success', 'error'
    let magicLinkError = '';
    let accountCreationStep = 'benefits'; // 'benefits', 'form', 'verification'
    
    // Props für die Seite
    export let pageTitle = '';
    export let pageDescription = '';
    export let titleClass = 'text-gray';
    export let showIntroSection = false;
    export let introTitle = '';
    export let introText = '';
    // Optional page variant, added as class on <main id="main-content">
    // for page-scoped CSS in index.css (e.g. 'blog').
    export let variant = '';
    // false: no narrow content box (pages whose content sits in wide slots).
    export let showContentWrapper = true;

    // Background-Optimierung: Performance-optimierte Bildquellen
    const hieroglyphicEmojisSrc = '/images/keymoji-emoji-pattern-background-egypt-hieroglyphes-ai-dall-e.svg';
    
    // Apple/Airbnb-Style Gradients mit besserer Performance
    const darkGradient = 'linear-gradient(-45deg, #050413, #040320f5, #080715, #040310)';
    const lightGradient = 'linear-gradient(-45deg, #e0e0e0f7, #f8f8f8f0, #ecececf0, #e0e0e0f2)';
    
    $: bannerVisible = !$bannerDismissed;

    // Performance-State
    let backgroundLoaded = false;

    $: bgImage = `background-image: url("${hieroglyphicEmojisSrc}"), ${$darkMode ? darkGradient : lightGradient}`;
    $: bgBlendMode = $darkMode ? 'multiply' : 'hue';
</script>

<!-- Modal-Komponenten - Immer verfügbar -->
<Modal />
<ModalDebug />
<ExtensionPromoModal />
<ServiceWorkerHandler />

<!-- First focusable element: jumps past the fixed header to <main> -->
<SkipLink label={$content?.accessibility?.skipToMain || 'Skip to main content'} />

<!-- Fixed top stack: Banner (optional 32px) + Header (≈80px) -->
<div class="fixed top-0 left-0 right-0 z-50 flex flex-col w-full gap-2 md:gap-0">
    <AISetupBanner />
    <Header />
</div>

<!-- App Container mit animiertem Background -->
<main 
    id="main-content"
    tabindex="-1"
    class="app-container overflow-x-hidden route-transition hieroglyphemojis {variant} {$darkMode ? 'dark' : ''} {backgroundLoaded ? 'bg-loaded' : 'bg-loading'}" 
    style="{bgImage}; background-size: 16%, cover; background-blend-mode: {bgBlendMode}; will-change: background-position;"
    data-lang={$currentLanguage}
>
    <!-- Main Content Container -->
    <div class="min-h-screen scroll-smooth overflow-x-hidden">
        <!-- Main Content: pt accounts for fixed banner + header (header pt-4 on all sizes; banner adds ~36px on mobile) -->
        <section class="main-content flex flex-col justify-center items-center min-h-screen pb-24 md:pb-28 px-4 z-10 gap-4 scroll-smooth overflow-x-hidden w-full content-pad-transition duration-300 ease-in-out
            {bannerVisible ? 'pt-30 md:pt-28' : 'pt-24 md:pt-28'}">

            <!-- Content before header (e.g. images) -->
            <div class="transform translate-y-6">
                <slot name="before-header"></slot>
            </div>

            <!-- Generic Page Header - wenn pageTitle gesetzt -->
            {#if pageTitle}
                <div class="w-11/12 md:w-27 flex flex-wrap justify-center" role="banner">
                    <h1 class="md:text-3xl text-xl font-semibold dark:text-white mb-2 text-center w-full">
                        {pageTitle}
                    </h1>
                    {#if pageDescription}
                        <p class="dark:text-gray-400 text-center w-full leading-relaxed {titleClass}">
                            {pageDescription}
                        </p>
                    {/if}
                </div>
            {/if}

            <!-- Custom Header Slot für spezifische Seiten -->
            <slot name="header"></slot>

            <!-- Optional Introduction Section -->
            {#if showIntroSection}
                <div class="text-center mb-6">
                    <h2 class="text-xl md:text-2xl font-semibold mb-2 dark:text-white">{introTitle}</h2>
                    <p class="text-sm text-gray">{introText}</p>
                </div>
            {/if}

            <!-- Additional content before main content (e.g. images) -->
            <slot name="before-content" />

            <!-- Main Content Box - Mit Hintergrund für Modularität -->
            {#if showContentWrapper}
                <div class="content-wrapper p-4 w-full md:w-27 rounded-card backdrop-blur-sm bg-creme-500 dark:bg-aubergine-80 backdrop-opacity-60 shadow-xl">
                    <slot />
                </div>
            {/if}

            <!-- Optional Footer after content (version, author, visits) -->
            <slot name="footer" />

            <!-- Wide sections below the footer line (e.g. homepage) -->
            <slot name="after-content" />
        </section>
    </div>
</main>

<!-- Fixed Menu - AUßERHALB des main Containers für echtes fixed positioning -->
<FixedMenu align="bottom" />
<style>
    /* Paket L: Ersetzung für den Willkür-Wert der Transition-Property-Familie
       (padding), wie im Token beabsichtigt. */
    .content-pad-transition {
        transition-property: padding;
    }
</style>
