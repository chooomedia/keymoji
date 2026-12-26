import { getActiveTabHostname } from '../core/browserApi';
import {
    ClipboardClearSeconds,
    cancelClipboardAutoClear,
    copyTextWithAutoClear,
    sanitizeClipboardClearSeconds
} from '../core/clipboardGuard';
import {
    DomainRule,
    GenerationMode,
    PolicyPreset,
    clearAllDomainRules,
    deleteDomainRule,
    getDomainRule,
    getDomainRuleCount,
    saveDomainRule,
    sanitizePolicyPreset
} from '../core/domainRules';
import {
    KEYMOJI_LEVEL_MAX,
    KEYMOJI_LEVEL_MIN,
    SeparatorOption,
    clampKeymojiLevel,
    generateKeymoji,
    sanitizeSeparator
} from '../core/emojiGenerator';
import {
    ExtensionTranslations,
    getExtensionLanguage,
    getExtensionTranslations
} from '../core/i18n';
import {
    PASSPHRASE_WORDS_DEFAULT,
    PASSPHRASE_WORDS_MAX,
    PASSPHRASE_WORDS_MIN,
    clampPassphraseWords,
    generatePassphrase
} from '../core/passphraseGenerator';
import {
    ExtensionSettings,
    getExtensionSettings,
    saveExtensionSettings
} from '../core/settings';

const DONATION_URL = 'https://ko-fi.com/keymoji';
const WEBAPP_URL = 'https://keymoji.wtf/extension/';

let currentSettings: ExtensionSettings;
let activeHostname: string | null = null;
let currentDomainRule: DomainRule | null = null;
let currentMode: GenerationMode = 'emoji';
let currentLength = 9;
let currentSeparator: SeparatorOption = '';
let currentGeneratedValue = '';
let translations: ExtensionTranslations;

function getElement<T extends HTMLElement>(id: string): T {
    const element = document.getElementById(id);
    if (!element) {
        throw new Error(`Missing popup element: ${id}`);
    }

    return element as T;
}

function setStatus(message: string): void {
    getElement<HTMLDivElement>('status').textContent = message;
}

function applyTranslations(): void {
    const language = getExtensionLanguage();
    translations = getExtensionTranslations();
    document.documentElement.lang = language;
    document.title = 'Keymoji';

    document.querySelectorAll<HTMLElement>('[data-i18n]').forEach(element => {
        const key = element.dataset.i18n as keyof ExtensionTranslations;
        const value = translations[key];

        if (typeof value === 'string') {
            element.textContent = value;
        }
    });

    getElement<HTMLElement>('keymojiCard').setAttribute(
        'aria-label',
        translations.generatedLabel
    );
}

function renderModeAndControls(): void {
    const emojiTab = getElement<HTMLButtonElement>('modeEmojiButton');
    const passTab = getElement<HTMLButtonElement>('modePassphraseButton');
    emojiTab.setAttribute('aria-pressed', String(currentMode === 'emoji'));
    passTab.setAttribute('aria-pressed', String(currentMode === 'passphrase'));

    const levelRange = getElement<HTMLInputElement>('levelRange');
    if (currentMode === 'passphrase') {
        levelRange.min = String(PASSPHRASE_WORDS_MIN);
        levelRange.max = String(PASSPHRASE_WORDS_MAX);
        currentLength = clampPassphraseWords(currentLength);
    } else {
        levelRange.min = String(KEYMOJI_LEVEL_MIN);
        levelRange.max = String(KEYMOJI_LEVEL_MAX);
        currentLength = clampKeymojiLevel(currentLength);
    }

    levelRange.value = String(currentLength);
    getElement<HTMLSpanElement>('levelValue').textContent = String(currentLength);
    getElement<HTMLSelectElement>('separatorSelect').value = currentSeparator;
}

function renderGeneratedValue(value: string): void {
    currentGeneratedValue = value;
    const output = getElement<HTMLDivElement>('keymojiOutput');
    output.textContent = value || 'Keymoji';
    output.classList.toggle('is-passphrase', currentMode === 'passphrase');
}

function generateAndRender(): void {
    if (currentMode === 'passphrase') {
        const res = generatePassphrase({
            wordCount: currentLength,
            separator: currentSeparator || '-',
            capitalize: currentDomainRule?.capitalize ?? true,
            includeDigit: currentDomainRule?.includeDigit ?? true
        });
        renderGeneratedValue(res.value);
        setStatus(translations.statusPassphraseCreated(res.wordCount));
        return;
    }

    const result = generateKeymoji(currentLength, currentSeparator);
    renderGeneratedValue(result.value);
    setStatus(translations.statusCreated(result.level));
}

