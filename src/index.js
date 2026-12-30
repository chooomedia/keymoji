// src/index.js
import './index.css'; // Essential: Import Tailwind CSS
import { polyfillCountryFlagEmojis } from './utils/polyfillCountryFlags';
import LanguageRouter from './routes/LanguageRouter.svelte';
import { isProduction } from './utils/environment';
import { appVersion } from './utils/version';
import { get } from 'svelte/store';
import { closeModal, isModalVisible } from './stores/modalStore';
import { routeReady } from './stores/routeReadyStore';
import { registerServiceWorker } from './utils/serviceWorker';

function displayKeymojiConsoleArt() {
    if (!isProduction()) return; // Nur im Build anzeigen

    const asciiArt = `
    ╔══════════════════════════════════════════════════════════════════════╗
    ║                                                                      ║
    ║       ██   ██ ███████ ██    ██ ███    ███  ██████       ██  ██       ║
    ║       ██  ██  ██       ██  ██  ████  ████ ██    ██      ██  ██       ║
    ║       █████   █████     ████   ██ ████ ██ ██    ██      ██  ██       ║
    ║       ██  ██  ██         ██    ██  ██  ██ ██    ██ ██   ██  ██       ║
    ║       ██   ██ ███████    ██    ██      ██  ██████  ████████ ██       ║
    ║                                                                      ║
    ║                           Emoji Security                             ║
    ║                                                                      ║
    ╠══════════════════════════════════════════════════════════════════════╣
    ║                                                                      ║
    ║  Developed by: Christopher E. Matt                                   ║
    ║  Web: https://keymoji.wtf                                            ║
    ║  Kontakt: hello@keymoji.wtf                                          ║
    ║                                                                      ║
    ║  Tech Stack:                                                         ║
    ║     • Frontend: Svelte + Tailwind CSS + Webpack                      ║
    ║     • Backend: Vercel Serverless + Automations                       ║
    ║                                                                      ║
    ║  Features:                                                           ║
    ║     • 15+ Languages Support (incl. klingon & elvish)                 ║
    ║     • PWA-Ready with Service Worker                                  ║
    ║     • Premium Features with Stripe Payment (so                       ║
    ║                                                                      ║
    ║  Stats: over 10.000+ Emoji-Combinations avaiable                     ║
    ║  GitHub: https://github.com/chooomedia/keymoji                       ║
    ║                                                                      ║
    ╚══════════════════════════════════════════════════════════════════════╝
    `;

    // Style the console output
    console.log(
        '%c' + asciiArt,
        'color: #9333ea; font-family: monospace; font-size: 11px; line-height: 1.2;'
    );

    // Additional styled credits
    console.log(
        '%c🔑 KEYMOJI %c v' + appVersion,
        'color: #fbbf24; font-weight: bold; font-size: 16px;',
        'color: #ef4444; font-weight: bold; font-size: 14px;'
    );

    console.log(
        '%cTech-Stack: Svelte ⚡ Tailwind 🎨 Vercel 🚀 n8n 🤖',
        'color: #6366f1; font-size: 11px;'
    );
}

/**
 * Enhanced Language Path Validation (Apple/Airbnb Style)
 */
function ensureLanguageInPath() {
    const path = window.location.pathname;
    const supportedLanguages = [
        'en',
        'de',
        'fr',
        'es',
        'it',
        'ja',
        'ko',
        'nl',
        'pl',
        'ru',
        'tr',
        'af',
        'tlh',
        'sjn'
    ];

    // Check if path starts with a supported language
    const pathParts = path.split('/').filter(part => part.length > 0);
    const firstPart = pathParts[0];

    if (!supportedLanguages.includes(firstPart)) {
        console.warn(
            '🌐 Language code missing in URL path. Server-side redirects should handle this.'
        );
    }
}

// Cleanup function for magic link listener
function cleanupOnUnload() {
    if (typeof window !== 'undefined') {
        // Import cleanup function dynamically
        import('./stores/accountStore.js')
            .then(module => {
                if (module.cleanupMagicLinkListener) {
                    module.cleanupMagicLinkListener();
                }
            })
            .catch(error => {
                // Silently handle import errors during cleanup
                console.warn(
                    '⚠️ Failed to cleanup magic link listener:',
                    error
                );
            });
    }
}

