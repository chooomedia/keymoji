<script>
  import { slide } from 'svelte/transition';
  import { cubicInOut } from 'svelte/easing';
  import { navigate } from 'svelte-routing';
  import { get } from 'svelte/store';

  import { darkMode, showDonateMenu, isLoggedIn, currentAccount } from 'stores/appStores';
  import { showLanguageMenu, translations } from '../stores/contentStore.js';
  import { createEventDispatcher, onMount } from 'svelte';
  import ModalDebug from '../components/UI/ModalDebug.svelte';
  import { initializeAccountFromCookies } from '../stores/accountStore.js';
  import { 
    whatsappIcon, 
    linkedinIcon, 
    emailIcon, 
    kofiIcon,
    twitterIcon,
    fbmessengerIcon,
    telegramIcon,
    paypalIcon,
    redditIcon,
    instagramIcon
  } from '../assets/shapes.js';
  import { currentLanguage } from '../stores/contentStore.js';
  import { navigateToContact } from '../utils/navigation';
  import { storageHelpers, STORAGE_KEYS } from '../config/storage.js';
  import { isDevelopment } from '../utils/environment';
  import { hasConsented } from '../stores/consentStore.js';
  import ConsentModal from '../components/UI/ConsentModal.svelte';
  import FooterInfo from './FooterInfo.svelte';
  import { readingProgress } from '../stores/readingProgressStore.js';

  const dispatch = createEventDispatcher();

  export let align;

  let showMenu = false;
  let selectedLink = undefined;
  let showDebugModal = false;
  let navWidth = 0;
  let navHeight = 0;

  let consentModalOpen = false;

  function openConsentModal() {
    consentModalOpen = true;
  }

  // Click-Outside Handler - consistent with LanguageSwitcher
  onMount(() => {
    // Initialize account from cookies
    initializeAccountFromCookies();

    // Auto-open consent modal on first visit (after 1s delay)
    if (!hasConsented()) {
      setTimeout(() => openConsentModal(), 1000);
    }
    
    // Click-outside handler - consistent with LanguageSwitcher and BlogGrid
    // Use capture phase to ensure it runs before other handlers
    const handleClickOutside = (event) => {
      const target = event.target;
      
      // Check if click is on the share menu button
      const shareMenuButton = document.getElementById('share-menu-button');
      const isInsideShareButton = shareMenuButton && (shareMenuButton.contains(target) || shareMenuButton === target);
      
      // Check if click is on a clickable menu item (link) inside the share menu
      const isInsideShareMenuItem = target.closest('#fixed-menu [role="menuitem"]');
      
      // Check if click is on the donate button
      const donateButton = document.querySelector('[data-menu-type="donate"]');
      const isInsideDonateButton = donateButton && (donateButton.contains(target) || donateButton === target);
      
      // Check if click is on a clickable menu item inside the donate menu
      const isInsideDonateMenuItem = target.closest('[data-menu-type="donate"] + div [role="menuitem"]');
      
      // Also check other menus to avoid conflicts
      const isInsideLanguageMenu = target.closest('#language-dropdown-menu [role="menuitem"]');
      const isInsideLanguageButton = target.closest('#language-toggle-button');
      const isInsideCategoryMenu = target.closest('#category-dropdown-menu [role="menuitem"]');
      const isInsideCategoryButton = target.closest('#category-toggle-button');
      
      // Close share menu if click is outside all relevant elements
      if (showMenu && 
          !isInsideShareButton && 
          !isInsideShareMenuItem && 
          !isInsideDonateButton && 
          !isInsideDonateMenuItem && 
          !isInsideLanguageMenu && 
          !isInsideLanguageButton && 
          !isInsideCategoryMenu && 
          !isInsideCategoryButton) {
        showMenu = false;
        selectedLink = undefined;
      }
      
      // Close donate menu if click is outside all relevant elements
      if (get(showDonateMenu) && 
          !isInsideDonateButton && 
          !isInsideDonateMenuItem && 
          !isInsideShareButton && 
          !isInsideShareMenuItem && 
          !isInsideLanguageMenu && 
          !isInsideLanguageButton && 
          !isInsideCategoryMenu && 
          !isInsideCategoryButton) {
        showDonateMenu.set(false);
      }
    };
    
    // Use capture phase for better reliability
    document.addEventListener('click', handleClickOutside, true);

    return () => {
      document.removeEventListener('click', handleClickOutside, true);
    };
  });

  async function toggleDarkMode() {
    const currentDarkMode = get(darkMode);
    const newDarkMode = !currentDarkMode;
    const newTheme = newDarkMode ? 'dark' : 'light';
    
    // Update darkMode store
    darkMode.set(newDarkMode);
    
    // Save to storage
    storageHelpers.set(STORAGE_KEYS.DARK_MODE, newDarkMode);
    storageHelpers.set(STORAGE_KEYS.THEME, newTheme);
    
    // Update DOM
    if (typeof document !== 'undefined') {
      if (newDarkMode) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
    
    // CRITICAL: Sync with userSettings store
    try {
      const { updateSetting, userSettings } = await import('../stores/userSettingsStore.js');
      
      // Update userSettings.theme to stay in sync
      const currentSettings = get(userSettings);
      if (currentSettings.theme !== newTheme) {
        updateSetting('theme', newTheme);
        console.log('✅ userSettings.theme synced:', newTheme);
      }
    } catch (error) {
      console.warn('⚠️ Failed to sync userSettings theme:', error);
    }
  }

  function toggleMenu(menuType, event) {
    // Prevent event from bubbling to click-outside handler
    if (event) {
      event.stopPropagation();
    }
    
    if (menuType === 'donate') {
      showDonateMenu.update(value => !value);
      showMenu = false;
      
      // Schließe Language Dropdown, wenn Donate Dropdown geöffnet wird
      if (get(showDonateMenu)) {
        const languageButton = document.querySelector('#language-toggle-button');
        if (languageButton && languageButton.getAttribute('aria-expanded') === 'true') {
          languageButton.click(); // Toggle schließt das Dropdown
        }
      }
    } else if (menuType === 'share') {
      showMenu = !showMenu;
      showDonateMenu.set(false);
      
      // Schließe Language Dropdown, wenn Share Menu geöffnet wird
      if (showMenu) {
        const languageButton = document.querySelector('#language-toggle-button');
        if (languageButton && languageButton.getAttribute('aria-expanded') === 'true') {
          languageButton.click(); // Toggle schließt das Dropdown
        }
        
        // Schließe Category Dropdown falls geöffnet
        const categoryButton = document.querySelector('#category-toggle-button');
        if (categoryButton && categoryButton.getAttribute('aria-expanded') === 'true') {
          categoryButton.click(); // Toggle schließt das Dropdown
        }
      }
    }

    dispatch('toggleMenu', { menuType });
  }

  function toggleDebugModal() {
    showDebugModal = !showDebugModal;
  }

  function clearLocalStorage() {
    const confirmed = confirm('⚠️ Clear ALL localStorage data? This cannot be undone!');
    if (confirmed) {
      storageHelpers.clearAll();
      console.log('✅ localStorage cleared! Reloading page...');
      window.location.reload();
    }
  }

  function selectLink(links, id) {
    if (links && Array.isArray(links)) {
      const link = links.find(o => o.id === id);
      selectedLink = selectedLink === link ? undefined : link;
    }
  }

  function closeAll() {
    selectedLink = undefined;
    showMenu = false;
    showDonateMenu.set(false);
  }

  // Reaktive Bindungen für Links - jetzt über t() verwaltet
  const shareLinks = [
    {
      id: 'linkedin',
      name: 'LinkedIn',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`,
      target: '_blank',
      svgContent: linkedinIcon
    },
    {
      id: 'reddit',
      name: 'Reddit',
      href: `https://www.reddit.com/submit?url=${encodeURIComponent(window.location.href)}&title=${encodeURIComponent('Keymoji - Emoji Password Generator')}`,
      target: '_blank',
      svgContent: redditIcon
    },
    {
      id: 'twitter',
      name: 'X (twitter)',
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent('Check out Keymoji - Emoji Password Generator! 🔑')}&url=${encodeURIComponent(window.location.href)}`,
      target: '_blank',
      svgContent: twitterIcon
    },
    {
      id: 'facebook',
      name: 'FB Messenger',
      href: `fb-messenger://share?link=${encodeURIComponent(window.location.href)}&app_id=[578001951341565]`,
      target: '_blank',
      svgContent: fbmessengerIcon
    },
    {
      id: 'whatsapp',
      name: 'WhatsApp',
      href: `https://wa.me/?text=${encodeURIComponent('Check out Keymoji - Emoji Password Generator! 🔑 ' + window.location.href)}`,
      target: '_blank',
      svgContent: whatsappIcon
    },
    {
      id: 'telegram',
      name: 'Telegram',
      href: `https://t.me/share/url?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent('Check out Keymoji - Emoji Password Generator! 🔑')}`,
      target: '_blank',
      svgContent: telegramIcon
    },
    {
      id: 'email',
      name: 'Email',
      href: `mailto:?subject=${encodeURIComponent('Keymoji - Emoji Password Generator')}&body=${encodeURIComponent('Check out this awesome emoji password generator: ' + window.location.href)}`,
      target: '_blank',
      svgContent: emailIcon
    }
  ];
  const donateLinks = [
    {
      id: 'ko-fi',
      name: 'Ko-Fi',
      href: 'https://ko-fi.com/keymoji',
      target: '_blank',
      svgContent: kofiIcon
    },
    {
      id: 'paypal',
      name: 'PayPal',
      href: 'https://paypal.me/keymoji/2',
      target: '_blank',
      svgContent: paypalIcon
    }
  ];