async function copyCurrentValue(): Promise<void> {
    if (!currentGeneratedValue) {
        generateAndRender();
    }

    const outcome = await copyTextWithAutoClear(
        currentGeneratedValue,
        currentSettings.clipboardClearSeconds,
        {
            onCleared: () => setStatus(translations.clipboardCleared),
            onClearSkippedUnfocused: () =>
                setStatus(translations.clipboardClearUnfocused)
        }
    );

    if (!outcome.copied) {
        setStatus(translations.statusCopyUnavailable);
        return;
    }

    setStatus(
        outcome.scheduledClearSeconds > 0
            ? `${translations.statusCopied} (${outcome.scheduledClearSeconds}s)`
            : translations.statusCopied
    );
}

async function renderDomainSection(): Promise<void> {
    const section = getElement<HTMLElement>('domainSection');
    if (!activeHostname) {
        section.hidden = true;
        return;
    }

    section.hidden = false;
    getElement<HTMLElement>('domainHost').textContent = activeHostname;
    getElement<HTMLSelectElement>('policyPresetSelect').value =
        currentDomainRule?.policyPreset ?? 'default';
    getElement<HTMLInputElement>('muteSiteToggle').checked = Boolean(
        currentDomainRule?.disableInFieldIcon
    );

    const count = await getDomainRuleCount();
    getElement<HTMLButtonElement>('clearAllDomainsButton').textContent =
        `${translations.clearAllRules} (${count})`;
}

async function handleModeSwitch(mode: GenerationMode): Promise<void> {
    currentMode = mode;
    currentLength =
        mode === 'passphrase'
            ? clampPassphraseWords(
                  currentDomainRule?.mode === 'passphrase'
                      ? currentDomainRule.length
                      : PASSPHRASE_WORDS_DEFAULT
              )
            : clampKeymojiLevel(
                  currentDomainRule?.mode === 'emoji'
                      ? currentDomainRule.length
                      : currentSettings.level
              );
    currentSeparator =
        mode === 'passphrase'
            ? currentDomainRule?.separator || '-'
            : currentDomainRule?.separator ?? currentSettings.defaultSeparator;

    currentSettings = await saveExtensionSettings({
        ...currentSettings,
        defaultMode: mode
    });

    renderModeAndControls();
    generateAndRender();
}

async function handleLevelChange(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    currentLength = Number(input.value);

    if (currentMode === 'emoji') {
        currentSettings = await saveExtensionSettings({
            ...currentSettings,
            level: currentLength
        });
    }

    renderModeAndControls();
    generateAndRender();
}

async function handleSeparatorChange(event: Event): Promise<void> {
    const select = event.target as HTMLSelectElement;
    currentSeparator = sanitizeSeparator(select.value, '');
    if (currentMode === 'emoji') {
        currentSettings = await saveExtensionSettings({
            ...currentSettings,
            defaultSeparator: currentSeparator
        });
    }
    generateAndRender();
}

async function handleCopyToggle(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    currentSettings = await saveExtensionSettings({
        ...currentSettings,
        copyToClipboard: input.checked
    });
    setStatus(
        currentSettings.copyToClipboard
            ? translations.statusCopyEnabled
            : translations.statusCopyDisabled
    );
}

async function handlePromptToggle(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    currentSettings = await saveExtensionSettings({
        ...currentSettings,
        showPromptOnPasswordFocus: input.checked
    });
    setStatus(
        currentSettings.showPromptOnPasswordFocus
            ? translations.statusPromptEnabled
            : translations.statusPromptDisabled
    );
}

async function handleClipboardClearChange(event: Event): Promise<void> {
    const select = event.target as HTMLSelectElement;
    const clearSeconds: ClipboardClearSeconds = sanitizeClipboardClearSeconds(
        Number(select.value)
    );
    currentSettings = await saveExtensionSettings({
        ...currentSettings,
        clipboardClearSeconds: clearSeconds
    });
    if (clearSeconds === 0) {
        cancelClipboardAutoClear();
    }
    setStatus(
        clearSeconds > 0
            ? `${translations.clipboardClearLabel}: ${clearSeconds}s`
            : `${translations.clipboardClearLabel}: ${translations.clipboardClearOff}`
    );
}

async function handleSaveDomainPreset(): Promise<void> {
    if (!activeHostname) return;
    const preset: PolicyPreset = sanitizePolicyPreset(
        getElement<HTMLSelectElement>('policyPresetSelect').value,
        'default'
    );
    const muteSite = getElement<HTMLInputElement>('muteSiteToggle').checked;
    const mode: GenerationMode =
        preset === 'ascii-passphrase' ? 'passphrase' : currentMode;

    currentDomainRule = await saveDomainRule(activeHostname, {
        mode,
        length: currentLength,
        separator: currentSeparator,
        policyPreset: preset,
        disableInFieldIcon: muteSite
    });
    await renderDomainSection();
    setStatus(translations.statusRuleSaved);
}

