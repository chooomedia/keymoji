<!-- src/components/ServiceWorkerHandler.svelte -->
<!-- Update prompt for the service worker (src/utils/serviceWorker.ts).
     Reuses the existing global Modal.svelte (no standalone floating banner)
     with release highlights from src/data/versions.js and one full-width 56px action. -->
<script>
    import { content } from '../stores/contentStore.js';
    import { showModal, closeModal } from '../stores/modalStore';
    import { applyServiceWorkerUpdate, updateReady } from '../utils/serviceWorker';
    import { appVersion } from '../utils/version';
    import { versions } from '../data/versions.js';

    let shownForWorker = null;

    function escapeHtml(value) {
        return String(value || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function buildReleaseNotesHtml() {
        const entry = versions[appVersion];
        const sections = entry && entry.core ? Object.values(entry.core) : [];
        const items = sections
            .map((section) => {
                const firstImprovement =
                    Array.isArray(section.improvements) && section.improvements[0]
                        ? section.improvements[0]
                        : '';
                return {
                    title: section.title || '',
                    detail: firstImprovement
                };
            })
            .filter((item) => item.title || item.detail);

        if (!items.length) return '';

        const listItems = items
            .map(
                (item) =>
                    `<li class="flex items-start gap-2"><span class="text-yellow-500 font-bold" aria-hidden="true">•</span><span><strong class="text-gray-900 dark:text-orange-400">${escapeHtml(item.title)}</strong>${item.detail ? `: ${escapeHtml(item.detail)}` : ''}</span></li>`
            )
            .join('');

        return `<ul class="space-y-2 text-xs sm:text-sm text-gray-700 dark:text-gray-200">${listItems}</ul>`;
    }

    $: copy = $content?.serviceWorker || {};
    $: title = copy.updateAvailable || `New version v${appVersion} available`;
    $: reloadLabel = copy.reloadButton || `Update to v${appVersion}`;

    $: if ($updateReady && $updateReady !== shownForWorker) {
        const worker = $updateReady;
        shownForWorker = worker;

        showModal(
            title,
            'info',
            null,
            {
                icon: '🚀',
                title: `Keymoji v${appVersion}`,
                persistent: true,
                content: {
                    title,
                    description: `What's new in v${appVersion} since v0.8.5:`,
                    html: buildReleaseNotesHtml()
                },
                primaryButton: {
                    text: reloadLabel,
                    emoji: '🔄',
                    size: 'md',
                    action: () => {
                        closeModal();
                        applyServiceWorkerUpdate(worker);
                    }
                }
            }
        );
    }
</script>