</script>

{#if showMenu}
  <button aria-label="close opened menu"
    class="fixed inset-0 bg-black/20 dark:bg-black/40 backdrop-blur-sm z-10"
    on:click|preventDefault|stopPropagation={closeAll}
    in:slide={{ y: 5, duration: 400, easing: cubicInOut }} 
    out:slide={{ y: -5, duration: 400, easing: cubicInOut }} 
  ></button>
{/if}

<div id="fixed-menu" class="main-footer pb-4 flex flex-col justify-center items-center w-full bg-transparent backdrop-blur-md">
  <div class="fixed-menu-nav-shell relative inline-flex flex-col items-center justify-center">
    {#if showMenu && shareLinks.length > 0}
      <ul
        id="share-menu-list"
        class="absolute bottom-16 left-1/2 transform -translate-x-1/2 z-30 w-34 rounded-t-xl bg-creme-500 dark:bg-aubergine-900 ring-1 ring-black ring-opacity-5 pt-2 shadow-lg"
        role="menu"
        aria-orientation="vertical"
        aria-labelledby="share-menu-button">
        {#each shareLinks as link (link.id)}
        <li
          in:slide={{ y: -5, duration: 400, easing: cubicInOut }}
          out:slide={{ y: 5, duration: 400, easing: cubicInOut }}>
          <a
            href={link.href}
            target={link.target}
            class="flex flex-wrap text-black dark:text-white md:px-4 px-4 py-3 text-sm w-full text-left hover:bg-aubergine-50"
            role="menuitem"
            class:active={selectedLink === link}
            rel={link.rel}
            title={link.title}
            on:click={() => selectLink(1, link.id)}
          >
            {#if link.svgContent}
              <svg class="w-5 h-5 mr-2 transition" viewBox="0 0 24 24" fill="currentColor" alt={link.alt || ''}>
                <!-- eslint-disable-next-line svelte/no-at-html-tags -- statisches SVG aus src/assets/shapes.js -->
                {@html link.svgContent}
              </svg>
            {/if}
            <p class="text-black dark:text-white">{link.name}</p>
          </a>
          </li>
        {/each}
      </ul>
    {/if}

    <FooterInfo liftForRing={$readingProgress.active} />

    <div class="relative inline-flex items-center justify-center z-20">
      {#if $readingProgress.active && navWidth > 0 && navHeight > 0}
      {@const ringW = navWidth + 8}
      {@const ringH = navHeight + 8}
      {@const ringR = (navHeight + 4) / 2}
      <svg
        class="fixed-menu-progress-svg"
        width={ringW}
        height={ringH}
        viewBox="0 0 {ringW} {ringH}"
        aria-hidden="true"
      >
        <rect
          x="2"
          y="2"
          width={navWidth + 4}
          height={navHeight + 4}
          rx={ringR}
          ry={ringR}
          fill="none"
          stroke-width="4"
          class="fixed-menu-progress-track"
        />
        <rect
          x="2"
          y="2"
          width={navWidth + 4}
          height={navHeight + 4}
          rx={ringR}
          ry={ringR}
          fill="none"
          stroke-width="4"
          stroke-linecap="round"
          pathLength="100"
          stroke-dasharray="100"
          stroke-dashoffset={100 - $readingProgress.percent}
          class="fixed-menu-progress-stroke"
        />
      </svg>
    {/if}

    <nav
      id="fixed-menu-nav"
      bind:clientWidth={navWidth}
      bind:clientHeight={navHeight}
      class="bg-creme-500 dark:bg-aubergine-800 rounded-full transition duration-300 ease-in-out transform shadow-lg {align}-0 flex {showMenu ? 'opened' : 'closed'}"
      aria-label="Main"
    >
    <div class="w-auto justify-center flex gap-2 rounded-full">
      <button 
        aria-label={$darkMode ? ($translations?.fixedMenu?.tooltips?.lightMode || 'Switch to light mode') : ($translations?.fixedMenu?.tooltips?.darkMode || 'Switch to dark mode')}
        on:click={toggleDarkMode} 
        class="btn border-4 p-4 border-creme-500 dark:border-aubergine-800 dark:text-white bg-powder-300 dark:bg-aubergine-900 w-16 h-16 rounded-full flex items-center justify-center text-xl transition-all transform hover:scale-105 focus:scale-105 active:scale-95 focus:ring-2 focus:ring-yellow-50 focus:ring-offset-2"
        title={$darkMode ? ($translations?.fixedMenu?.tooltips?.lightMode || 'Switch to light mode') : ($translations?.fixedMenu?.tooltips?.darkMode || 'Switch to dark mode')}
      >
        {#if $darkMode}🌙{:else}🌞{/if}
      </button>
      <button 
        id="share-menu-button"
        aria-label={showMenu ? ($translations?.fixedMenu?.tooltips?.closeShare || 'Close share menu') : ($translations?.fixedMenu?.tooltips?.openShare || 'Share Keymoji')}
        on:click={(e) => toggleMenu('share', e)} 
        class="{showMenu ? 'opened' : 'closed'} btn border-4 p-4 border-creme-500 dark:border-aubergine-800 dark:text-white bg-powder-300 dark:bg-aubergine-900 w-16 h-16 rounded-full flex items-center justify-center text-xl transition-all transform hover:scale-105 focus:scale-105 active:scale-95 focus:ring-2 focus:ring-yellow-50 focus:ring-offset-2"
        title={showMenu ? ($translations?.fixedMenu?.tooltips?.closeShare || 'Close share menu') : ($translations?.fixedMenu?.tooltips?.openShare || 'Share Keymoji')}
        aria-expanded={showMenu}
        aria-haspopup="true"
        aria-controls="share-menu-list"
      >
        {#if showMenu}💔{:else}❤️{/if}
      </button>
      <button 
        aria-label={$translations?.fixedMenu?.tooltips?.contact || 'Contact us'}
        on:click={navigateToContact} 
        class="btn border-4 p-4 border-creme-500 dark:border-aubergine-800 dark:text-white bg-powder-300 dark:bg-aubergine-900 w-16 h-16 rounded-full flex items-center justify-center text-xl transition-all transform hover:scale-105 focus:scale-105 active:scale-95 focus:ring-2 focus:ring-yellow-50 focus:ring-offset-2"
        title={$translations?.fixedMenu?.tooltips?.contact || 'Contact us'}
      >
        💌
      </button>
      <button
        aria-label={$translations?.fixedMenu?.tooltips?.privacy || 'Privacy settings'}
        on:click={openConsentModal}
        class="btn border-4 p-4 border-creme-500 dark:border-aubergine-800 dark:text-white bg-powder-300 dark:bg-aubergine-900 w-16 h-16 rounded-full flex items-center justify-center text-xl transition-all transform hover:scale-105 focus:scale-105 active:scale-95 focus:ring-2 focus:ring-yellow-50 focus:ring-offset-2"
        title={$translations?.fixedMenu?.tooltips?.privacy || 'Privacy settings'}
      >
        🍪
      </button>
      <!-- Debug Button (DEV MODE ONLY!) -->
      {#if isDevelopment()}
      <button 
        aria-label={$translations?.fixedMenu?.tooltips?.debug || 'Open debug info (Dev only)'}
        on:click={toggleDebugModal} 
        class="btn border-4 p-4 border-creme-500 dark:border-aubergine-800 dark:text-white bg-powder-300 dark:bg-aubergine-900 w-16 h-16 rounded-full flex items-center justify-center text-xl transition-all transform hover:scale-105 focus:scale-105 active:scale-95 focus:ring-2 focus:ring-yellow-50 focus:ring-offset-2"
        title={$translations?.fixedMenu?.tooltips?.debug || 'Open debug info (Dev only)'}
      >
        🐛
      </button>
      {/if}
      {#if isDevelopment()}
      <button 
        aria-label="Clear localStorage"
        on:click={clearLocalStorage} 
        class="btn border-4 p-4 border-creme-500 dark:border-aubergine-800 dark:text-white bg-powder-300 dark:bg-aubergine-900 w-16 h-16 rounded-full flex items-center justify-center text-xl transition-all transform hover:scale-105 focus:scale-105 active:scale-95 focus:ring-2 focus:ring-yellow-50 focus:ring-offset-2"
        title="Clear all localStorage data (Dev only)"
      >
        🧹
      </button>
      {/if}
      <button 
        aria-label={$showDonateMenu ? ($translations?.fixedMenu?.tooltips?.closeDonate || 'Close donation menu') : ($translations?.fixedMenu?.tooltips?.donate || 'Support us')}
        on:click={(e) => toggleMenu('donate', e)} 
        class="btn border-4 p-4 border-creme-500 dark:border-aubergine-800 dark:text-white bg-powder-300 dark:bg-aubergine-900 w-16 h-16 rounded-full flex items-center justify-center text-xl md:hidden transition-all transform hover:scale-105 focus:scale-105 active:scale-95 focus:ring-2 focus:ring-yellow-50 focus:ring-offset-2"
        title={$showDonateMenu ? ($translations?.fixedMenu?.tooltips?.closeDonate || 'Close donation menu') : ($translations?.fixedMenu?.tooltips?.donate || 'Support us')}
      >
        {#if $showDonateMenu}❌{:else}☕{/if}
      </button>
    </div>
  </nav>
    </div>
  </div>

  <div class="fixed bottom-4 right-4 z-50">
    <button 
      data-menu-type="donate"
      aria-label={$showDonateMenu ? ($translations?.fixedMenu?.tooltips?.closeDonate || 'Close donation menu') : ($translations?.fixedMenu?.tooltips?.donate || 'Support us')}
      on:click={(e) => toggleMenu('donate', e)} 
      class="hidden md:flex items-center justify-center btn border-4 h-16 px-5 border-creme-500 dark:border-aubergine-800 dark:text-white bg-powder-300 dark:bg-aubergine-900 rounded-full shadow-lg relative z-50 transition-all transform hover:scale-105 focus:scale-105 active:scale-95 focus:ring-2 focus:ring-yellow-50 focus:ring-offset-2"
      title={$showDonateMenu ? ($translations?.donateButton?.openText || 'Close') : ($translations?.donateButton?.text || 'Support us')}
    >
      <span class="text-xl mr-2">{#if $showDonateMenu}❌{:else}☕{/if}</span>
      <span class="text-sm font-semibold">
          {$showDonateMenu ? $translations.donateButton.openText : $translations.donateButton.text}
      </span>
    </button>
    
    {#if $showDonateMenu && donateLinks.length > 0}
    <div class="md:absolute relative z-20 left-0 bottom-16 transform -translate-x-24 md:-translate-x-0 md:mr-0 md:ml-6 mr-4">
      <ul 
        class="w-44 rounded-t-xl shadow-lg bg-creme-500 dark:bg-aubergine-900 ring-1 ring-black ring-opacity-5 z-auto py-2"
        aria-labelledby="menu-button"
        in:slide={{ y: 5, duration: 400, easing: cubicInOut }}
        out:slide={{ y: -5, duration: 400, easing: cubicInOut }}
      >
        {#each donateLinks as dlink (dlink.id)}
        <li
            in:slide={{ y: -5, duration: 400, easing: cubicInOut }} 
            out:slide={{ y: 5, duration: 400, easing: cubicInOut }} >
          <a 
            href={dlink.href} 
            target={dlink.target} 
            class="flex flex-wrap text-black dark:text-white md:px-4 px-4 py-3 text-sm w-full text-left hover:bg-aubergine-50" 
            role="menuitem" 
            class:active={selectedLink === dlink} 
            rel={dlink.rel} 
            title={dlink.title} 
            on:click={() => selectLink(donateLinks, dlink.id)}
          >
            {#if dlink.svgContent}
              <svg class="w-5 h-5 mr-2 transition" viewBox="0 0 32 32" fill="currentColor" alt={dlink.alt || ''}>
                <!-- eslint-disable-next-line svelte/no-at-html-tags -- statisches SVG aus src/assets/shapes.js -->
                {@html dlink.svgContent}
              </svg>
            {/if}
            <p class="text-black dark:text-white">{dlink.name}</p>
          </a>
        </li>
        {/each}
      </ul>
    </div>
    {/if}
  </div>
</div>

<!-- Consent Modal — eigenständige Svelte-Komponente mit vollem Reaktivitätszugang -->
<ConsentModal bind:isOpen={consentModalOpen} on:close={() => consentModalOpen = false} />

<!-- Debug Modal -->
<ModalDebug isVisible={showDebugModal} on:close={() => showDebugModal = false} />

<svelte:head>
  {#if showMenu}
    <style>
      body { overflow: hidden; }
    </style>
  {/if}
</svelte:head>