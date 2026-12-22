<!-- src/components/UI/ModalDebug.svelte -->
<script>
    import { createEventDispatcher } from 'svelte';
    import { slide, fade } from 'svelte/transition';
    import { 
        isLoggedIn, 
        dailyLimit, 
        currentAccount, 
        userProfile, 
        accountTier,
        successfulStoryRequests,
        isDisabled,
        currentLanguage,
        darkMode
    } from 'stores/appStores'
    import { isLoggingIn, loginError, loginWithMagicLink } from '../../stores/accountStore.js';
    import { 
        showSuccess, 
        showError, 
        showWarning, 
        showInfo,
        showMagicLinkSending,
        showMagicLinkSent,
        showMagicLinkVerifying,
        showMagicLinkVerified,
        showMagicLinkVerificationFailed,
        showAccountLoginSuccess,
        showAccountLogoutSuccess,
        showModalWithContent,
        closeModal as closeAppModal
    } from '../../stores/modalStore';
    import { incrementDailyUsage } from '../../stores/dailyUsageStore.js';
    
    // Import translations
    import { translations } from '../../stores/contentStore.js';
    import { isDevelopment } from '../../utils/environment';

    const dispatch = createEventDispatcher();

    export let isVisible = false;

    const CHROME_EXTENSION_URL = 'https://chromewebstore.google.com/';
    const EDGE_EXTENSION_URL = 'https://microsoftedge.microsoft.com/addons/';
    const FIREFOX_EXTENSION_URL = 'https://addons.mozilla.org/firefox/';

    const browserIcons = {
        chrome: 'https://upload.wikimedia.org/wikipedia/commons/e/e1/Google_Chrome_icon_%28February_2022%29.svg',
        edge: 'https://upload.wikimedia.org/wikipedia/commons/9/98/Microsoft_Edge_logo_%282019%29.svg',
        firefox: 'https://upload.wikimedia.org/wikipedia/commons/a/a0/Firefox_logo%2C_2019.svg',
        brave: 'https://upload.wikimedia.org/wikipedia/commons/9/9d/Brave_lion_icon.svg'
    };

    // Active tab state
    let activeTab = 'account';

    function closeModal() {
        dispatch('close');
    }

    function handleBackdropClick(event) {
        if (event.target === event.currentTarget) {
            closeModal();
        }
    }

    // Test Functions
    async function testLogin() {
        try {
            await loginWithMagicLink('test@example.com', 'Test User');
            showSuccess('Login test completed!', 2000);
        } catch (error) {
            showError('Login test failed: ' + error.message, 3000);
        }
    }

    function testDailyLimit() {
        dailyLimit.set({ limit: 9, used: 3 });
        showInfo('Daily limit set to 3/9 (FREE tier)', 2000);
    }

    function testProAccount() {
        accountTier.set('pro');
        isLoggedIn.set(true);
        currentAccount.set({
            email: 'pro@example.com',
            name: 'Pro User',
            verified: true
        });
        showSuccess('Pro account activated!', 2000);
    }

    function testFreeAccount() {
        accountTier.set('free');
        isLoggedIn.set(true);
        currentAccount.set({
            email: 'free@example.com',
            name: 'Free User',
            verified: true
        });
                    showSuccess($translations?.accountManager?.messages?.freeAccountActivated || 'Free account activated!', 2000);
    }

    function testGuestAccount() {
        isLoggedIn.set(false);
        currentAccount.set(null);
        accountTier.set('free');
        dailyLimit.set({ limit: 5, used: 0 }); // GUEST: 5 generations
        showInfo('Guest account activated!', 2000);
    }

    function testDailyLimitExceeded() {
        dailyLimit.set({ limit: 9, used: 9 });
        showWarning('Daily limit exceeded (FREE: 9/9)!', 3000);
    }

    function testStoryGeneration() {
        successfulStoryRequests.update(n => n + 1);
        showSuccess('Story generated!', 2000);
    }

    function testDarkMode() {
        darkMode.update(value => !value);
        showInfo('Dark mode toggled!', 2000);
    }

    function testLanguageChange() {
        const languages = ['en', 'de', 'fr', 'es', 'ja', 'ko', 'tlh', 'sjn'];
        const randomLang = languages[Math.floor(Math.random() * languages.length)];
        currentLanguage.set(randomLang);
        showInfo(`Language changed to ${randomLang}!`, 2000);
    }

    function testModalSystem() {
        showSuccess('Success modal test!', 2000);
        setTimeout(() => showError('Error modal test!', 2000), 500);
        setTimeout(() => showWarning('Warning modal test!', 2000), 1000);
        setTimeout(() => showInfo('Info modal test!', 2000), 1500);
    }

    // Modal Test Functions
    function testMagicLinkSending() {
        showMagicLinkSending('test@example.com');
    }

    function testMagicLinkSent() {
        showMagicLinkSent('test@example.com');
    }

    function testMagicLinkVerifying() {
        showMagicLinkVerifying('test@example.com');
    }

    function testMagicLinkVerified() {
        showMagicLinkVerified('test@example.com', 'TestUser');
    }

    function testMagicLinkVerificationFailed() {
        showMagicLinkVerificationFailed('Invalid token');
    }

    function testAccountLoginSuccess() {
        showAccountLoginSuccess('TestUser');
    }

    function testAccountLogoutSuccess() {
        showAccountLogoutSuccess();
    }

    function testModalSequence() {
        // Simulate complete OTP flow
        showMagicLinkSending('test@example.com');
        setTimeout(() => {
            showMagicLinkSent('test@example.com');
        }, 2000);
        setTimeout(() => {
            showMagicLinkVerifying('test@example.com');
        }, 4000);
        setTimeout(() => {
            showMagicLinkVerified('test@example.com', 'TestUser');
        }, 6000);
    }

    function testExtensionPromoModal() {
        const isGerman = String($currentLanguage || '').startsWith('de');
        const copy = isGerman
            ? {
                  eyebrow: 'Keymoji im Browser',
                  title:
                      'Erstelle sichere Emoji-Passwörter direkt im Anmeldefeld.',
                  body:
                      'Erstelle ein Emoji-Passwort direkt im Passwortfeld. Lokal, schnell und nur nach deiner Bestätigung.',
                  proof:
                      'Kein Account. Kein Tracking. Keine generierten Keymojis auf Servern.',
                  primary: 'Öffnen',
                  secondary: 'Vielleicht später'
              }
            : {
                  eyebrow: 'Keymoji for your browser',
                  title:
                      'Create secure emoji passwords without leaving the signup field.',
                  body:
                      'Create an emoji password directly inside password fields. Local, fast, and only when you confirm.',
                  proof:
                      'No account. No tracking. No generated Keymojis sent to servers.',
                  primary: 'Open',
                  secondary: 'Maybe later'
              };
        const browserTargets = [
            {
                id: 'chrome',
                name: 'Chrome',
                label: 'Chrome',
                href: CHROME_EXTENSION_URL,
                iconSrc: browserIcons.chrome
            },
            {
                id: 'edge',
                name: 'Edge',
                label: 'Edge',
                href: EDGE_EXTENSION_URL,
                iconSrc: browserIcons.edge
            },
            {
                id: 'firefox',
                name: 'Firefox',
                label: 'Firefox',
                href: FIREFOX_EXTENSION_URL,
                iconSrc: browserIcons.firefox
            },
            {
                id: 'brave',
                name: 'Brave',
                label: 'Brave',
                href: CHROME_EXTENSION_URL,
                iconSrc: browserIcons.brave
            }
        ];

        closeModal();
        setTimeout(() => {
            showModalWithContent(
                {
                    html: `
                        <div style="display:grid;gap:12px;">
                            <p style="font-size:18px;line-height:1.25;font-weight:800;margin:0;color:inherit;">${copy.title}</p>
                            <p style="margin:0;color:inherit;opacity:.82;">${copy.body}</p>
                        </div>
                    `
                },
                {
                    title: copy.eyebrow,
                    icon: '🔥',
                    type: 'info',
                    duration: 10000,
                    browserTargets,
                    selectedBrowserId: 'chrome',
                    proofText: copy.proof,
                    primaryButton: {
                        text: copy.primary,
                        action: target => {
                            window.open(
                                target?.href || CHROME_EXTENSION_URL,
                                '_blank',
                                'noopener,noreferrer'
                            );
                            closeAppModal();
                        }
                    },
                    secondaryButton: {
                        text: copy.secondary,
                        action: closeAppModal
                    }
                }
            );
        }, 200);
    }

    /**
     * SECURITY: Clear all data (DEV MODE ONLY!)
     * Production users CANNOT clear their data.
     */
    function clearAllData() {
        if (!isDevelopment()) {
            showError('❌ [SECURITY] This function is only available in development mode!', 5000);
            return;
        }
        
        isLoggedIn.set(false);
        currentAccount.set(null);
        accountTier.set('free');
        dailyLimit.set({ limit: 3, used: 0 });
        successfulStoryRequests.set(0);
        loginError.set(null);
        isLoggingIn.set(false);
        showSuccess('All data cleared! (Dev Mode)', 2000);
    }

    /**
     * SECURITY: Erase localStorage (DEV MODE ONLY!)
     * Production users CANNOT erase their storage.
     */
    function eraseLocalStorage() {
        if (!isDevelopment()) {
            showError('❌ [SECURITY] This function is only available in development mode!', 5000);
            return;
        }
        
        try {
            localStorage.clear();
            sessionStorage.clear();
            showSuccess('Local storage cleared! 🗑️ (Dev Mode)', 2000);
        } catch (error) {
            showError('Failed to clear storage: ' + error.message, 3000);
        }
    }

    /**
     * SECURITY: Erase and reload (DEV MODE ONLY!)
     * Production users CANNOT erase their storage.
     */
    function eraseAndReload() {
        if (!isDevelopment()) {
            showError('❌ [SECURITY] This function is only available in development mode!', 5000);
            return;
        }
        
        try {
            localStorage.clear();
            sessionStorage.clear();
            showSuccess('Storage cleared, reloading... 🔄 (Dev Mode)', 2000);
            setTimeout(() => {
                window.location.reload();
            }, 2000);
        } catch (error) {
            showError('Failed to clear and reload: ' + error.message, 3000);
        }
    }

    function testAccountData() {
        currentAccount.set({
            email: 'test@example.com',
            name: 'Test User',
            magicLinkSent: true,
            sentAt: new Date().toISOString()
        });
        showInfo('Account data set!', 2000);
    }

    // Test Random Usage Increment (saves to API)
    async function testRandomUsage() {
        try {
            await incrementDailyUsage(false); // false = random emoji
            const current = $dailyLimit;
            showSuccess(`Random usage incremented! (${current.used}/${current.limit})`, 2000);
            console.log('✅ Random usage incremented:', current);
        } catch (error) {
            showError('Failed to increment random usage: ' + error.message, 3000);
            console.error('❌ Random usage increment failed:', error);
        }
    }

    // Test Story Usage Increment (saves to API)
    async function testStoryUsage() {
        try {
            await incrementDailyUsage(true); // true = story mode
            const current = $dailyLimit;
            showSuccess(`Story usage incremented! (${current.storyUsed || 0} stories)`, 2000);
            console.log('✅ Story usage incremented:', current);
        } catch (error) {
            showError('Failed to increment story usage: ' + error.message, 3000);
            console.error('❌ Story usage increment failed:', error);
        }
    }

    // Test Multiple Random Usages
    async function testMultipleRandomUsages() {
        try {
            const count = 3;
            for (let i = 0; i < count; i++) {
                await incrementDailyUsage(false);
                await new Promise(resolve => setTimeout(resolve, 500)); // Small delay
            }
            const current = $dailyLimit;
            showSuccess(`Incremented ${count} random usages! (${current.used}/${current.limit})`, 3000);
            console.log('✅ Multiple random usages incremented:', current);
        } catch (error) {
            showError('Failed to increment multiple random usages: ' + error.message, 3000);
            console.error('❌ Multiple random usages increment failed:', error);
        }
    }

    // Test Multiple Story Usages
    async function testMultipleStoryUsages() {
        try {
            const count = 3;
            for (let i = 0; i < count; i++) {
                await incrementDailyUsage(true);
                await new Promise(resolve => setTimeout(resolve, 500)); // Small delay
            }
            const current = $dailyLimit;
            showSuccess(`Incremented ${count} story usages! (${current.storyUsed || 0} stories)`, 3000);
            console.log('✅ Multiple story usages incremented:', current);
        } catch (error) {
            showError('Failed to increment multiple story usages: ' + error.message, 3000);
            console.error('❌ Multiple story usages increment failed:', error);
        }
    }
