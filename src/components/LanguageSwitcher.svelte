<script>
    import { slide } from 'svelte/transition';
    import { cubicInOut } from 'svelte/easing';
    import { onMount, createEventDispatcher } from 'svelte';
    import { get } from 'svelte/store';
    import { currentLanguage, changeLanguage, showLanguageMenu, translations } from '../stores/contentStore.js';
    import { supportedLanguages } from '../utils/languages';
    import { navigate } from "svelte-routing";
    
    const dispatch = createEventDispatcher();
    
    export let position = 'top'; // top, bottom
    export let display = 'full'; // full, compact
    export let showLabels = true;
    
    // CRITICAL: Reaktive Sprachwahl - selectedLang wird automatisch aktualisiert wenn currentLanguage sich ändert
    let selectedLang = $currentLanguage;
    let elvishFontLoaded = false;
    let menuRef;
    let buttonRef;
    let dropdownTop = 0;
    
    // Direkter Zugriff auf die supportedLanguages aus languageUtils
    const languages = supportedLanguages;
    
    // Funktion zum Prüfen ob die Elvish-Schriftart geladen ist
    // NOTE: @font-face ist jetzt statisch in index.css definiert - kein dynamisches Laden mehr nötig
    function preloadElvishFont() {
        // Font ist jetzt statisch in index.css definiert und wird automatisch geladen
        // Wir prüfen nur ob sie verfügbar ist
        if (document.fonts?.check('1em Tengwar Annatar')) {
            elvishFontLoaded = true;
            console.log('✅ Elvish font already loaded from CSS');
        } else {
            // Font wird automatisch geladen wenn .font-elvish Klasse angewendet wird
            elvishFontLoaded = true;
            console.log('✅ Elvish font will be loaded from CSS when needed');
        }
    }
    
    // A transform, filter or backdrop-filter on an ancestor makes that element
    // the containing block for position: fixed. The header uses translateZ(0),
    // so viewport coordinates must be converted to the header's coordinates.
    function getFixedContainingBlockOffset(el) {
        let node = el?.parentElement;
        while (node && node !== document.documentElement) {
            const style = window.getComputedStyle(node);
            const hasContainingBlock =
                (style.transform && style.transform !== 'none') ||
                (style.perspective && style.perspective !== 'none') ||
                (style.filter && style.filter !== 'none') ||
                (style.backdropFilter && style.backdropFilter !== 'none');

            if (hasContainingBlock) {
                const rect = node.getBoundingClientRect();
                return { top: rect.top, left: rect.left };
            }
            node = node.parentElement;
        }
        return { top: 0, left: 0 };
    }

    function toggleLanguageMenu(event) {
        // Prevent event from bubbling to click-outside handler
        if (event) {
            event.stopPropagation();
        }

        $showLanguageMenu = !$showLanguageMenu;

        // Schließe Category Dropdown, wenn Language Dropdown geöffnet wird
        if ($showLanguageMenu) {
            // Calculate dropdown position once when opening
            // Desktop: Position directly below header (no gap)
            // Mobile: Small gap for better UX
            if (buttonRef) {
                const buttonRect = buttonRef.getBoundingClientRect();
                const isDesktop = window.innerWidth >= 768; // md breakpoint
                const offset = getFixedContainingBlockOffset(buttonRef);
                const viewportBottom = isDesktop
                    ? buttonRect.bottom + 2 // Directly below header, no visible gap
                    : buttonRect.bottom + 4; // Small gap on mobile
                dropdownTop = viewportBottom - offset.top;
            }
            
            // Schließe Category Dropdown falls geöffnet
            const categoryDropdown = document.querySelector('#category-dropdown-menu');
            if (categoryDropdown) {
                // Trigger close event für Category Dropdown
                const categoryButton = document.querySelector('#category-toggle-button');
                if (categoryButton && categoryButton.getAttribute('aria-expanded') === 'true') {
                    categoryButton.click(); // Toggle schließt das Dropdown
                }
            }
            preloadElvishFont();
        }
    }
    
    function updateCurrentPath(langCode) {
        // Get current path
        const path = window.location.pathname;
        
        // Split path to extract non-language part
        const pathSegments = path.split('/').filter(segment => segment !== '');
        
        // Remove ALL language codes from the path
        const languageCodes = languages.map(lang => lang.code);
        const nonLanguageSegments = pathSegments.filter(segment => !languageCodes.includes(segment));
        
        // Construct new URL with new language code
        const newPath = `/${langCode}${nonLanguageSegments.length > 0 ? '/' + nonLanguageSegments.join('/') : ''}`;
        
        console.log('🔄 updateCurrentPath:', {
            originalPath: path,
            pathSegments,
            languageCodes,
            nonLanguageSegments,
            newPath
        });
        
        return newPath;
    }
    
    async function handleLanguageChange(langCode) {
        console.log('🔄 LanguageSwitcher: handleLanguageChange called with:', langCode);
        console.log('🔄 LanguageSwitcher: current selectedLang:', selectedLang);
        
        // Do nothing if it's the same language
        if (langCode === selectedLang) {
            console.log('🔄 LanguageSwitcher: Same language, closing menu');
            $showLanguageMenu = false;
            return;
        }
        
        // Vorladen der Elvish Schriftart, wenn auf Elvish gewechselt wird
        if (langCode === 'sjn') {
            preloadElvishFont();
        }
        
        console.log('🔄 LanguageSwitcher: Calling changeLanguage...');
        
        // CRITICAL: Setze selectedLang SOFORT für UI-Feedback
        selectedLang = langCode;
        
        // Set language in store (contentStore.js)
        // CRITICAL: Warte auf changeLanguage() damit Content geladen ist
        await changeLanguage(langCode);
        
        // CRITICAL: Prüfe ob Content wirklich geladen wurde
        const { translations } = await import('../stores/contentStore.js');
        const { get } = await import('svelte/store');
        const currentTranslations = get(translations);
        
        if (!currentTranslations || !currentTranslations.contactForm) {
            console.warn('⚠️ LanguageSwitcher: Translations not loaded, waiting...');
            // Warte kurz und prüfe nochmal
            await new Promise(resolve => setTimeout(resolve, 100));
        }
        
        console.log('🔄 LanguageSwitcher: Language changed to:', selectedLang);
        
        // CRITICAL: Sync with userSettings store
        try {
            const { updateSetting, userSettings } = await import('../stores/userSettingsStore.js');
            
            // Update userSettings.language to stay in sync
            const currentSettings = get(userSettings);
            if (currentSettings.language !== langCode) {
                updateSetting('language', langCode);
                console.log('✅ userSettings.language synced:', langCode);
            }
        } catch (error) {
            console.warn('⚠️ Failed to sync userSettings:', error);
        }
        
        // Get new path with updated language
        const newPath = updateCurrentPath(langCode);
        
        // Debug output
        console.log('🔄 LanguageSwitcher: Navigating to new path:', newPath);
        
        // CRITICAL: Use replace: false to trigger route change
        // replace: true würde nur die URL ändern ohne Route neu zu rendern
        // CRITICAL: Warte kurz damit Content Store aktualisiert ist
        await new Promise(resolve => setTimeout(resolve, 50));
        navigate(newPath, { replace: false });
        
        // Close menu
        $showLanguageMenu = false;
        console.log('🔄 LanguageSwitcher: Menu closed');
        
        // Trigger event for parent components
        dispatch('languageChange', langCode);
    }
    
    function getCurrentLanguageInfo(code) {
        return languages.find(lang => lang.code === code) || languages[0];
    }

    // Funktion für die korrekte Anzeige des Sprachcodes
    function getDisplayCode(code) {
        // Spezielle Anzeige für Schweizerdeutsch
        if (code === 'de-CH') {
            return 'CH';
        }
        return code.toUpperCase();
    }
    
    // Keyboard navigation - consistent with BlogGrid category dropdown
    function handleKeydown(event) {
        if (!$showLanguageMenu) return;
        
        switch (event.key) {
            case 'Escape':
                event.preventDefault();
                $showLanguageMenu = false;
                buttonRef?.focus();
                break;
            case 'ArrowDown':
                event.preventDefault();
                menuRef?.querySelector('[role="menuitem"]')?.focus();
                break;
        }
    }
    
    function handleMenuKeydown(event, langCode) {
        switch (event.key) {
            case 'Enter':
            case ' ':
                event.preventDefault();
                handleLanguageChange(langCode);
                break;
            case 'ArrowDown':
                event.preventDefault();
                event.target.parentElement?.nextElementSibling?.querySelector('[role="menuitem"]')?.focus();
                break;
            case 'ArrowUp':
                event.preventDefault();
                event.target.parentElement?.previousElementSibling?.querySelector('[role="menuitem"]')?.focus();
                break;
        }
    }
    
    onMount(() => {
        // Schriftart vorladen, wenn die aktuelle Sprache Elvish ist
        // CRITICAL: Wird auch beim initialen Laden aufgerufen
        if ($currentLanguage === 'sjn') {
            preloadElvishFont();
            
            // Ensure the correct class is applied immediately
            document.body.classList.add('font-elvish');
            
            // CRITICAL: Warte kurz und prüfe ob Font geladen wurde
            setTimeout(() => {
                const fontLoaded = document.fonts?.check('1em Tengwar Annatar') || 
                                   document.querySelector('style[data-elvish-font]');
                if (!fontLoaded) {
                    console.warn('⚠️ LanguageSwitcher: Elvish font not loaded, retrying...');
                    preloadElvishFont();
                } else {
                    console.log('✅ LanguageSwitcher: Elvish font confirmed loaded');
                }
            }, 100);
        }
        
        // Click-outside handler - consistent with BlogGrid category dropdown
        // Use capture phase to ensure it runs before other handlers
        const handleClickOutside = (event) => {
            // Get current state from store (reactive)
            const isMenuOpen = get(showLanguageMenu);
            
            if (!isMenuOpen) return;
            
            const target = event.target;
            
            // Check if click is on the language toggle button
            const languageButton = document.getElementById('language-toggle-button');
            const isInsideButton = languageButton && (languageButton.contains(target) || languageButton === target);
            
            // Check if click is on a clickable menu item (button) inside the dropdown
            // NOT on the empty space of the fixed container
            const isInsideClickableMenuItem = target.closest('#language-dropdown-menu [role="menuitem"]');
            
            // Also check other menus to avoid conflicts
            const isInsideCategoryMenu = target.closest('#category-dropdown-menu [role="menuitem"]');
            const isInsideCategoryButton = target.closest('#category-toggle-button');
            const isInsideFixedMenu = target.closest('#fixed-menu');
            const isInsideDonateMenu = target.closest('[data-menu-type="donate"]');
            
            // Close dropdown if click is outside all clickable elements
            // This includes clicks on the empty space of the fixed container
            if (!isInsideButton && 
                !isInsideClickableMenuItem && 
                !isInsideCategoryMenu && 
                !isInsideCategoryButton && 
                !isInsideFixedMenu && 
                !isInsideDonateMenu) {
                showLanguageMenu.set(false);
            }
        };
        
        // Use capture phase for better reliability
        document.addEventListener('click', handleClickOutside, true);
        document.addEventListener('keydown', handleKeydown);
        
        return () => {
            document.removeEventListener('click', handleClickOutside, true);
            document.removeEventListener('keydown', handleKeydown);
        };
    });
    
    // CRITICAL: Reaktive Sprachwahl - selectedLang wird automatisch aktualisiert wenn currentLanguage sich ändert
    // Dies ist wichtig für die UI-Reaktivität wenn die Sprache von außen geändert wird (z.B. durch URL-Änderung)
    $: selectedLang = $currentLanguage;
    
    // Reaktive Schriftart-Anwendung
    $: if ($currentLanguage === 'sjn') {
        preloadElvishFont();
        document.body.classList.add('font-elvish');
    } else {
        document.body.classList.remove('font-elvish');
    }
