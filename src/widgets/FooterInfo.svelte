<!-- src/widgets/FooterInfo.svelte -->
<script>
    import { currentLanguage, translations } from '../stores/contentStore.js';
    import { navigateToVersions } from '../utils/navigation';
    import UserCounter from '../components/Core/UserCounter.svelte';
    import { linkedinIcon } from '../assets/shapes.js';
    // Zentrale Autor-Quelle (Paket D).
    import { AUTHOR } from '../data/author';

    function navigateToVersion() {
        navigateToVersions(false);
    }
</script>

<!-- Footer slot content with E-E-A-T-S Schema Markup for SEO -->
<!-- Mobile & Desktop: Alles in einer Zeile -->
<!-- Mobile: Kleinere Schrift (text-xs), Desktop: Normale Schrift (md:text-sm) -->
<!-- Desktop Layout: Version · Creator · Visits -->
<footer 
    class="flex flex-row items-center justify-center flex-wrap md:flex-nowrap gap-x-1 md:gap-x-0 md:space-x-0 md:space-x-1 text-xs md:text-sm text-gray-400 transform -translate-y-4 whitespace-nowrap"
    itemscope 
    itemtype="https://schema.org/Person"
    aria-label="Site information">
    
    <!-- Version Information - Desktop: Links (md:order-1) -->
    <div class="flex items-center justify-center shrink-0 md:order-1">
        <button 
            on:click={navigateToVersion}
            class="hover:text-yellow-500 focus:text-yellow-500 active:text-yellow-600 transition-all duration-200 transform hover:scale-105 focus:scale-105 active:scale-95 focus:ring-2 focus:ring-yellow-50 focus:ring-offset-1 rounded px-1 whitespace-nowrap"
            type="button"
            aria-label={$translations?.footer?.versionHistory || 'View version history'}
            title={$translations?.footer?.versionHistory || 'View version history'}>
            {$translations?.header?.pageVersion || 'v0.4.3'}
        </button>
    </div>
    
    <!-- Separator nach Version -->
    <span class="px-1 md:px-2 shrink-0 md:order-2" aria-hidden="true">·</span>
    
    <!-- Creator Attribution - Desktop: Mitte (md:order-3)
         Paket D: Name verlinkt auf die interne Autorenseite
         (/author/christopher-matt/), das Icon bleibt der externe LinkedIn-Link.
         Werte aus src/data/author.ts (zentrale Quelle). -->
    <div
        class="flex items-center justify-center shrink-0 md:order-3"
        itemprop="author"
        itemscope
        itemtype="https://schema.org/Person">
        <span class="whitespace-nowrap">Created by</span>
        <a
            href={AUTHOR.url}
            class="hover:text-yellow-500 transition-colors duration-200 ml-1 whitespace-nowrap shrink-0"
            itemprop="url">
            <span itemprop="name" class="whitespace-nowrap">{AUTHOR.name}</span>
        </a>
        <a
            href={AUTHOR.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center ml-1 whitespace-nowrap shrink-0 hover:text-yellow-500 transition-colors duration-200"
            aria-label="LinkedIn profile of Christopher Matt">
            <svg
                class="w-3 h-3 md:w-4 md:h-4 transform translate-y-[0.5px] shrink-0"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true">
                <!-- eslint-disable-next-line svelte/no-at-html-tags -- statisches SVG aus src/assets/shapes.js -->
                {@html linkedinIcon}
            </svg>
        </a>
        <meta itemprop="sameAs" content={AUTHOR.linkedin} />
        <meta itemprop="jobTitle" content={AUTHOR.jobTitle} />
        <meta itemprop="knowsAbout" content="JavaScript, Svelte, Frontend Development, UI/UX Design" />
    </div>
    
    <!-- Separator nach Creator -->
    <span class="px-1 md:px-2 shrink-0 md:order-4" aria-hidden="true">·</span>
    
    <!-- User Counter - Desktop: Rechts (md:order-5) -->
    <div class="flex items-center justify-center shrink-0 md:order-5">
        <div class="inline-flex items-center whitespace-nowrap" role="status" aria-live="polite">
            <UserCounter />
            <span class="ml-1 whitespace-nowrap">Visits</span>
        </div>
    </div>

    <!-- Hidden Schema Markup for Software/Website -->
    <div style="display: none;">
        <div 
            itemscope 
            itemtype="https://schema.org/WebApplication"
            itemid="https://keymoji.wtf">
            <meta itemprop="name" content="Keymoji - Emoji Password Generator" />
            <meta itemprop="description" content="Generate secure, AI-resistant emoji passwords. Create memorable passwords with emojis in 15+ languages." />
            <meta itemprop="url" content="https://keymoji.wtf" />
            <meta itemprop="applicationCategory" content="SecurityApplication" />
            <meta itemprop="operatingSystem" content="Web Browser" />
            <meta itemprop="browserRequirements" content="Requires JavaScript" />
            <div itemprop="author" itemscope itemtype="https://schema.org/Person">
                <meta itemprop="name" content={AUTHOR.name} />
                <meta itemprop="url" content={`https://keymoji.wtf${AUTHOR.url}`} />
            </div>
            <div itemprop="creator" itemscope itemtype="https://schema.org/Person">
                <meta itemprop="name" content={AUTHOR.name} />
                <meta itemprop="jobTitle" content={AUTHOR.jobTitle} />
            </div>
            <meta itemprop="dateCreated" content="2023-11-01" />
            <meta itemprop="dateModified" content="2024-12-01" />
            <meta itemprop="version" content="{$translations?.header?.pageVersion || 'v0.4.3'}" />
        </div>
    </div>
</footer> 