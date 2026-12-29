<!-- src/components/SEO.svelte -->
<script>
    import { onMount } from 'svelte';
    import { currentLanguage, t } from '../stores/contentStore.js';
    import { 
        DEFAULT_SEO,
        formatCanonicalUrl,
        getFullImageUrl,
        generateAlternateUrls,
        updateMetaTags,
        getPageTitle,
        getPageDescription,
        getPageKeywords
    } from '../utils/seo';
    import { pageMeta } from '../stores/seoStore';
  
    export let title = '';
    export let description = '';
    export let url = '';
    export let image = DEFAULT_SEO.image;
    export let type = DEFAULT_SEO.type;
    export let noindex = DEFAULT_SEO.noindex;
    export let keywords = '';
    export let canonical = '';
    export let pageType = DEFAULT_SEO.pageType;
  
    let pageTitle = '';
    let pageDescription = '';
    let pageKeywords = '';
    let alternateUrls = [];
    
    $: override = $pageMeta && url && $pageMeta.path === formatCanonicalUrl(url) ? $pageMeta : null;
    $: effectiveNoindex = noindex || Boolean(override?.noindex);

    // Get language-specific meta content with fallbacks
    $: {
        // SEO-optimierte Titel mit Fallbacks - jetzt mit Sprachunterstützung
        pageTitle = title || override?.title || getPageTitle(pageType, $currentLanguage) || DEFAULT_SEO.title;
        pageDescription = description || override?.description || getPageDescription(pageType, $currentLanguage) || DEFAULT_SEO.description;
        pageKeywords = keywords || getPageKeywords(pageType, $currentLanguage) || DEFAULT_SEO.keywords;
    }
  
    // Generate alternate URLs for each language
    $: {
        alternateUrls = generateAlternateUrls(url);
    }
  
    onMount(() => {
        // Update meta tags with dynamic title based on page type and language
        const seoData = {
            title: pageTitle,
            description: pageDescription,
            keywords: pageKeywords,
            canonical: canonical || formatCanonicalUrl(url),
            image,
            type,
            noindex: effectiveNoindex
        };
        
        updateMetaTags(seoData, $currentLanguage);
        // JSON-LD kommt aus dem statischen Build-HTML (scripts/lib/schema.js);
        // die Runtime injiziert keine Structured Data mehr (P1, E5).
    });
    
    // React to language changes
    $: if (typeof document !== 'undefined') {
        const seoData = {
            title: pageTitle,
            description: pageDescription,
            keywords: pageKeywords,
            canonical: canonical || formatCanonicalUrl(url),
            image,
            type,
            noindex: effectiveNoindex
        };
        
        updateMetaTags(seoData, $currentLanguage);
    }
</script>
  
<!-- 
    CRITICAL: hreflang Links sind bereits in index.html vorhanden (data-static="true")
    Diese werden NICHT dynamisch hinzugefügt, um Duplikate zu vermeiden
    Die statischen Links in index.html werden von updateMetaTags() respektiert
-->