</script>

{#if isVisible}
    <div 
        class="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
        on:click={handleBackdropClick}
        on:keydown={(e) => e.key === 'Escape' && handleBackdropClick(e)}
        role="dialog"
        aria-modal="true"
        tabindex="-1"
        transition:fade={{ duration: 200 }}
    >
        <div 
            class="bg-white dark:bg-aubergine-800 rounded-xl shadow-2xl max-w-2xl w-full modal-debug-panel overflow-hidden flex flex-col"
            transition:slide={{ duration: 300, axis: 'y' }}
        >
            <!-- Header -->
            <div class="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-aubergine-900">
                <div class="flex items-center space-x-3">
                    <span class="text-2xl">🐛</span>
                    <div>
                        <h2 class="text-lg font-semibold text-gray-900 dark:text-white">
                            Debug Panel
                        </h2>
                        <p class="text-sm text-gray-500 dark:text-gray-400">
                            Test all features and states
                        </p>
                    </div>
                </div>
                <button
                    on:click={closeModal}
                    class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                    <span class="text-xl">×</span>
                </button>
            </div>

            <!-- Tab Navigation -->
            <div class="flex border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-aubergine-900">
                <button
                    class="flex-1 px-4 py-2 text-sm font-medium transition-colors {activeTab === 'account' ? 'text-blue-600 border-b-2 border-blue-600 bg-white dark:bg-aubergine-800' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}"
                    on:click={() => activeTab = 'account'}
                >
                    👤 Account
                </button>
                <button
                    class="flex-1 px-4 py-2 text-sm font-medium transition-colors {activeTab === 'system' ? 'text-blue-600 border-b-2 border-blue-600 bg-white dark:bg-aubergine-800' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}"
                    on:click={() => activeTab = 'system'}
                >
                    ⚙️ System
                </button>
                <button
                    class="flex-1 px-4 py-2 text-sm font-medium transition-colors {activeTab === 'modals' ? 'text-blue-600 border-b-2 border-blue-600 bg-white dark:bg-aubergine-800' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}"
                    on:click={() => activeTab = 'modals'}
                >
                    📢 Modals
                </button>
                <button
                    class="flex-1 px-4 py-2 text-sm font-medium transition-colors {activeTab === 'actions' ? 'text-blue-600 border-b-2 border-blue-600 bg-white dark:bg-aubergine-800' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}"
                    on:click={() => activeTab = 'actions'}
                >
                    🛠️ Actions
                </button>
            </div>

            <!-- Content -->
            <div class="flex-1 overflow-y-auto custom-scrollbar p-4">
                {#if activeTab === 'account'}
                    <!-- Account Tab -->
                    <div class="space-y-4">
                        <!-- Status Cards -->
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <!-- Account Status -->
                            <div class="bg-gray-50 dark:bg-aubergine-700 rounded-lg p-4">
                                <h3 class="text-sm font-semibold text-gray-900 dark:text-white mb-3">Account Status</h3>
                                <div class="space-y-2 text-xs">
                                    <div class="flex justify-between">
                                        <span class="text-gray-600 dark:text-gray-400">Logged In:</span>
                                        <span class="font-mono {$isLoggedIn ? 'text-green-600' : 'text-red-600'}">
                                            {$isLoggedIn ? '✓' : '✗'}
                                        </span>
                                    </div>
                                    <div class="flex justify-between">
                                        <span class="text-gray-600 dark:text-gray-400">Tier:</span>
                                        <span class="font-mono text-blue-600">{$accountTier}</span>
                                    </div>
                                    {#if $currentAccount}
                                    <div class="flex justify-between">
                                        <span class="text-gray-600 dark:text-gray-400">Email:</span>
                                        <span class="font-mono text-gray-800 dark:text-gray-200 truncate">{$currentAccount.email}</span>
                                    </div>
                                    {/if}
                                </div>
                            </div>

                            <!-- Daily Limit -->
                            <div class="bg-gray-50 dark:bg-aubergine-700 rounded-lg p-4">
                                <h3 class="text-sm font-semibold text-gray-900 dark:text-white mb-3">Daily Limit</h3>
                                <div class="space-y-2 text-xs">
                                    <div class="flex justify-between">
                                        <span class="text-gray-600 dark:text-gray-400">Random Used:</span>
                                        <span class="font-mono text-red-600">{$dailyLimit?.used || 0}</span>
                                    </div>
                                    <div class="flex justify-between">
                                        <span class="text-gray-600 dark:text-gray-400">Story Used:</span>
                                        <span class="font-mono text-blue-600">{$dailyLimit?.storyUsed || 0}</span>
                                    </div>
                                    <div class="flex justify-between">
                                        <span class="text-gray-600 dark:text-gray-400">Limit:</span>
                                        <span class="font-mono text-blue-600">{$dailyLimit?.limit || 5}</span>
                                    </div>
                                    <div class="flex justify-between">
                                        <span class="text-gray-600 dark:text-gray-400">Remaining:</span>
                                        <span class="font-mono text-green-600">{Math.max(0, ($dailyLimit?.limit || 5) - ($dailyLimit?.used || 0))}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Account Test Buttons -->
                        <div class="grid grid-cols-2 gap-2">
                            <button on:click={testLogin} class="px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-xs font-medium transition-colors">
                                🔐 Test Login
                            </button>
                            <button on:click={testProAccount} class="px-3 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg text-xs font-medium transition-colors">
                                💎 {$translations?.accountManager?.tiers?.proAccount || 'Pro Account'}
                            </button>
                            <button on:click={testFreeAccount} class="px-3 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg text-xs font-medium transition-colors">
                                ✨ {$translations?.accountManager?.tiers?.freeAccount || 'Free Account'}
                            </button>
                            <button on:click={testGuestAccount} class="px-3 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg text-xs font-medium transition-colors">
                                👤 Guest Account
                            </button>
                            <button on:click={testDailyLimit} class="px-3 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-xs font-medium transition-colors">
                                📊 Set Limit (3/5)
                            </button>
                            <button on:click={testDailyLimitExceeded} class="px-3 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-xs font-medium transition-colors">
                                ⚠️ Exceed Limit
                            </button>
                        </div>

                        <!-- Usage Test Buttons (saves to API) -->
                        <div class="bg-indigo-50 dark:bg-indigo-900/20 rounded-lg p-4 border border-indigo-200 dark:border-indigo-800">
                            <h3 class="text-sm font-semibold text-gray-900 dark:text-white mb-3">Usage Testing (saves to API)</h3>
                            <div class="grid grid-cols-2 gap-2">
                                <button on:click={testRandomUsage} class="px-3 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-xs font-medium transition-colors">
                                    ➕ Random +1
                                </button>
                                <button on:click={testStoryUsage} class="px-3 py-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg text-xs font-medium transition-colors">
                                    📝 Story +1
                                </button>
                                <button on:click={testMultipleRandomUsages} class="px-3 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg text-xs font-medium transition-colors">
                                    ➕➕➕ Random +3
                                </button>
                                <button on:click={testMultipleStoryUsages} class="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-medium transition-colors">
                                    📝📝📝 Story +3
                                </button>
                            </div>
                            <p class="text-xs text-gray-500 dark:text-gray-400 mt-2">
                                ⚠️ These functions save to API and update usage history!
                            </p>
                        </div>
                    </div>

                {:else if activeTab === 'system'}
                    <!-- System Tab -->
                    <div class="space-y-4">
                        <!-- System Status -->
                        <div class="bg-gray-50 dark:bg-aubergine-700 rounded-lg p-4">
                            <h3 class="text-sm font-semibold text-gray-900 dark:text-white mb-3">System Status</h3>
                            <div class="grid grid-cols-2 gap-4 text-xs">
                                <div class="space-y-2">
                                    <div class="flex justify-between">
                                        <span class="text-gray-600 dark:text-gray-400">Language:</span>
                                        <span class="font-mono text-blue-600">{$currentLanguage}</span>
                                    </div>
                                    <div class="flex justify-between">
                                        <span class="text-gray-600 dark:text-gray-400">Dark Mode:</span>
                                        <span class="font-mono {$darkMode ? 'text-purple-600' : 'text-yellow-600'}">
                                            {$darkMode ? '✓' : '✗'}
                                        </span>
                                    </div>
                                </div>
                                <div class="space-y-2">
                                    <div class="flex justify-between">
                                        <span class="text-gray-600 dark:text-gray-400">Stories:</span>
                                        <span class="font-mono text-green-600">{$successfulStoryRequests || 0}</span>
                                    </div>
                                    <div class="flex justify-between">
                                        <span class="text-gray-600 dark:text-gray-400">Disabled:</span>
                                        <span class="font-mono {$isDisabled ? 'text-red-600' : 'text-green-600'}">
                                            {$isDisabled ? '✓' : '✗'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- System Test Buttons -->
                        <div class="grid grid-cols-2 gap-2">
                            <button on:click={testDarkMode} class="px-3 py-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg text-xs font-medium transition-colors">
                                🌙 Toggle Dark Mode
                            </button>
                            <button on:click={testLanguageChange} class="px-3 py-2 bg-teal-500 hover:bg-teal-600 text-white rounded-lg text-xs font-medium transition-colors">
                                🌍 Random Language
                            </button>
                            <button on:click={testStoryGeneration} class="px-3 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg text-xs font-medium transition-colors">
                                📝 Generate Story
                            </button>
                            <button on:click={testModalSystem} class="px-3 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg text-xs font-medium transition-colors">
                                📢 Test Modals
                            </button>
                        </div>
                    </div>

                {:else if activeTab === 'modals'}
                    <!-- Modals Tab -->
                    <div class="space-y-4">
                        <!-- OTP Flow -->
                        <div class="bg-gray-50 dark:bg-aubergine-700 rounded-lg p-4">
                            <h3 class="text-sm font-semibold text-gray-900 dark:text-white mb-3">OTP Flow</h3>
                            <div class="grid grid-cols-2 gap-2">
                                <button on:click={testMagicLinkSending} class="px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-xs font-medium transition-colors">
                                    📤 Sending
                                </button>
                                <button on:click={testMagicLinkSent} class="px-3 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg text-xs font-medium transition-colors">
                                    ✅ Sent
                                </button>
                                <button on:click={testMagicLinkVerifying} class="px-3 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg text-xs font-medium transition-colors">
                                    🔍 Verifying
                                </button>
                                <button on:click={testMagicLinkVerified} class="px-3 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg text-xs font-medium transition-colors">
                                    🎉 Verified
                                </button>
                                <button on:click={testMagicLinkVerificationFailed} class="px-3 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-xs font-medium transition-colors">
                                    ❌ Failed
                                </button>
                                <button on:click={testModalSequence} class="px-3 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg text-xs font-medium transition-colors">
                                    🔄 Complete Flow
                                </button>
                            </div>
                        </div>

                        <!-- Account Actions -->
                        <div class="bg-gray-50 dark:bg-aubergine-700 rounded-lg p-4">
                            <h3 class="text-sm font-semibold text-gray-900 dark:text-white mb-3">Account Actions</h3>
                            <div class="grid grid-cols-2 gap-2">
                                <button on:click={testAccountLoginSuccess} class="px-3 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg text-xs font-medium transition-colors">
                                    👋 Login Success
                                </button>
                                <button on:click={testAccountLogoutSuccess} class="px-3 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg text-xs font-medium transition-colors">
                                    👋 Logout Success
                                </button>
                            </div>
                        </div>

                        <!-- Extension Promo -->
                        <div class="bg-gray-50 dark:bg-aubergine-700 rounded-lg p-4">
                            <h3 class="text-sm font-semibold text-gray-900 dark:text-white mb-3">Extension Promo</h3>
                            <div class="grid grid-cols-1 gap-2">
                                <button on:click={testExtensionPromoModal} class="px-3 py-2 bg-yellow-500 hover:bg-yellow-600 text-black rounded-lg text-xs font-medium transition-colors">
                                    🔑 Browser Extension Promo testen
                                </button>
                            </div>
                            <p class="text-xs text-gray-500 dark:text-gray-400 mt-2">
                                Tests the promo modal with a 10s countdown. Hover or focus should pause it.
                            </p>
                        </div>
                    </div>

                {:else if activeTab === 'actions'}
                    <!-- Actions Tab -->
                    <div class="space-y-4">
                        <!-- Data Management (DEV MODE ONLY!) -->
                        {#if isDevelopment()}
                        <div class="bg-gray-50 dark:bg-aubergine-700 rounded-lg p-4">
                            <h3 class="text-sm font-semibold text-gray-900 dark:text-white mb-3">Data Management (Dev Only)</h3>
                            <div class="grid grid-cols-1 gap-2">
                                <button on:click={clearAllData} class="px-3 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-xs font-medium transition-colors">
                                    🗑️ Clear All Data
                                </button>
                                <button on:click={eraseLocalStorage} class="px-3 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-xs font-medium transition-colors">
                                    🧹 Erase Storage
                                </button>
                                <button on:click={eraseAndReload} class="px-3 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg text-xs font-medium transition-colors">
                                    🔄 Erase & Reload
                                </button>
                            </div>
                        </div>
                        {:else}
                        <div class="bg-gray-50 dark:bg-aubergine-700 rounded-lg p-4">
                            <h3 class="text-sm font-semibold text-gray-900 dark:text-white mb-3">Data Management</h3>
                            <p class="text-xs text-gray-500 dark:text-gray-400">
                                ⚠️ Data management functions are only available in development mode for security reasons.
                            </p>
                        </div>
                        {/if}

                        <!-- Account Data -->
                        {#if $currentAccount}
                        <div class="bg-gray-50 dark:bg-aubergine-700 rounded-lg p-4">
                            <h3 class="text-sm font-semibold text-gray-900 dark:text-white mb-3">Account Data</h3>
                            <div class="space-y-2 text-xs">
                                <div class="flex justify-between">
                                    <span class="text-gray-600 dark:text-gray-400">OTP Sent:</span>
                                    <span class="font-mono {$currentAccount.magicLinkSent ? 'text-green-600' : 'text-red-600'}">
                                        {$currentAccount.magicLinkSent ? '✓' : '✗'}
                                    </span>
                                </div>
                                {#if $currentAccount.sentAt}
                                <div class="flex justify-between">
                                    <span class="text-gray-600 dark:text-gray-400">Sent At:</span>
                                    <span class="font-mono text-gray-800 dark:text-gray-200 text-xs">{$currentAccount.sentAt}</span>
                                </div>
                                {/if}
                            </div>
                            <button on:click={testAccountData} class="w-full mt-3 px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-xs font-medium transition-colors">
                                📧 Set Account Data
                            </button>
                        </div>
                        {/if}

                        <!-- Error Status -->
                        {#if $loginError}
                        <div class="bg-gray-50 dark:bg-aubergine-700 rounded-lg p-4">
                            <h3 class="text-sm font-semibold text-gray-900 dark:text-white mb-3">Error Status</h3>
                            <div class="space-y-2 text-xs">
                                <div class="flex justify-between">
                                    <span class="text-gray-600 dark:text-gray-400">Has Error:</span>
                                    <span class="font-mono text-red-600">✓</span>
                                </div>
                            </div>
                            <button on:click={() => showError($loginError, 5000)} class="w-full mt-3 px-3 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-xs font-medium transition-colors">
                                🚨 Show Error Modal
                            </button>
                        </div>
                        {/if}
                    </div>
                {/if}
            </div>

            <!-- Footer -->
            <div class="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-aubergine-900">
                <div class="flex justify-between items-center">
                    <span class="text-xs text-gray-500 dark:text-gray-400">
                        Press ESC to close
                    </span>
                    <button
                        on:click={closeModal}
                        class="px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg text-sm font-medium transition-colors"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    </div>
{/if} 
<style>
    /* Paket L: Ersetzung für den Willkür-Wert 85vh der max-height-Familie
       (in TW 2.2.19 ohne JIT tot). */
    .modal-debug-panel {
        max-height: 85vh;
    }
</style>
