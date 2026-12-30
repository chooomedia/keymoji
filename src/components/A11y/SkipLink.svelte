<script>
  import { onDestroy } from 'svelte';
  import { safeSetTimeout, clearAllTimeouts } from '../../utils/sharedHelpers';
  
  export let targetId = 'main-content';
  export let label = 'Skip to main content';
  
  // Timeout-Tracking für Memory Leak Prevention
  let activeTimeouts = new Set();
  
  // Wrapper für safeSetTimeout mit lokalem Tracking (für onDestroy cleanup)
  function localSafeSetTimeout(callback, delay) {
    const timeoutId = safeSetTimeout(() => {
      activeTimeouts.delete(timeoutId);
      callback();
    }, delay);
    activeTimeouts.add(timeoutId);
    return timeoutId;
  }
  
  onDestroy(() => {
    // Bereinige alle aktiven Timeouts
    activeTimeouts.forEach(timeoutId => {
      clearTimeout(timeoutId);
    });
    activeTimeouts.clear();
  });

  // The target keeps any tabindex it already has (PageLayout's <main> has
  // tabindex="-1"); one added here is removed again after focus.
  function handleSkip() {
    const targetElement = document.getElementById(targetId);
    if (!targetElement) return;

    const addedTabindex = !targetElement.hasAttribute('tabindex');
    if (addedTabindex) {
      targetElement.setAttribute('tabindex', '-1');
    }

    targetElement.focus();

    if (addedTabindex) {
      localSafeSetTimeout(() => {
        targetElement.removeAttribute('tabindex');
      }, 100);
    }
  }
</script>

<a
  href={`#${targetId}`}
  class="skip-link"
  on:click|preventDefault={handleSkip}
>
  {label}
</a>