// Global Error Handler for Browser Extension runtime.lastError
// This prevents "Unchecked runtime.lastError" errors from appearing in console
// Based on Chrome Extension best practices: https://developer.chrome.com/docs/extensions/reference/runtime/#property-lastError
function setupGlobalErrorHandlers() {
    // Handle Chrome/Browser Extension runtime.lastError
    if (typeof window !== 'undefined') {
        // CRITICAL: Catch all window errors (including runtime.lastError from extensions)
        window.addEventListener(
            'error',
            event => {
                const errorMessage =
                    event.message || event.error?.message || '';
                const errorName = event.error?.name || '';

                // Filter out benign browser extension errors
                if (
                    errorMessage.includes('runtime.lastError') ||
                    errorMessage.includes('message port closed') ||
                    errorMessage.includes('Extension context invalidated') ||
                    errorMessage.includes(
                        'The message port closed before a response was received'
                    ) ||
                    errorName === 'InvalidStateError' ||
                    errorName === 'DOMException'
                ) {
                    // Prevent these errors from appearing in console
                    event.preventDefault();
                    event.stopPropagation();
                    return false;
                }
            },
            true
        ); // Use capture phase to catch errors early

        // Override console.error to silently catch runtime.lastError
        const originalError = console.error;
        console.error = function (...args) {
            // Filter out runtime.lastError messages
            const message = args[0]?.toString() || '';
            if (
                message.includes('runtime.lastError') ||
                message.includes('message port closed') ||
                message.includes('Extension context invalidated') ||
                message.includes(
                    'The message port closed before a response was received'
                )
            ) {
                // Silently ignore - these are expected from browser extensions
                return;
            }
            // Call original console.error for other errors
            originalError.apply(console, args);
        };

        // Global error handler for unhandled promise rejections
        window.addEventListener('unhandledrejection', event => {
            const error = event.reason;
            const errorMessage = error?.message || error?.toString() || '';
            const errorName = error?.name || '';

            if (
                errorMessage.includes('runtime.lastError') ||
                errorMessage.includes('message port closed') ||
                errorMessage.includes('Extension context invalidated') ||
                errorMessage.includes(
                    'The message port closed before a response was received'
                ) ||
                errorName === 'InvalidStateError' ||
                errorName === 'DOMException'
            ) {
                // Prevent these errors from appearing in console
                event.preventDefault();
                return;
            }
        });

        // Handle Chrome extension context errors
        if (typeof chrome !== 'undefined' && chrome.runtime) {
            // Periodically clear runtime.lastError to prevent accumulation
            // This is a Chrome Extension best practice
            setInterval(() => {
                try {
                    if (chrome.runtime.lastError) {
                        // Access lastError to clear it (prevents "Unchecked" warnings)
                        void chrome.runtime.lastError;
                    }
                } catch (e) {
                    // Ignore errors when clearing
                }
            }, 1000);
        }
    }
}

