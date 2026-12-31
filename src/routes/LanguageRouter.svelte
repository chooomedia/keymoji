<!-- src/routes/LanguageRouter.svelte -->
<script>
    import { Router, Route, navigate } from 'svelte-routing';
    import { onMount } from 'svelte';
    import { changeLanguage, currentLanguage } from '../stores/contentStore.js';
    import { getBrowserLanguage, isLanguageSupported } from '../utils/languages';
    import { closeModal, isModalVisible, modalType, modalData } from '../stores/modalStore';
    import { devLog } from '../utils/environment';
    import { initializeAccountFromCookies, resetSessionFlags } from '../stores/accountStore.js';
    import LoadingScreen from '../components/UI/LoadingScreen.svelte';
    import SEO from '../components/SEO.svelte';
    // PERFORMANCE: Index bleibt synchron (Hauptseite, muss schnell laden)
    import Index from '../index.svelte';
    // Phase 3 (22.12.2026): einziger Shared-Ready-Mechanismus. Der Router rendert
    // erst bei ready; src/index.js entfernt den statischen #preload-screen erst
    // dann - eine Loading-Erfahrung, keine zweiten Hide-Pfade.
    import { routeReady, setRouteReady } from '../stores/routeReadyStore';

    // PERFORMANCE: Lazy Loading für Routes (Code Splitting)
    // Diese Komponenten werden nur geladen, wenn die Route besucht wird
    let BlogGrid, BlogPost, AuthorPage, ExtensionPage, EntropyCalculatorPage, VersionHistory, ContactForm, AccountManager, StaticPage, LegalPage, NotFound;
    let routesRequested = false;
    let loadingTimeout = null;

    // Phase 3 (22.12.2026): EINE Route-Config statt 4x-Duplikaten pro Familie.
    // segment: Pfadsegment (mitoptionalem :slug), lang: auch mit Sprachpräfix
    // geroutet, get: lazy geladene Komponente, props: Route-Props, message:
    // Text des geteilten Fallbacks (LoadingScreen im compact-Modus).
    const ROUTE_FAMILIES = [
        { segment: 'versions', message: 'Loading version history...', get: () => VersionHistory, lang: true },
        { segment: 'contact', message: 'Loading contact form...', get: () => ContactForm, lang: true },
        { segment: 'account', message: 'Loading account...', get: () => AccountManager, lang: true },
        { segment: 'blog', message: 'Loading blog...', get: () => BlogGrid, lang: true },
        { segment: 'author/christopher-matt', message: 'Loading author page...', get: () => AuthorPage, lang: false },
        { segment: 'entropy', message: 'Loading entropy calculator...', get: () => EntropyCalculatorPage, lang: false },
        { segment: 'extension', message: 'Loading browser extension...', get: () => ExtensionPage, lang: true },
        {
            segment: 'blog/:slug',
            message: 'Loading blog post...',
            get: () => BlogPost,
            props: (params) => ({ slug: params.slug }),
            lang: true
        },
        { segment: 'privacy', message: 'Loading page...', get: () => LegalPage, props: () => ({ slug: 'privacy' }), lang: true },
        { segment: 'legal', message: 'Loading page...', get: () => LegalPage, props: () => ({ slug: 'legal' }), lang: true },
        { segment: 'impressum', message: 'Loading page...', get: () => LegalPage, props: () => ({ slug: 'legal' }), lang: true }
    ];

    // Aus der Config abgeleitete Route-Einträge: jede Familie in beiden
    // Trailing-Slash-Formen und (sofern lang) mit Sprachpräfix. Die Reihenfolge
    // muss die der alten Route-Blöcke sein: spezifische Routen vor /:lang.
    const routeEntries = ROUTE_FAMILIES.flatMap((family) => {
        const bases = family.lang
            ? [family.segment, `${family.segment}/`, `/:lang/${family.segment}`, `/:lang/${family.segment}/`]
            : [family.segment, `${family.segment}/`];
        return bases.map((base) => ({
            path: `/${base}`,
            message: family.message,
            get: family.get,
            props: family.props || (() => ({}))
        }));
    });

    // Lazy Load Components on mount (Preload für bessere UX)
    // ROBUST: Load each route individually to prevent single failures from blocking all routes
    async function loadRoutes() {
        if (routesRequested) {
            console.log('✅ LanguageRouter: Routes already loaded');
            return;
        }
        routesRequested = true;

        console.log('🔄 LanguageRouter: Loading routes...');
        const routeLoaders = [
            {
                name: 'BlogGrid',
                loader: () => import('../components/Features/BlogGrid.svelte'),
                setter: (module) => { BlogGrid = module.default; }
            },
            {
                name: 'BlogPost',
                loader: () => import('../components/Features/BlogPost.svelte'),
                setter: (module) => { BlogPost = module.default; }
            },
            {
                name: 'AuthorPage',
                loader: () => import('../components/Features/AuthorPage.svelte'),
                setter: (module) => { AuthorPage = module.default; }
            },
            {
                name: 'ExtensionPage',
                loader: () => import('./ExtensionPage.svelte'),
                setter: (module) => { ExtensionPage = module.default; }
            },
            {
                name: 'EntropyCalculatorPage',
                loader: () => import('./EntropyCalculatorPage.svelte'),
                setter: (module) => { EntropyCalculatorPage = module.default; }
            },
            {
                name: 'VersionHistory',
                loader: () => import('./VersionHistory.svelte'),
                setter: (module) => { VersionHistory = module.default; }
            },
            {
                name: 'ContactForm',
                loader: () => import('./ContactForm.svelte'),
                setter: (module) => { ContactForm = module.default; }
            },
            {
                name: 'AccountManager',
                loader: () => import('./AccountManager.svelte'),
                setter: (module) => { AccountManager = module.default; }
            },
            {
                name: 'StaticPage',
                loader: () => import('./StaticPage.svelte'),
                setter: (module) => { StaticPage = module.default; }
            },
            {
                name: 'LegalPage',
                loader: () => import('./LegalPage.svelte'),
                setter: (module) => { LegalPage = module.default; }
            },
            {
                name: 'NotFound',
                loader: () => import('./NotFound.svelte'),
                setter: (module) => { NotFound = module.default; }
            }
        ];

        // Load routes in parallel but handle each failure individually
        const loadPromises = routeLoaders.map(async (route) => {
            try {
                const module = await route.loader();
                route.setter(module);
                console.log(`✅ LanguageRouter: ${route.name} loaded`);
                return { success: true, name: route.name };
            } catch (err) {
                console.error(`❌ LanguageRouter: Failed to load ${route.name}:`, err);
                return { success: false, name: route.name, error: err };
            }
        });

        const results = await Promise.all(loadPromises);
        const successCount = results.filter(r => r.success).length;
        const failureCount = results.filter(r => !r.success).length;

        console.log(`✅ LanguageRouter: Routes loaded - ${successCount} success, ${failureCount} failures`);

        // Immer ready setzen, damit die App auch mit teilweisem Fehlschlag
        // rendert (die betroffenen Route-Einträge zeigen dann ihren compact-
        // Fallback) - verhindert endloses Laden.
        setRouteReady(true);

        if (failureCount > 0) {
            console.warn('⚠️ LanguageRouter: Some routes failed to load. App will continue with available routes.');
        }
    }

    // Hole die unterstützten Sprachcodes direkt aus der utils/languages.js
    import { getSupportedLanguageCodes } from '../utils/languages';
    const supportedLanguages = getSupportedLanguageCodes();

    // Verfolge die aktuelle Route
    let currentPath = "";
    let currentPageType = "home";
    let pageURL = "";
    // Initialize url for Router - use window.location.pathname if available, otherwise null
    let url = typeof window !== 'undefined' ? window.location.pathname : null;
    let initialRouteProcessed = false;
    let processingRoute = false; // Verhindert gleichzeitige Route-Verarbeitung
    let isInvalidRoute = false; // SEO: noindex für Phantom-URLs

    // Bestimme den Seitentyp für SEO-Komponente
    function determinePageType(path) {
        // Extract path without language prefix
        const pathSegments = path.split('/').filter(segment => segment !== '');

        // Handle root path
        if (pathSegments.length === 0) {
            return 'home';
        }

        // If first segment is a language code
        if (supportedLanguages.includes(pathSegments[0])) {
            // If only language, it's the home page
            if (pathSegments.length === 1) {
                return 'home';
            }

            // Get the actual page path (after language code)
            const pageSegment = pathSegments[1];

            // Map segment to page type
            switch (pageSegment) {
                case 'blog': return 'blog';
                case 'entropy': return 'entropy';
                case 'extension': return 'extension';
                case 'versions': return 'versions';
                case 'contact': return 'contact';
                case 'account': return 'account';
                case 'privacy': return 'privacy';
                case 'legal': return 'legal';
                default: return 'home';
            }
        } else {
            // No language code, direct page path
            const pageSegment = pathSegments[0];

            // Map segment to page type
            switch (pageSegment) {
                case 'blog': return 'blog';
                case 'entropy': return 'entropy';
                case 'extension': return 'extension';
                case 'versions': return 'versions';
                case 'contact': return 'contact';
                case 'account': return 'account';
                case 'privacy': return 'privacy';
                case 'legal': return 'legal';

                default: return 'home';
            }
        }
    }

    // Verbesserte Route-Verarbeitung ohne Weiterleitung von Root zu Sprach-URL
    async function handleRouteChange() {
        console.log('🔄 LanguageRouter: handleRouteChange called');
        console.log('🔄 LanguageRouter: current path:', window.location.pathname);

        // Close any open modals when navigating to prevent them from appearing briefly.
        // Ausnahme: das Turnstile-Gate gehört zum gerade sichtbaren Formularbereich
        // und wird von dessen onDestroy selbst abgebrochen (abortOpenGate) - ein
        // pauschales Schließen würde es direkt beim Seitenload wieder killen.
        if ($isModalVisible && $modalType !== 'turnstile' && !$modalData?.persistent) {
            closeModal();
        }

        // /xx/blog/* -> /blog/* : Blog ist englisch-only. Serverseitig 301t
        // deploy/htaccess.conf; hier bleibt der Redirect für Dev-Server und
        // History-Navigation (SE Ranking 23.12., F2).
        const legacyBlog = window.location.pathname.match(
            /^\/(de|de-CH|nl|es|it|fr|pl|ru|tr|af|ja|ko)\/blog(\/.*)?\/?$/
        );
        if (legacyBlog) {
            const article = (legacyBlog[2] || '').replace(/^\/+/, '').replace(/\/+$/, '');
            const target = article ? `/blog/${article}/` : '/blog/';
            console.log('🔄 LanguageRouter: legacy localized blog path ->', target);
            navigate(target, { replace: true });
            return;
        }

        // Vermeide gleichzeitige Verarbeitung, was zu Race Conditions führen könnte
        if (processingRoute) {
            console.log('🔄 LanguageRouter: Route processing already in progress, skipping...');
            return;
        }

        processingRoute = true;

        try {
            // Normalisiere URL: Entferne trailing slash (außer bei root)
            let normalizedPath = window.location.pathname;
            if (normalizedPath !== '/' && normalizedPath.endsWith('/')) {
                normalizedPath = normalizedPath.slice(0, -1);
                // Redirect zu URL ohne trailing slash für SEO-Konsistenz
                if (window.location.pathname !== normalizedPath) {
                    const newUrl = normalizedPath + (window.location.search || '');
                    window.history.replaceState(null, '', newUrl);
                    console.log('🔄 LanguageRouter: Normalized URL (removed trailing slash):', newUrl);
                }
            }

            // Extrahiere den aktuellen Pfad
            currentPath = normalizedPath;
            pageURL = normalizedPath; // Set pageURL for SEO component
            url = normalizedPath; // Update url for Router component

            // Determine page type for SEO
            currentPageType = determinePageType(currentPath);
            console.log('🔄 LanguageRouter: Page type:', currentPageType);

            // Überprüfe Login-Status bei jedem Route-Wechsel - nur wenn nötig
            if (!initialRouteProcessed) {
                console.log('🔐 LanguageRouter: Checking login status...');
                const loginResult = initializeAccountFromCookies();
                console.log('🔐 LanguageRouter: Login check result:', loginResult);
            }

            // Extrahiere Pfadsegmente für die Spracherkennung
            const pathSegments = currentPath.split('/').filter(segment => segment !== '');
            const potentialLang = pathSegments[0];
            devLog('🔄 LanguageRouter: Path segments:', pathSegments);
            devLog('🔄 LanguageRouter: Potential language:', potentialLang);

            // SEO: Phantom-URL-Schutz
            // Ungültige Multi-Segment-URLs (z.B. /qya/fr/de) → redirect zu /
            // Ungültige Single-Segment-URLs (z.B. /qya) → noindex setzen
            //
            // WICHTIG: Statische Routen-Präfixe (blog, author, etc.) sind KEINE
            // Phantom-URLs, auch wenn sie nicht mit einem Sprachcode starten.
            // Diese haben echte Routes im Router unten.
            // Phase 3: aus derselben Route-Config abgeleitet (ROUTE_FAMILIES).
            const staticRoutePrefixes = [...new Set(ROUTE_FAMILIES.map((family) => family.segment.split('/')[0]))];
            const isStaticPrefix = staticRoutePrefixes.includes(potentialLang);

            if (potentialLang && !supportedLanguages.includes(potentialLang) && !isStaticPrefix) {
                if (pathSegments.length > 1) {
                    devLog('🚫 LanguageRouter: Invalid multi-segment URL, redirecting to /', currentPath);
                    isInvalidRoute = true;
                    navigate('/', { replace: true });
                    return;
                }
                devLog('🚫 LanguageRouter: Invalid lang segment, setting noindex:', currentPath);
                isInvalidRoute = true;
            } else {
                isInvalidRoute = false;
            }

            // Wenn das erste Segment ein gültiger Sprachcode ist
            if (potentialLang && supportedLanguages.includes(potentialLang)) {
                devLog('🔄 LanguageRouter: Valid language found:', potentialLang);
                // Setze die Sprache basierend auf der URL, wenn sie anders ist
                if (potentialLang !== $currentLanguage) {
                    devLog('🔄 LanguageRouter: Language different, changing from', $currentLanguage, 'to', potentialLang);
                    await changeLanguage(potentialLang);
                } else {
                    devLog('🔄 LanguageRouter: Language already set to:', potentialLang);
                }
            } else {
                // Kein Sprachcode in URL - verwende aktuelle Sprache
                devLog('🔄 LanguageRouter: No valid language in URL, using current:', $currentLanguage);
            }

            // Preserve URL parameters for magic link verification
            const urlParams = new URLSearchParams(window.location.search);
            const hasMagicLinkParams = urlParams.get('t') || urlParams.get('token') || urlParams.get('e') || urlParams.get('email');

            if (hasMagicLinkParams) {
                console.log('🔗 LanguageRouter: Magic link parameters detected, preserving them');
                console.log('🔄 LanguageRouter: URL params:', window.location.search);
            }

            // Markiere, dass anfängliche Route verarbeitet wurde
            if (!initialRouteProcessed) {
                initialRouteProcessed = true;
                console.log('🔄 LanguageRouter: Initial route processed');
            }
        } catch (error) {
            console.error('❌ LanguageRouter: Error in route handling:', error);
        } finally {
            // Freigeben nach Verarbeitung
            processingRoute = false;
            console.log('🔄 LanguageRouter: Route processing finished');
        }
    }

    // SEO-optimierte App-Initialisierung
    onMount(async () => {
        try {
            devLog('🚀 LanguageRouter: Component mounted');

            // CRITICAL: Set loading timeout FIRST - before any async operations!
            // This ensures the timeout is always set, even if loadRoutes() fails
            loadingTimeout = setTimeout(() => {
                if (!$routeReady) {
                    console.warn('⚠️ LanguageRouter: Loading timeout - forcing routeReady to true');
                    setRouteReady(true);
                }
            }, 10000);

            // Paket B (22.12.2026): der Pre-Screen-Handoff läuft ausschließlich
            // über src/index.js (einziger Pfad). Phase 3: auch dort wartet der
            // Handoff auf routeReady - zweiter Hide-Pfad existiert nicht.

            // NOTE: localStorage migration runs SYNCHRONOUSLY on appStores.js import
            // This ensures all data is clean BEFORE any store initialization

            // CRITICAL: Reset session flags on every page load (before session restore!)
            resetSessionFlags();
            console.log('✅ LanguageRouter: Session flags reset for new page load');

            // CRITICAL: Load routes BEFORE router initialization to prevent routing issues
            // Routes must be available when Router component mounts
            await loadRoutes();
            console.log('✅ LanguageRouter: Routes loaded, routeReady:', $routeReady);

            // CRITICAL: Initialize daily usage for ALL users (logged in or guest)
            try {
                const { initializeDailyUsage } = await import('../stores/dailyUsageStore.js');
                await initializeDailyUsage();
                console.log('✅ LanguageRouter: Daily usage initialized on app start');
            } catch (error) {
                console.warn('⚠️ LanguageRouter: Failed to initialize daily usage:', error);
            }

            // Initialize account from cookies (session restore)
            console.log('🔐 LanguageRouter: Starting session restoration...');
            const sessionRestored = await initializeAccountFromCookies();
            console.log('🔐 LanguageRouter: Session restoration result:', sessionRestored);

            // SEO-optimierte Initialisierung
            currentPath = window.location.pathname;
            pageURL = currentPath;
            url = currentPath; // Initialize url for Router
            currentPageType = determinePageType(currentPath);

            // SEO-optimierte Sprach-Erkennung
            // REMOVED: setTimeout delay - Race Condition behoben, proper async/await verwendet
            const pathSegments = window.location.pathname.split('/').filter(segment => segment !== '');
            const potentialLang = pathSegments[0];

            devLog('🔍 LanguageRouter: Language check:', {
                urlLang: potentialLang,
                storeLang: $currentLanguage,
                supported: supportedLanguages.includes(potentialLang)
            });

            if (potentialLang && supportedLanguages.includes(potentialLang)) {
                // SEO-optimierte URL-Sprach-Synchronisation
                if (potentialLang !== $currentLanguage) {
                    devLog('🔄 LanguageRouter: URL language differs from store, updating store');
                    await changeLanguage(potentialLang);
                }
            } else {
                // Kein Sprachcode in URL - keine Aktion nötig
                // Routes ohne Sprachpräfix werden direkt gerendert
                devLog('🔄 LanguageRouter: No language in URL, routes will handle it');
            }

            // SEO-optimierte Route-Verarbeitung (nur einmal beim Mount)
            await handleRouteChange();
            initialRouteProcessed = true;

            // SEO-optimierte Browser-Navigation
            window.addEventListener('popstate', handleRouteChange);

            // SEO-optimierte Benutzerdefinierte Navigation
            document.addEventListener('click', async (e) => {
                const langLink = e.target.closest('[data-language-link]');
                if (langLink) {
                    // REMOVED: setTimeout delay - Race Condition behoben, direkt aufrufen
                    await handleRouteChange();
                }
            });

            // SEO-optimierte Cleanup-Funktion
            return () => {
                window.removeEventListener('popstate', handleRouteChange);
                // Cleanup Loading-Timeout
                if (loadingTimeout) {
                    clearTimeout(loadingTimeout);
                    loadingTimeout = null;
                }
            };
        } catch (error) {
            devLog('❌ LanguageRouter: Error in onMount:', error);
        }
    });
</script>

<!-- Zentralisierte SEO-Komponente für die gesamte App -->
<SEO
  pageType={currentPageType}
  url={pageURL}
  noindex={isInvalidRoute}
/>

{#if $routeReady}
<Router {url}>
    <Route path="/" component={Index} />

    <!-- Phase 3 (22.12.2026): eine Route-Config (ROUTE_FAMILIES), ein geteilter
         lazy-route-Fallback (LoadingScreen im compact-Modus). CRITICAL:
         spezifische Routes MÜSSEN vor /:lang kommen! -->
    {#each routeEntries as entry (entry.path)}
        <Route path={entry.path} let:params>
            {#if entry.get()}
                <svelte:component this={entry.get()} {...entry.props(params)} />
            {:else}
                <LoadingScreen message={entry.message} compact />
            {/if}
        </Route>
    {/each}

    <!-- CRITICAL: /:lang Route MUSS als letzte kommen, nach allen spezifischen Routes! -->
    <Route path="/:lang" let:params>
        <Index />
    </Route>

    <Route>
        {#if NotFound}
            <svelte:component this={NotFound} />
        {:else}
            <LoadingScreen message="Loading..." compact />
        {/if}
    </Route>
</Router>
{/if}