</script>
    
<div class="language-switcher {position} {display}">
    <button
        id="language-toggle-button"
        bind:this={buttonRef}
        type="button"
        class="transition-all transform hover:scale-105 focus:scale-105 active:scale-95 rounded-full font-medium disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:focus:scale-100 disabled:active:scale-100 bg-powder-50 text-black dark:bg-aubergine-900 dark:text-powder-50 w-14 h-14 p-0 inline-flex items-center justify-center flex-shrink-0 md:w-auto md:px-4 md:py-3"
        on:click={toggleLanguageMenu}
        aria-label={$showLanguageMenu ? ($translations?.languageSwitcher?.closeMenu || 'Close language menu') : ($translations?.languageSwitcher?.changeLanguage || 'Change language')}
        aria-haspopup="true"
        aria-expanded={$showLanguageMenu}
        aria-controls="language-dropdown-menu"
        title={$translations?.languageSwitcher?.changeLanguage || 'Change language'}
    >
        <div class="flex items-center justify-center md:justify-between w-full">
            <div class="flex items-center justify-center">
                <span class="flag-icon text-xl md:text-base md:mr-3 leading-none">{getCurrentLanguageInfo(selectedLang).flag}</span>
                {#if showLabels || display === 'full'}
                    <!-- Auf Mobile versteckt, nur auf md+ sichtbar -->
                    <span class="lang-code uppercase hidden md:inline">{getDisplayCode(selectedLang)}</span>
                {/if}
            </div>
            {#if display === 'full'}
                <!-- Chevron auf Mobile versteckt, nur auf md+ sichtbar -->
                <div class="items-center ml-3 hidden md:flex">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="transition-transform duration-200 {$showLanguageMenu ? 'transform rotate-180' : ''}">
                        <polyline points="6 9 12 15 18 9"></polyline>
                    </svg>
                </div>
            {/if}
        </div>
    </button>
    
    <!-- Dropdown Menu - Desktop: Directly below header, no top/left/right border -->
    {#if $showLanguageMenu}
        <div 
            id="language-dropdown-menu"
            bind:this={menuRef}
            class="fixed w-full flex flex-wrap justify-center z-40 right-0 left-0"
            style="top: {dropdownTop}px;"
            role="menu"
            aria-orientation="vertical"
            aria-labelledby="language-toggle-button"
            aria-label="Language selection menu"
        >
            <div 
                class="w-48 mx-auto bg-white dark:bg-aubergine-900 
                    rounded-t-none rounded-b-xl 
                    shadow-lg
                    overflow-hidden"
                in:slide={{ y: -5, duration: 400, easing: cubicInOut }}
                out:slide={{ y: 5, duration: 400, easing: cubicInOut }}
            >
                <div class="max-h-96 overflow-y-auto custom-scrollbar">
                <ul class="py-2" role="none">
                    {#each languages as lang, itemIndex (itemIndex)}
                        <li role="none" lang={lang.ogLocale}>
                            <button
                                class="flex items-center w-full px-4 py-3 hover:bg-aubergine-50 dark:hover:bg-aubergine-800 focus:bg-aubergine-50 dark:focus:bg-aubergine-800 active:bg-aubergine-100 dark:active:bg-aubergine-700 text-sm transition-all text-black dark:text-white"
                                role="menuitem"
                                on:click={() => handleLanguageChange(lang.code)}
                                on:keydown={(e) => handleMenuKeydown(e, lang.code)}
                                aria-current={$currentLanguage === lang.code ? 'true' : 'false'}
                                tabindex="-1"
                                aria-label="Switch to {lang.name} language"
                                title={lang.name}
                            >
                                <span class="flag-icon text-xl mr-3" aria-hidden="true">{lang.flag}</span>
                                <span class="lang-name flex-1 text-left">{lang.name}</span>
                                {#if $currentLanguage === lang.code}
                                    <span class="ml-auto text-yellow shrink-0" aria-label="Currently selected language">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                            <polyline points="20 6 9 17 4 12"></polyline>
                                        </svg>
                                    </span>
                                {/if}
                            </button>
                        </li>
                    {/each}
                </ul>
                </div>
            </div>
        </div>
    {/if}
</div>