// Application Initialization mit enhanced UX
function initializeApp() {
    // Setup global error handlers FIRST to catch all errors
    setupGlobalErrorHandlers();

    // Polyfill country flag emojis for Chromium on Windows (Segoe UI Emoji lacks flags).
    // Only injects a 77kB Twemoji subset font when the browser actually needs it.
    polyfillCountryFlagEmojis();

    // Display console art on production build
    displayKeymojiConsoleArt();

    // Initialize API cache (cleanup expired entries, load debug tools)
    import('./utils/apiCache').then(module => {
        module.initializeCache();
        console.log('✅ API cache initialized (prevents 429 errors)');
        if (!isProduction()) {
            console.log('🔧 apiCache debug: window.apiCache.stats()');
        }
    });

    // Import debug tools in development
    if (!isProduction()) {
        import('./utils/loadRealDataHelper.js').then(module => {
            console.log('🔧 Real Data Loader available: window.loadRealData()');
        });

        import('./utils/settingsDebug.js').then(module => {
            console.log('🔧 Settings Debug Tools loaded');
            window.keymojiDebug = module;
        });

        import('./utils/dailyUsageDebug.js').then(module => {
            console.log('🔧 Daily Usage Debug Tools loaded');
        });

        import('./utils/usageHistoryGenerator.js').then(module => {
            console.log('🔧 Usage History Generator loaded');
            console.log(
                '📊 Quick: await window.keymojiUsageGenerator.generate4Weeks()'
            );
        });

        import('./utils/chartTestData.js').then(module => {
            console.log('🎨 Chart Test Tools loaded');
            console.log(
                '⚡ Quick: window.keymojiChartTest.pro4w() for instant animation'
            );
        });

        import('./utils/chartDebugger.js').then(module => {
            console.log('🔧 Chart Debugger loaded');
            console.log('⚡ Quick: window.chartDebugger.fullDiagnosis()');
        });

        import('./utils/instantChartTest.js').then(module => {
            console.log('⚡ Instant Chart Test loaded');
            console.log('⚡ Quick: window.instantChartTest()');
        });

        import('./utils/testAPIDirectly.js').then(module => {
            console.log('🧪 Direct API Test loaded');
            console.log('⚡ Quick: await window.testAPIDirectly()');
        });
    }

    // Validate language path
    ensureLanguageInPath();

    // Enhanced keyboard shortcuts (Apple Style)
    document.addEventListener('keydown', event => {
        // ESC to close modal
        if (event.key === 'Escape' && get(isModalVisible)) {
            event.preventDefault();
            closeModal();
        }

        // CMD/CTRL + K für Quick Actions (Apple/Airbnb Style)
        if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
            event.preventDefault();
            // Future: Quick Action Modal
            console.log('🔥 Quick Actions - Coming Soon!');
        }
    });

    // Enhanced click outside modal handler
    document.addEventListener('click', event => {
        const modalElement = document.querySelector('.modal-overlay');
        if (
            modalElement &&
            event.target === modalElement &&
            get(isModalVisible)
        ) {
            closeModal();
        }
    });

    // NEW: Initialize user data stores (robust pattern like userCounter!)
    import('./stores/userDataStore.js')
        .then(module => {
            module.initializeUserData();
            console.log('✅ User data stores initialized');
        })
        .catch(error => {
            console.warn('⚠️ Failed to initialize user data stores:', error);
        });

    // Initialize Svelte App FIRST
    // The LanguageRouter will handle hiding the static loading screen once it's ready
    const appElement = document.getElementById('app');
    const app = new LanguageRouter({
        target: appElement || document.body
    });

    // Phase 3 (22.12.2026): einziger Pre-Screen-Handoff. Der Build-Zeit-
    // Container #preload-screen (scripts/lib/loader-ssr.js, SSR von
    // LoadingScreen.svelte plus Fakten-Slot) ist der einzige sichtbare
    // Vorscreen; er verschwindet erst, wenn die App ready meldet
    // (routeReadyStore): der Router rendert synchron im selben Store-Flush,
    // die Entfernung läuft danach im selben Subscriber - daher kein weißer
    // Flash, kein Layout-Shift, kein zweiter Loader auf Slow 4G und (seit
    // 23.12., SE-Ranking-F1) nie zwei H1 gleichzeitig im DOM.
    //
    // Step 1b (22.12.2026): Auf dem Blog-Index darf hier NICHTS entfernt
    // werden. Der Content-Slot bleibt dort stehen: BlogGrid entfernt
    // #preload-screen synchron im Mount-Task, wenn Prerender-Daten existieren,
    // sonst nach dem Manifest-Fetch (#59-Vertrag), damit eine crashende App nie
    // eine leere Seite hinter dem statischen Inhalt hinterlässt. Schlägt der
    // App-Boot fehl, bleibt der statische Inhalt sichtbar (#59).
    const isBlogIndex = /^\/blog\/?$/.test(window.location.pathname);
    if (!isBlogIndex) {
        routeReady.subscribe((ready) => {
            if (!ready) return;
            // SE Ranking 23.12. (F1): der Shell-H1 und der App-H1 (PageLayout
            // pageTitle) dürfen nie gleichzeitig im DOM stehen. Der Subscriber
            // läuft nach dem Svelte-Flush des Routers im selben Task und vor
            // dem nächsten Paint - entfernen ohne rAF lässt also weder einen
            // Flash noch ein Doppelt-H1-Fenster zu.
            const preloadScreen = document.getElementById('preload-screen');
            if (preloadScreen) preloadScreen.remove();
            // Incident 23.12.2026: das gescopete Critical CSS (#preload-
            // critical) geht mit dem Container, damit keine Inline-Regel
            // nach dem Handoff im Dokument steht.
            const criticalStyle = document.getElementById('preload-critical');
            if (criticalStyle) criticalStyle.remove();
        });
    }

    return app;
}

// Initialize App with error handling
const app = initializeApp();

// Production only, after the load event (docs/SERVICE-WORKER.md)
registerServiceWorker();

// Setup cleanup on page unload
// Note: 'unload' is deprecated - using 'pagehide' instead (more reliable, works with BFCache)
if (typeof window !== 'undefined') {
    // beforeunload: fires before page unloads (user confirmation dialogs)
    window.addEventListener('beforeunload', cleanupOnUnload);
    // pagehide: modern alternative to 'unload' - fires reliably even with BFCache
    window.addEventListener('pagehide', cleanupOnUnload);
}

export default app;