async function handleResetDomainPreset(): Promise<void> {
    if (!activeHostname) return;
    await deleteDomainRule(activeHostname);
    currentDomainRule = null;
    await renderDomainSection();
    setStatus(translations.statusRuleReset);
}

async function handleClearAllDomainPresets(): Promise<void> {
    await clearAllDomainRules();
    currentDomainRule = null;
    await renderDomainSection();
    setStatus(translations.statusRuleReset);
}

function openUrl(url: string): void {
    window.open(url, '_blank', 'noopener,noreferrer');
}

async function initializePopup(): Promise<void> {
    applyTranslations();
    currentSettings = await getExtensionSettings();
    activeHostname = await getActiveTabHostname();
    currentDomainRule = activeHostname
        ? await getDomainRule(activeHostname)
        : null;

    currentMode = currentDomainRule?.mode ?? currentSettings.defaultMode;
    currentLength =
        currentDomainRule?.length ??
        (currentMode === 'passphrase'
            ? PASSPHRASE_WORDS_DEFAULT
            : currentSettings.level);
    currentSeparator =
        currentDomainRule?.separator ??
        (currentMode === 'passphrase' ? '-' : currentSettings.defaultSeparator);

    getElement<HTMLButtonElement>('modeEmojiButton').addEventListener(
        'click',
        () => {
            void handleModeSwitch('emoji').catch(() =>
                setStatus(translations.statusSettingError)
            );
        }
    );
    getElement<HTMLButtonElement>('modePassphraseButton').addEventListener(
        'click',
        () => {
            void handleModeSwitch('passphrase').catch(() =>
                setStatus(translations.statusSettingError)
            );
        }
    );

    getElement<HTMLInputElement>('levelRange').addEventListener('input', event => {
        void handleLevelChange(event).catch(() =>
            setStatus(translations.statusSettingError)
        );
    });
    getElement<HTMLSelectElement>('separatorSelect').addEventListener(
        'change',
        event => {
            void handleSeparatorChange(event).catch(() =>
                setStatus(translations.statusSettingError)
            );
        }
    );

    const copyToggle = getElement<HTMLInputElement>('copyToggle');
    copyToggle.checked = currentSettings.copyToClipboard;
    copyToggle.addEventListener('change', event => {
        void handleCopyToggle(event).catch(() =>
            setStatus(translations.statusSettingError)
        );
    });

    const promptToggle = getElement<HTMLInputElement>('promptToggle');
    promptToggle.checked = currentSettings.showPromptOnPasswordFocus;
    promptToggle.addEventListener('change', event => {
        void handlePromptToggle(event).catch(() =>
            setStatus(translations.statusSettingError)
        );
    });

    const clearSelect = getElement<HTMLSelectElement>('clipboardClearSelect');
    clearSelect.value = String(currentSettings.clipboardClearSeconds);
    clearSelect.addEventListener('change', event => {
        void handleClipboardClearChange(event).catch(() =>
            setStatus(translations.statusSettingError)
        );
    });

    getElement<HTMLButtonElement>('saveDomainButton').addEventListener('click', () => {
        void handleSaveDomainPreset().catch(() =>
            setStatus(translations.statusSettingError)
        );
    });
    getElement<HTMLButtonElement>('resetDomainButton').addEventListener('click', () => {
        void handleResetDomainPreset().catch(() =>
            setStatus(translations.statusSettingError)
        );
    });
    getElement<HTMLButtonElement>('clearAllDomainsButton').addEventListener('click', () => {
        void handleClearAllDomainPresets().catch(() =>
            setStatus(translations.statusSettingError)
        );
    });

    getElement<HTMLButtonElement>('generateButton').addEventListener(
        'click',
        generateAndRender
    );
    getElement<HTMLButtonElement>('copyButton').addEventListener('click', () => {
        void copyCurrentValue().catch(() =>
            setStatus(translations.statusCopyUnavailable)
        );
    });
    getElement<HTMLButtonElement>('donateButton').addEventListener(
        'click',
        () => openUrl(DONATION_URL)
    );
    getElement<HTMLAnchorElement>('webappLink').addEventListener(
        'click',
        event => {
            event.preventDefault();
            openUrl(WEBAPP_URL);
        }
    );

    renderModeAndControls();
    await renderDomainSection();
    generateAndRender();
}

initializePopup().catch(() => {
    translations = getExtensionTranslations();
    setStatus(translations.statusPopupError);
});
