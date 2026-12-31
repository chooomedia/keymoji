<!-- src/components/UI/Modal.svelte -->
<script>
    import { fade, fly } from 'svelte/transition';
    import { onMount, onDestroy, tick } from 'svelte';
    import { markLogin, measureLogin } from '../../utils/perf';
    import Button from './Button.svelte';
    import ExternalLinkIcon from './ExternalLinkIcon.svelte';
    import TurnstileGateContent from './TurnstileGateContent.svelte';
    
    // Import from the modal store
    import { 
        modalMessage, 
        isModalVisible, 
        modalType, 
        modalData, 
        closeModal,
        pauseModalAutoClose,
        resumeModalAutoClose
    } from '../../stores/modalStore';
  
    // Import for isDebugMode
    import { isDebugMode } from '../../utils/environment';
    
    // Import translations
    import { translations } from '../../stores/contentStore.js';
  
    // State management
    $: message = $modalMessage;
    $: messageType = $modalType || getMessageType(message);
    $: showMessage = $isModalVisible && $modalMessage && $modalMessage.trim() !== '';
    $: hasDefaultMessage =
        showMessage &&
        messageType !== 'pro-feature' &&
        !$modalData?.content;

    // Dev-only timing: verify response until the login modal is in the DOM.
    $: if (
        showMessage &&
        isComponentMounted &&
        $modalData?.loginSuccess &&
        !loginModalMarked
    ) {
        loginModalMarked = true;
        tick().then(() => {
            markLogin('keymoji:login:modal-visible');
            measureLogin(
                'keymoji:login:verify-to-modal',
                'keymoji:login:verify-response',
                'keymoji:login:modal-visible'
            );
        });
    } else if (!showMessage && loginModalMarked) {
        loginModalMarked = false;
    }
    
    // Debug: Log messageType changes
    $: if (debugMode && messageType) {
        console.log('🔔 Modal messageType:', messageType, 'isProFeature:', messageType === 'pro-feature');
    }
    
    let imageLoaded = false;
    let modalRef;
    let previouslyFocused = null;
    let modalOpenActive = false;
    let keydownAttached = false;
    let loginModalMarked = false;
    let debugMode = isDebugMode();
    let isComponentMounted = false;
    let progressBar = 100; // Start at 100%
    let progressInterval;
    let isProgressPaused = false;
    let activeProgressKey = '';
    let selectedBrowserId = '';

    // Constants for animation and accessibility
    const ANIMATION_DURATION = 300;
    const MODAL_TIMEOUT = 5000; // 5 seconds
    const PROGRESS_UPDATE_INTERVAL = 50; // Update every 50ms
  
    // Icons for different message types
    const ICONS = {
        success: '✅',
        warning: '⚠️',
        error: '❌',
        info: 'ℹ️',
        contact: '💌',
        sending: '📨',
        'pro-feature': '💎'
    };

    // Loading spinner component
    function Spinner() {
        return `
            <svg class="animate-spin h-5 w-5 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
        `;
    }
  
    // Message type detector als Fallback
    function getMessageType(msg) {
        if (!msg) return 'info';
        
        const lowerMsg = msg.toLowerCase();
        
        if (lowerMsg.includes('success') || lowerMsg.includes('sent') || lowerMsg.includes('received')) return 'success';
        if (lowerMsg.includes('sending') || lowerMsg.includes('processing')) return 'sending';
        if (lowerMsg.includes('error') || lowerMsg.includes('failed') || lowerMsg.includes('could not')) return 'error';
        if (lowerMsg.includes('warning') || lowerMsg.includes('invalid') || lowerMsg.includes('check')) return 'warning';
        if (lowerMsg.includes('fix') || lowerMsg.includes('validation')) return 'warning';
        if (lowerMsg.includes('contact') || lowerMsg.includes('message')) return 'contact';
        if (lowerMsg.includes('pro') || lowerMsg.includes('upgrade') || lowerMsg.includes('premium')) return 'pro-feature';
        
        return 'info';
    }
  
    // Set color based on message type
    function getIconColor(type) {
        switch (type) {
            case 'success': return '#4CAF50'; // Green
            case 'error': return '#F44336';   // Red
            case 'warning': return '#FF9800'; // Orange
            case 'contact': return '#f4ab25'; // Keymoji yellow
            case 'sending': return '#2196F3'; // Blue
            case 'pro-feature': return '#9333EA'; // Purple
            default: return '#2196F3';        // Blue for info
        }
    }
  
    // Choose appropriate icon
    function getIcon(type) {
        return ICONS[type] || ICONS.info;
    }
  
    // Handle manually closing the modal
    function handleCloseModal() {
        // Stop progress bar
        stopProgressBar();
        
        if (debugMode) {
            console.log('🔔 Modal manually closed:', { message, type: messageType });
        }
        closeModal();
    }
  
    // Keyboard and focus handling. The listener is attached to the document
    // while the modal is open so focus cannot leave the dialog.
    const FOCUSABLE_SELECTOR =
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

    function getFocusableElements(container) {
        if (!container) return [];
        return Array.from(
            container.querySelectorAll(FOCUSABLE_SELECTOR)
        ).filter(element => element.offsetParent !== null);
    }

    function handleDocumentKeydown(event) {
        if (!showMessage) return;

        if (event.key === 'Escape') {
            event.preventDefault();
            handleCloseModal();
            return;
        }

        if (event.key !== 'Tab') return;

        const container = modalRef;
        if (!container) return;

        const focusable = getFocusableElements(container);
        if (!focusable.length) {
            event.preventDefault();
            container.focus({ preventScroll: true });
            return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;

        if (event.shiftKey) {
            if (active === first || active === container) {
                event.preventDefault();
                last.focus();
            }
        } else if (active === last || active === container) {
            event.preventDefault();
            first.focus();
        }
    }

    function handleOverlayKeydown(event) {
        // Escape and Tab are handled once by the document-level listener.
        if (event.key === 'Escape' || event.key === 'Tab') {
            event.stopPropagation();
        }
    }

    function restoreFocus() {
        const target = previouslyFocused;
        previouslyFocused = null;
        document.body.classList.remove('modal-open');

        requestAnimationFrame(() => {
            if (
                target &&
                target !== document.body &&
                document.contains(target) &&
                typeof target.focus === 'function'
            ) {
                target.focus({ preventScroll: true });
                return;
            }

            const fallback = document.querySelector('[data-account-root]');
            if (fallback && typeof fallback.focus === 'function') {
                fallback.focus({ preventScroll: true });
            }
        });
    }

    $: if (isComponentMounted) {
        if (showMessage && !keydownAttached) {
            keydownAttached = true;
            document.addEventListener(
                'keydown',
                handleDocumentKeydown,
                true
            );
        } else if (!showMessage && keydownAttached) {
            keydownAttached = false;
            document.removeEventListener(
                'keydown',
                handleDocumentKeydown,
                true
            );
        }
    }

    $: if (showMessage && isComponentMounted && !modalOpenActive) {
        modalOpenActive = true;
        previouslyFocused = document.activeElement;
        document.body.classList.add('modal-open');

        tick().then(() => {
            if (showMessage && modalRef) {
                modalRef.focus({ preventScroll: true });
            }
        });
    } else if (!showMessage && modalOpenActive) {
        modalOpenActive = false;
        restoreFocus();
    }

    function handleImageLoad() {
        imageLoaded = true;
    }
  
    function handleBackdropClick(event) {
        if (event.target === event.currentTarget) {
            handleCloseModal();
        }
    }
    
    // Component lifecycle
    onMount(() => {
        // Markiere Komponente als gemountet
        isComponentMounted = true;

        if (debugMode) {
            console.log('🔔 Modal component mounted');
        }
    });
    
    // Cleanup on component destroy
    onDestroy(() => {
        // Markiere Komponente als unmounted
        isComponentMounted = false;

        // Clear progress interval
        if (progressInterval) {
            clearInterval(progressInterval);
        }

        if (keydownAttached) {
            keydownAttached = false;
            document.removeEventListener(
                'keydown',
                handleDocumentKeydown,
                true
            );
        }

        // Entferne Modal-Open Klasse
        document.body.classList.remove('modal-open');

        // Make sure we don't leave any modal state active when unmounting
        if (debugMode) {
            console.log('🔔 Modal component destroyed');
        }
    });

    // Start progress bar when modal becomes visible
    $: if (showMessage && isComponentMounted) {
        const nextProgressKey = `${message}-${messageType}-${$modalData?.duration}`;
        if (nextProgressKey !== activeProgressKey) {
            activeProgressKey = nextProgressKey;
            selectedBrowserId =
                $modalData?.selectedBrowserId ||
                $modalData?.browserTargets?.[0]?.id ||
                '';
            startProgressBar();
        }
    } else if (!showMessage) {
        activeProgressKey = '';
        stopProgressBar();
    }

    // Progress bar management
    function startProgressBar() {
        // Get duration from modalData or use default
        const duration = $modalData?.duration;
        
        // Only start progress bar if duration is explicitly set and > 0
        if (duration === null || duration === undefined || duration <= 0) {
            progressBar = 0;
            isProgressPaused = false;
            return;
        }
        
        // Reset progress bar
        progressBar = 100;
        isProgressPaused = false;
        
        // Clear existing interval
        if (progressInterval) {
            clearInterval(progressInterval);
        }
        
        // Calculate update interval based on duration
        const updateInterval = Math.max(50, duration / 100); // At least 50ms, max 100 updates
        
        startProgressInterval(duration, updateInterval);
    }

    function startProgressInterval(duration, updateInterval) {
        if (progressInterval) {
            clearInterval(progressInterval);
        }

        progressInterval = setInterval(() => {
            if (isProgressPaused) {
                return;
            }

            const decrement = (100 * updateInterval) / duration;
            progressBar -= decrement;
            
            if (progressBar <= 0) {
                progressBar = 0;
                clearInterval(progressInterval);
                // Auto-close modal when progress reaches 0
                setTimeout(() => {
                    if (showMessage) {
                        handleCloseModal();
                    }
                }, 100);
            }
        }, updateInterval);
    }

    function stopProgressBar() {
        if (progressInterval) {
            clearInterval(progressInterval);
            progressInterval = null;
        }
    }

    function pauseProgressBar() {
        if (progressBar <= 0 || !$modalData?.duration) {
            return;
        }

        isProgressPaused = true;
        pauseModalAutoClose();
    }

    function resumeProgressBar() {
        if (progressBar <= 0 || !$modalData?.duration) {
            return;
        }

        isProgressPaused = false;
        resumeModalAutoClose();
    }

    function handleModalPointerEnter() {
        pauseProgressBar();
    }

    function handleModalPointerLeave() {
        resumeProgressBar();
    }

    function handleModalFocusIn() {
        pauseProgressBar();
    }

    function handleModalFocusOut(event) {
        if (event.currentTarget?.contains(event.relatedTarget)) {
            return;
        }

        resumeProgressBar();
    }

    $: selectedBrowserTarget =
        $modalData?.browserTargets?.find(
            browser => browser.id === selectedBrowserId
        ) || $modalData?.browserTargets?.[0];

    function selectBrowserTarget(browserId) {
        selectedBrowserId = browserId;
    }

    function handlePrimaryButtonClick() {
        if ($modalData?.browserTargets && selectedBrowserTarget) {
            $modalData?.primaryButton?.action?.(selectedBrowserTarget);
            return;
        }

        $modalData?.primaryButton?.action?.();
    }

    // Calculate remaining time in seconds
    $: remainingSeconds = (() => {
        const duration = $modalData?.duration;
        if (duration === null || duration === undefined || duration <= 0) return 0;
        return Math.round((progressBar / 100) * (duration / 1000));
    })();

    // Debug reactive statement
    $: if (debugMode && showMessage && isComponentMounted) {
        console.log('🔔 Modal state changed:', {
            message,
            type: messageType,
            isVisible: $isModalVisible,
            hasData: Object.keys($modalData).length > 0
        });
    }
</script>

{#if showMessage && isComponentMounted}
    <!-- Modal Overlay -->
    <div 
        class="modal-overlay modal-force-top"
        on:click={handleBackdropClick}
        on:keydown={handleOverlayKeydown}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        aria-describedby={hasDefaultMessage ? 'modal-message' : undefined}
        bind:this={modalRef}
        tabindex="-1"
        data-modal="true"
        transition:fade={{ duration: ANIMATION_DURATION }}
    >
        <!-- Modal Content Container -->
        <div class="modal-container">
            <div 
                class="modal-content"
                transition:fly={{ y: 20, duration: ANIMATION_DURATION }}
                role="document"
                on:mouseenter={handleModalPointerEnter}
                on:mouseleave={handleModalPointerLeave}
                on:focusin={handleModalFocusIn}
                on:focusout={handleModalFocusOut}
            >
                <!-- Modal Header -->
                <div class="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
                    <div class="flex items-center space-x-3">
                        {#if $modalData?.showSpinner}
                            <div class="text-2xl">
                                <!-- eslint-disable-next-line svelte/no-at-html-tags -- statisches Spinner-Markup -->
                                {@html Spinner()}
                            </div>
                        {:else if $modalData?.icon}
                            <span class="text-2xl modal-icon">
                                {$modalData.icon}
                            </span>
                        {:else}
                            <span class="text-2xl modal-icon" style="color: {getIconColor(messageType)}">
                                {getIcon(messageType)}
                            </span>
                        {/if}
                        <h2 
                            id="modal-title"
                            class="text-lg font-semibold text-gray-900 dark:text-white">
                            {$modalData?.title || messageType.charAt(0).toUpperCase() + messageType.slice(1)}
                        </h2>
                    </div>
                    
                    <!-- Close Button -->
                    <button
                        on:click={handleCloseModal}
                        class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors duration-200 rounded focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:ring-offset-2 dark:focus:ring-offset-aubergine-900"
                        aria-label="{$translations?.modals?.closeModal || 'Close modal'}"
                    >
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                        </svg>
                    </button>
                </div>

                <!-- Modal Body -->
                <div class="p-4" class:pb-0="{true}">
                    <!-- Turnstile-Verifikations-Gate (turnstileGateStore) -->
                    {#if messageType === 'turnstile'}
                        <TurnstileGateContent />
                    <!-- Pro Feature Content -->
                    {:else if messageType === 'pro-feature'}
                        <div class="mb-6">
                            <h4 class="text-lg font-medium text-gray-900 dark:text-white mb-2">
                                {$modalData?.featureName || ($translations?.accountManager?.proFeatureModal?.title || 'Pro Feature')}
                            </h4>
                            <p class="text-gray-600 dark:text-gray-300 mb-4">
                                {$modalData?.featureDescription || message}
                            </p>
                            
                            <!-- Pro Benefits -->
                            <div class="bg-powder-500 dark:bg-aubergine-900 rounded-lg border border-purple-700 p-4 mb-4">
                                <h5 class="font-semibold text-purple-700 dark:text-purple-100 mb-2">
                                    {$translations?.accountManager?.proFeatureModal?.proBenefits || 'Pro Benefits:'}
                                </h5>
                                <ul class="space-y-1 text-sm text-purple-800 dark:text-purple-200">
                                    <li class="flex items-center">
                                        <span class="mr-2">✓</span>
                                        {$translations?.accountManager?.proFeatureModal?.unlimitedGenerations || 'Unlimited emoji generations'}
                                    </li>
                                    <li class="flex items-center">
                                        <span class="mr-2">✓</span>
                                        {$translations?.accountManager?.proFeatureModal?.advancedSecurity || 'Advanced security features'}
                                    </li>
                                    <li class="flex items-center">
                                        <span class="mr-2">✓</span>
                                        {$translations?.accountManager?.proFeatureModal?.prioritySupport || 'Priority support'}
                                    </li>
                                    <li class="flex items-center">
                                        <span class="mr-2">✓</span>
                                        {$translations?.accountManager?.proFeatureModal?.earlyAccess || 'Early access to new features'}
                                    </li>
                                </ul>
                            </div>
                        </div>
                    {:else if $modalData?.content}
                        <!-- Custom Content -->
                        <div class="mb-6">
                            {#if $modalData.content.title}
                                <h4 class="text-lg font-medium text-gray-900 dark:text-white mb-2">
                                    {$modalData.content.title}
                                </h4>
                            {/if}
                            {#if $modalData.content.description}
                                <p class="text-gray-600 dark:text-gray-300 mb-4">
                                    {$modalData.content.description}
                                </p>
                            {/if}
                            {#if $modalData.content.html}
                                <div class="text-gray-700 dark:text-gray-300 leading-relaxed">
                                    <!-- eslint-disable-next-line svelte/no-at-html-tags -- Modal-HTML kommt nur aus Repo-Code und Repo-Übersetzungen -->
                                    {@html $modalData.content.html}
                                </div>
                            {/if}
                            {#if $modalData.browserTargets?.length}
                                <div class="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2" role="listbox" aria-label="Browser auswählen">
                                    {#each $modalData.browserTargets as browser, itemIndex (itemIndex)}
                                        <button
                                            type="button"
                                            class="group flex flex-col items-center justify-center gap-2 rounded-2xl border p-3 transition-all duration-200 hover:scale-102 focus:outline-none focus:ring-2 focus:ring-yellow-400 {selectedBrowserId === browser.id ? 'border-yellow-500 bg-yellow-500/15 text-gray-950 dark:text-white' : 'border-gray-200 bg-gray-50 text-gray-700 hover:border-yellow-300 dark:border-gray-700 dark:bg-aubergine-950 dark:text-gray-200'}"
                                            on:click={() => selectBrowserTarget(browser.id)}
                                            role="option"
                                            aria-selected={selectedBrowserId === browser.id}
                                        >
                                            <span class="flex h-10 w-10 items-center justify-center" aria-hidden="true">
                                                {#if browser.iconSrc}
                                                    <img
                                                        src={browser.iconSrc}
                                                        alt=""
                                                        class="h-9 w-9 object-contain"
                                                        loading="lazy"
                                                        referrerpolicy="no-referrer"
                                                    />
                                                {:else if browser.icon}
                                                    <!-- eslint-disable-next-line svelte/no-at-html-tags -- statisches Icon-Markup aus dem Repo -->
                                                    {@html browser.icon}
                                                {/if}
                                            </span>
                                            <span class="text-xs font-medium leading-tight">{browser.name}</span>
                                        </button>
                                    {/each}
                                </div>
                            {/if}
                        </div>
                    {:else}
                        <!-- Default Modal Message -->
                        <p
                            id="modal-message"
                            class="text-gray-700 dark:text-gray-300 leading-relaxed"
                        >
                            {$modalMessage}
                        </p>
                    {/if}
                </div>

                <!-- Modal Footer with Buttons - Outside of if/else for all modal types -->
                <!-- Turnstile-Gate: der Content bringt eigene Buttons mit,
                     der Footer bleibt davon verborgen. -->
                {#if messageType !== 'turnstile'}
                <div class="modal-footer mt-4 pt-3">
                    <!-- Buttons Section with same padding as content -->
                    {#if messageType === 'pro-feature'}
                        <!-- Pro Feature Buttons -->
                        <div class="flex gap-3 mb-4 px-4">
                            <Button
                                variant="secondary"
                                size="sm"
                                fullWidth={true}
                                on:click={handleCloseModal}
                            >
                                {$translations?.accountManager?.proFeatureModal?.maybeLater || 'Maybe Later'}
                            </Button>
                            <Button
                                variant="primary"
                                size="sm"
                                fullWidth={true}
                                on:click={() => {
                                    if ($modalData?.onUpgrade) {
                                        $modalData.onUpgrade();
                                    }
                                    handleCloseModal();
                                }}
                            >
                                {$translations?.accountManager?.proFeatureModal?.upgradeToPro || 'Upgrade to Pro'}
                            </Button>
                        </div>
                    {:else if $modalData?.primaryButton || $modalData?.secondaryButton}
                        <!-- Custom Buttons -->
                        <div class="flex gap-3 mb-4 px-4">
                            {#if $modalData.secondaryButton}
                                <Button
                                    variant="secondary"
                                    size="sm"
                                    fullWidth={true}
                                    on:click={$modalData.secondaryButton.action}
                                >
                                    {$modalData.secondaryButton.text}
                                </Button>
                            {/if}
                            {#if $modalData.primaryButton}
                                <Button
                                    variant="primary"
                                    size={$modalData.primaryButton.size || 'sm'}
                                    fullWidth={true}
                                    on:click={handlePrimaryButtonClick}
                                >
                                <span class="inline-flex items-center justify-center gap-1.5">
                                    {#if $modalData.primaryButton.emoji}
                                        <span aria-hidden="true" class="text-lg leading-none">{$modalData.primaryButton.emoji}</span>
                                    {/if}
                                    <span>{selectedBrowserTarget?.label || $modalData.primaryButton.text}</span>
                                    {#if $modalData.browserTargets || $modalData.primaryButton?.href}
                                        <ExternalLinkIcon size="xs" />
                                    {/if}
                                </span>
                                </Button>
                            {/if}
                        </div>
                    {:else if $modalData?.buttons}
                        <!-- Dynamic Button Array -->
                        <div class="flex gap-3 mb-4 px-4">
                            {#each $modalData.buttons as button, index (index)}
                                <Button
                                    variant={button.variant || 'secondary'}
                                    size="sm"
                                    fullWidth={true}
                                    on:click={button.action}
                                >
                                    {button.text}
                                </Button>
                            {/each}
                        </div>
                    {/if}
                    
                    <!-- Auto-Close Progress Bar - Show for modals with duration -->
                    {#if showMessage && progressBar > 0 && remainingSeconds > 0}
                        <div class="w-full h-1">
                            <div
                                class="h-1 transition-all duration-500 ease-out z-10"
                                class:opacity-60={isProgressPaused}
                                style="width: {progressBar}%; background-color: {getIconColor(messageType)}"
                            ></div>
                        </div>
                    {/if}
                    {#if showMessage && ($modalData?.proofText || (progressBar > 0 && remainingSeconds > 0))}
                        <div class="px-4 pb-4 {progressBar > 0 && remainingSeconds > 0 ? 'pt-4' : 'pt-1'}">
                            {#if $modalData?.proofText}
                                <div class="text-xs text-gray-500 dark:text-gray-400 text-center">
                                    {$modalData.proofText}
                                </div>
                            {:else if isProgressPaused}
                                <div class="text-xs text-gray-500 dark:text-gray-400 text-center">
                                    {$translations?.modals?.modalPaused || 'Paused while you interact with this modal'}
                                </div>
                            {:else if remainingSeconds === 1}
                                <div class="text-xs text-gray-500 dark:text-gray-400 text-center">
                                    {($translations?.modals?.modalClosesInSingular || 'Modal closes in {seconds} second').replace('{seconds}', remainingSeconds)}
                                </div>
                            {:else}
                                <div class="text-xs text-gray-500 dark:text-gray-400 text-center">
                                    {($translations?.modals?.modalClosesIn || 'Modal closes in {seconds} seconds').replace('{seconds}', remainingSeconds)}
                                </div>
                            {/if}
                        </div>
                    {/if}
                </div>
                {/if}
            </div>
        </div>
    </div>
{/if}
