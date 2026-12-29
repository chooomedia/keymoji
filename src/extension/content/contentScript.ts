import { normalizeHostname } from '../core/browserApi';
import {
    cancelClipboardAutoClear,
    copyTextWithAutoClear
} from '../core/clipboardGuard';
import {
    DomainRule,
    GenerationMode,
    PolicyPreset,
    getDomainRule,
    saveDomainRule
} from '../core/domainRules';
import {
    KEYMOJI_LEVEL_MAX,
    KEYMOJI_LEVEL_MIN,
    SeparatorOption,
    clampKeymojiLevel,
    generateKeymoji
} from '../core/emojiGenerator';
import { getExtensionTranslations } from '../core/i18n';
import {
    PASSPHRASE_WORDS_DEFAULT,
    clampPassphraseWords,
    generatePassphrase
} from '../core/passphraseGenerator';
import { ExtensionSettings, getExtensionSettings } from '../core/settings';
import {
    ICON_BUTTON_SIZE_PX,
    collectTrailingAdornmentRects,
    computeIconCoordinates,
    discoverPasswordInputs,
    isEligiblePasswordInput
} from './fieldAnchor';
import {
    PolicyReport,
    analyzePasswordInput,
    verifyInsertedValue
} from './policyDetector';

const Z_INDEX_ICON = 2147483645;
const Z_INDEX_POPOVER = 2147483647;
const POPOVER_WIDTH_PX = 316;
const POPOVER_MARGIN_PX = 8;
const UNDO_TTL_MS = 15000;

/**
 * Inlined Keymoji vector mark (removes need for web_accessible_resources on
 * <all_urls> and remains immune to strict page img-src CSP rules).
 */
const INLINE_KEYMOJI_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="22" height="22" aria-hidden="true" focusable="false"><path fill="#f4ab25" d="M529.5 329.5C477.3 418.4 403.6 482.7 308.5 522.5 220.2 523.8 151 488.4 101 416.5 63 353.1 57 286.8 83 217.5 115 145.9 169.1 100.7 245.5 82c78.8-16 149.1 1.3 211 52 57.2 52.8 81.5 118 73 195.5Z"/><path fill="#090501" d="M375.5 136.5c41.6-2.9 71.1 14.5 88.5 52l4.5 15c1.3 9.3 1.3 18.7 0 28-8.7 44.9-35.7 71.1-81 78.5-16.8 1.3-32.8-1.7-48-9-4.7-5.7-3.6-9.9 3.5-12.5 41.4 17.1 75.4 7.8 102-28 15.3-27.1 15.3-54.1 0-81-18.5-24.5-43-34.3-73.5-29.5-34.9 9-55.7 31.2-62.5 66.5-1.4 12.1-.2 23.9 3.5 35.5-2.6 7.1-6.8 8.2-12.5 3.5-9.6-32.4-3.9-61.7 17-88 13-14.4 28.8-24.1 47.5-29 3.9-.1 7.6-.8 11-2Z"/><circle cx="402" cy="204" r="24" fill="#0a0501"/><circle cx="402" cy="204" r="13" fill="#f3aa25"/><path fill="#010000" d="M191.5 178.5c15-.5 29.6 1.4 44 5.5 9.1 7.3 12.3 16.8 9.5 28.5-6 15.4-17.2 21.6-33.5 18.5-13-6.2-19.4-16.7-19-31.5-10.4-.4-20.8.2-31 2-8.8-3.3-10.1-8.5-4-15.5 11.2-3.8 22.5-6.3 34-7.5Z"/><path fill="#070401" d="M292.5 367.5h-29v34l-3 4.5-31 .5-.5 27-5.5 4.5h-54l-4-4.5c-.3-18 0-36 1-54 37.4-36.3 74.8-72.8 112-109.5 3.8-2 7-1.2 9.5 2.5.7 2 .7 4 0 6-36.4 35.8-72.8 71.4-109 107-.5 13.3-.7 26.7-.5 40h38l1-29.5 33-1.5.5-36 3.5-3.5 35-1 10.5-10.5 1-30 3.5-3.5h19c4.9 3.2 5.2 6.8 1 11l-11 1.5-.5 26c-6.4 6.9-13.2 13.2-20.5 19Z"/><path fill="#010000" d="M383.5 391.5c6.7-1.3 10.7 1.4 12 8-2.1 15.9-10.5 27.1-25 33.5-18.9 6-38.2 8-58 6l-20-2c-6.5-5.7-5.9-10.5 2-14.5 19.7-1.1 39.4-2.9 59-5.5 7.4-1.6 14.1-4.8 20-9.5 3.8-5.1 7.1-10.4 10-16Z"/></svg>`;

const INLINE_CHECKMARK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#4ade80" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;

const MASKED_DOTS = '••••••••';

interface ManagedField {
    host: HTMLDivElement;
    root: ShadowRoot;
    resizeObserver: ResizeObserver | null;
    cleanupListeners: () => void;
}

interface GeneratedCandidate {
    mode: GenerationMode;
    value: string;
    count: number;
    utf16Length: number;
    separator: SeparatorOption;
}

interface PopoverState {
    input: HTMLInputElement;
    mode: GenerationMode;
    length: number;
    separator: SeparatorOption;
    policyPreset: PolicyPreset;
    candidate: GeneratedCandidate;
    report: PolicyReport;
    statusText: string;
    siteRejected: boolean;
    previewRevealed: boolean;
    insertedByKeymoji: boolean;
    fieldRevealed: boolean;
    undoValue: string | null;
    undoTimer: number | null;
}

const managedFields = new WeakMap<HTMLInputElement, ManagedField>();
const revealedInputs = new WeakSet<HTMLInputElement>();
const trackedInputs = new Set<HTMLInputElement>();

let cachedSettings: ExtensionSettings | null = null;
let cachedDomainRule: DomainRule | null = null;
let currentHostname: string | null = null;
let popoverHost: HTMLDivElement | null = null;
let popoverRoot: ShadowRoot | null = null;
let popoverState: PopoverState | null = null;
let rafRepositionId: number | null = null;
let rescanTimerId: number | null = null;

// Puts template markup into a closed shadow root without innerHTML (AMO's
// linter rejects dynamic innerHTML). Every dynamic value in the templates
// still goes through escapeHtml(); <template> keeps <style> and SVG intact.
function renderShadowMarkup(root: ShadowRoot, markup: string): void {
    const template = new DOMParser()
        .parseFromString(`<template>${markup}</template>`, 'text/html')
        .querySelector('template');
    root.replaceChildren(template ? document.importNode(template.content, true) : '');
}

function escapeHtml(text: string): string {
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function setNativeInputValue(input: HTMLInputElement, value: string): void {
    const prototype = Object.getPrototypeOf(input) as HTMLInputElement | null;
    const descriptor =
        (prototype && Object.getOwnPropertyDescriptor(prototype, 'value')) ??
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');

    if (descriptor?.set) {
        descriptor.set.call(input, value);
    } else {
        input.value = value;
    }

    if (typeof InputEvent === 'function') {
        input.dispatchEvent(
            new InputEvent('input', {
                bubbles: true,
                composed: true,
                inputType: 'insertText',
                data: value
            })
        );
    } else {
        input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    }
    input.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
}

function createCandidate(
    mode: GenerationMode,
    length: number,
    separator: SeparatorOption,
    maxLength: number | null
): GeneratedCandidate {
    if (mode === 'passphrase') {
        const res = generatePassphrase({
            wordCount: clampPassphraseWords(length),
            separator: separator || '-',
            capitalize: cachedDomainRule?.capitalize ?? true,
            includeDigit: cachedDomainRule?.includeDigit ?? true,
            maxLength: maxLength ?? undefined
        });
        return {
            mode: 'passphrase',
            value: res.value,
            count: res.wordCount,
            utf16Length: res.utf16Length,
            separator: res.separator
        };
    }

    let safeLevel = clampKeymojiLevel(length);
    let res = generateKeymoji(safeLevel, separator);
    while (
        maxLength !== null &&
        res.utf16Length > maxLength &&
        safeLevel > KEYMOJI_LEVEL_MIN
    ) {
        safeLevel -= 1;
        res = generateKeymoji(safeLevel, separator);
    }

    return {
        mode: 'emoji',
        value: res.value,
        count: res.level,
        utf16Length: res.utf16Length,
        separator: res.separator
    };
}

function clearUndoSnapshot(): void {
    if (!popoverState) return;
    if (popoverState.undoTimer !== null) {
        window.clearTimeout(popoverState.undoTimer);
        popoverState.undoTimer = null;
    }
    popoverState.undoValue = null;
}

function revertFieldReveal(input: HTMLInputElement): void {
    if (revealedInputs.has(input)) {
        revealedInputs.delete(input);
        if (input.type === 'text') {
            input.type = 'password';
        }
    }
    if (popoverState?.input === input && popoverState.fieldRevealed) {
        popoverState.fieldRevealed = false;
        renderPopover();
    }
}

function toggleFieldReveal(): void {
    if (!popoverState || !popoverState.insertedByKeymoji) return;
    const { input } = popoverState;
    if (popoverState.fieldRevealed) {
        revertFieldReveal(input);
        return;
    }
    revealedInputs.add(input);
    input.type = 'text';
    popoverState.fieldRevealed = true;
    renderPopover();
}

function closePopover(): void {
    if (popoverState) {
        revertFieldReveal(popoverState.input);
    }
    clearUndoSnapshot();
    popoverHost?.remove();
    popoverHost = null;
    popoverRoot = null;
    popoverState = null;
}

function positionPopover(input: HTMLInputElement): void {
    if (!popoverHost) return;
    const rect = input.getBoundingClientRect();
    const estimatedHeight = 228;
    const spaceBelow = window.innerHeight - rect.bottom - POPOVER_MARGIN_PX;
    const spaceAbove = rect.top - POPOVER_MARGIN_PX;

    let top: number;
    if (spaceBelow >= estimatedHeight || spaceBelow >= spaceAbove) {
        top = Math.min(
            window.innerHeight - estimatedHeight - POPOVER_MARGIN_PX,
            rect.bottom + 6
        );
    } else {
        top = Math.max(POPOVER_MARGIN_PX, rect.top - estimatedHeight - 6);
    }

    const preferredLeft = rect.right - POPOVER_WIDTH_PX;
    const left = Math.max(
        POPOVER_MARGIN_PX,
        Math.min(
            preferredLeft,
            window.innerWidth - POPOVER_WIDTH_PX - POPOVER_MARGIN_PX
        )
    );

    popoverHost.style.top = `${Math.round(top)}px`;
    popoverHost.style.left = `${Math.round(left)}px`;
}

function buildBadgeInfo(state: PopoverState): {
    tone: 'ok' | 'warn' | 'info';
    text: string;
    showPassphraseSwap: boolean;
} {
    const t = getExtensionTranslations();
    if (state.siteRejected) {
        return {
            tone: 'warn',
            text: t.badgeSiteRejected,
            showPassphraseSwap: state.mode !== 'passphrase'
        };
    }
    if (state.report.providerMatched && state.mode === 'passphrase') {
        return {
            tone: 'info',
            text: t.badgeProviderFallback,
            showPassphraseSwap: false
        };
    }
    if (state.report.asciiRestricted && state.mode === 'emoji') {
        return {
            tone: 'warn',
            text: state.report.providerMatched
                ? t.badgeProviderFallback
                : t.badgeAsciiHint,
            showPassphraseSwap: true
        };
    }
    if (state.report.emojiOverflow && state.report.maxLength !== null) {
        return {
            tone: 'warn',
            text: t.badgeLengthTrimmed(state.report.maxLength),
            showPassphraseSwap: state.mode === 'emoji'
        };
    }
    if (state.report.inShadowDom) {
        return {
            tone: 'info',
            text: t.badgeShadowDom,
            showPassphraseSwap: false
        };
    }
    if (state.report.hasCrossOriginIframe) {
        return {
            tone: 'info',
            text: t.badgeIframeHint,
            showPassphraseSwap: false
        };
    }
    if (state.mode === 'passphrase') {
        return {
            tone: 'ok',
            text: `${t.modePassphrase} (${state.candidate.count} · ${state.candidate.utf16Length} chars)`,
            showPassphraseSwap: false
        };
    }
    return {
        tone: 'ok',
        text: t.badgeEmojiReady(state.candidate.count, state.candidate.utf16Length),
        showPassphraseSwap: false
    };
}

function renderPopover(): void {
    if (!popoverRoot || !popoverState) return;

    const state = popoverState;
    const t = getExtensionTranslations();
    const badge = buildBadgeInfo(state);
    const hostLabel = currentHostname ? escapeHtml(currentHostname) : '';

    renderShadowMarkup(popoverRoot, `
        <style>
            :host { all: initial; }
            * { box-sizing: border-box; }
            .km-pop {
                background: #0e1e30;
                border: 1px solid rgba(250, 204, 21, 0.45);
                border-radius: 16px;
                box-shadow: 0 16px 38px rgba(7, 15, 25, 0.45);
                color: #fefefa;
                display: grid;
                font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
                gap: 10px;
                padding: 12px;
                width: ${POPOVER_WIDTH_PX}px;
            }
            .km-head {
                align-items: center;
                display: flex;
                justify-content: space-between;
                gap: 8px;
            }
            .km-brand {
                align-items: center;
                display: flex;
                font-size: 12px;
                font-weight: 800;
                gap: 7px;
            }
            .km-brand svg {
                height: 18px;
                width: 18px;
            }
            .km-tabs {
                background: rgba(254, 254, 250, 0.08);
                border-radius: 999px;
                display: inline-flex;
                padding: 2px;
            }
            .km-tab {
                background: transparent;
                border: 0;
                border-radius: 999px;
                color: #cbd5e1;
                cursor: pointer;
                font-size: 11px;
                font-weight: 700;
                padding: 4px 9px;
            }
            .km-tab[aria-pressed="true"] {
                background: #eab308;
                color: #0e1e30;
            }
            .km-preview {
                align-items: center;
                background: #fefefa;
                border: 0;
                border-radius: 10px;
                color: #0e1e30;
                cursor: pointer;
                display: flex;
                flex-direction: column;
                font-size: ${state.previewRevealed ? (state.mode === 'emoji' ? '20px' : '14px') : '18px'};
                font-weight: 700;
                gap: 2px;
                justify-content: center;
                letter-spacing: ${state.previewRevealed ? 'normal' : '0.16em'};
                line-height: 1.3;
                min-height: 44px;
                overflow-wrap: anywhere;
                padding: 8px 10px;
                text-align: center;
                width: 100%;
                word-break: break-word;
            }
            .km-preview:focus-visible {
                outline: 2px solid #facc15;
                outline-offset: 2px;
            }
            .km-preview-hint {
                color: #64748b;
                font-size: 10px;
                font-weight: 600;
                letter-spacing: normal;
            }
            .km-badge {
                align-items: center;
                border-radius: 10px;
                display: flex;
                font-size: 11px;
                font-weight: 700;
                gap: 6px;
                justify-content: space-between;
                line-height: 1.3;
                padding: 6px 9px;
            }
            .km-badge--ok {
                background: rgba(34, 197, 94, 0.14);
                border: 1px solid rgba(74, 222, 128, 0.35);
                color: #bbf7d0;
            }
            .km-badge--warn {
                background: rgba(245, 158, 11, 0.16);
                border: 1px solid rgba(251, 191, 36, 0.45);
                color: #fde68a;
            }
            .km-badge--info {
                background: rgba(56, 189, 248, 0.14);
                border: 1px solid rgba(125, 211, 252, 0.35);
                color: #bae6fd;
            }
            .km-swap {
                background: #facc15;
                border: 0;
                border-radius: 999px;
                color: #0e1e30;
                cursor: pointer;
                flex: 0 0 auto;
                font-size: 10px;
                font-weight: 800;
                padding: 4px 8px;
                white-space: nowrap;
            }
            .km-actions {
                display: flex;
                gap: 6px;
            }
            .km-btn {
                border: 0;
                border-radius: 999px;
                cursor: pointer;
                font-size: 12px;
                font-weight: 800;
                padding: 8px 10px;
            }
            .km-btn:focus-visible, .km-tab:focus-visible, .km-swap:focus-visible, .km-link:focus-visible {
                outline: 2px solid #facc15;
                outline-offset: 2px;
            }
            .km-btn-primary {
                background: #eab308;
                color: #0e1e30;
                flex: 1 1 auto;
            }
            .km-btn-secondary {
                background: rgba(254, 254, 250, 0.12);
                color: #fefefa;
            }
            .km-footer {
                align-items: center;
                border-top: 1px solid rgba(254, 254, 250, 0.12);
                display: flex;
                font-size: 10px;
                gap: 8px;
                justify-content: space-between;
                padding-top: 8px;
            }
            .km-host {
                color: #94a3b8;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
            }
            .km-links {
                display: inline-flex;
                flex: 0 0 auto;
                gap: 8px;
            }
            .km-link {
                background: transparent;
                border: 0;
                color: #fde047;
                cursor: pointer;
                font-size: 10px;
                font-weight: 700;
                padding: 0;
                text-decoration: underline;
            }
            .km-status {
                color: #fde047;
                font-size: 11px;
                font-weight: 700;
                min-height: 14px;
                text-align: center;
            }
        </style>
        <div class="km-pop" role="dialog" aria-label="${escapeHtml(t.promptAriaLabel)}">
            <div class="km-head">
                <span class="km-brand">${INLINE_KEYMOJI_SVG}<span>Keymoji</span></span>
                <div class="km-tabs" role="group">
                    <button class="km-tab" type="button" data-mode="emoji" aria-pressed="${state.mode === 'emoji'}">${escapeHtml(t.modeEmoji)}</button>
                    <button class="km-tab" type="button" data-mode="passphrase" aria-pressed="${state.mode === 'passphrase'}">${escapeHtml(t.modePassphrase)}</button>
                </div>
            </div>
            <button
                class="km-preview"
                type="button"
                data-action="toggle-preview"
                aria-pressed="${state.previewRevealed}"
                title="${escapeHtml(state.previewRevealed ? t.previewHide : t.previewClickToReveal)}"
            >
                <span>${state.previewRevealed ? escapeHtml(state.candidate.value) : MASKED_DOTS}</span>
                ${!state.previewRevealed ? `<span class="km-preview-hint">${escapeHtml(t.previewClickToReveal)}</span>` : ''}
            </button>
            <div class="km-badge km-badge--${badge.tone}">
                <span>${escapeHtml(badge.text)}</span>
                ${badge.showPassphraseSwap ? `<button class="km-swap" type="button" data-action="swap-passphrase">${escapeHtml(t.switchToPassphrase)}</button>` : ''}
            </div>
            <div class="km-actions">
                <button class="km-btn km-btn-primary" type="button" data-action="insert">${escapeHtml(t.promptButton)}</button>
                <button class="km-btn km-btn-secondary" type="button" data-action="regenerate">${escapeHtml(t.regenerate)}</button>
                <button class="km-btn km-btn-secondary" type="button" data-action="copy">${escapeHtml(t.copy)}</button>
                ${state.insertedByKeymoji ? `<button class="km-btn km-btn-secondary" type="button" data-action="toggle-field-reveal" aria-pressed="${state.fieldRevealed}">${escapeHtml(state.fieldRevealed ? t.previewHide : t.previewShow)}</button>` : ''}
                ${state.undoValue !== null ? `<button class="km-btn km-btn-secondary" type="button" data-action="undo">${escapeHtml(t.undo)}</button>` : ''}
            </div>
            ${state.statusText ? `<div class="km-status" aria-live="polite">${escapeHtml(state.statusText)}</div>` : ''}
            ${
                hostLabel
                    ? `<div class="km-footer">
                        <span class="km-host" title="${escapeHtml(t.domainNoStoreNote)}">${hostLabel}</span>
                        <span class="km-links">
                            <button class="km-link" type="button" data-action="save-rule">Save preset</button>
                            <button class="km-link" type="button" data-action="mute-site">${escapeHtml(t.muteOnSite)}</button>
                        </span>
                    </div>`
                    : ''
            }
        </div>
    `);

    popoverRoot.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach(btn => {
        btn.addEventListener('click', () => {
            const nextMode = btn.dataset.mode as GenerationMode;
            switchMode(nextMode);
        });
    });

    popoverRoot.querySelector('[data-action="toggle-preview"]')?.addEventListener('click', () => {
        if (!popoverState) return;
        popoverState.previewRevealed = !popoverState.previewRevealed;
        renderPopover();
    });
    popoverRoot.querySelector('[data-action="toggle-field-reveal"]')?.addEventListener('click', () => {
        toggleFieldReveal();
    });
    popoverRoot.querySelector('[data-action="swap-passphrase"]')?.addEventListener('click', () => {
        switchMode('passphrase');
    });
    popoverRoot.querySelector('[data-action="regenerate"]')?.addEventListener('click', () => {
        regenerateCandidate();
    });
    popoverRoot.querySelector('[data-action="insert"]')?.addEventListener('click', () => {
        void handleInsertAction();
    });
    popoverRoot.querySelector('[data-action="copy"]')?.addEventListener('click', () => {
        void handleCopyAction();
    });
    popoverRoot.querySelector('[data-action="undo"]')?.addEventListener('click', () => {
        handleUndoAction();
    });
    popoverRoot.querySelector('[data-action="save-rule"]')?.addEventListener('click', () => {
        void handleSaveSitePreset();
    });
    popoverRoot.querySelector('[data-action="mute-site"]')?.addEventListener('click', () => {
        void handleMuteSite();
    });
}

function switchMode(mode: GenerationMode): void {
    if (!popoverState) return;
    popoverState.mode = mode;
    popoverState.siteRejected = false;
    popoverState.length =
        mode === 'passphrase'
            ? clampPassphraseWords(
                  cachedDomainRule?.mode === 'passphrase'
                      ? cachedDomainRule.length
                      : PASSPHRASE_WORDS_DEFAULT
              )
            : clampKeymojiLevel(
                  cachedDomainRule?.mode === 'emoji'
                      ? cachedDomainRule.length
                      : cachedSettings?.level ?? KEYMOJI_LEVEL_MAX
              );
    popoverState.separator =
        mode === 'passphrase'
            ? cachedDomainRule?.separator || '-'
            : cachedDomainRule?.separator ?? cachedSettings?.defaultSeparator ?? '';
    popoverState.policyPreset =
        mode === 'passphrase' ? 'ascii-passphrase' : 'default';
    regenerateCandidate();
}

function regenerateCandidate(): void {
    if (!popoverState) return;
    const next = createCandidate(
        popoverState.mode,
        popoverState.length,
        popoverState.separator,
        popoverState.report.maxLength
    );
    popoverState.candidate = next;
    popoverState.report = analyzePasswordInput(
        popoverState.input,
        next.utf16Length,
        currentHostname
    );
    popoverState.previewRevealed = false;
    popoverState.statusText = '';
    renderPopover();
}

async function handleInsertAction(): Promise<void> {
    if (!popoverState) return;
    const { input, candidate } = popoverState;
    const t = getExtensionTranslations();

    revertFieldReveal(input);
    clearUndoSnapshot();
    popoverState.undoValue = input.value;
    popoverState.undoTimer = window.setTimeout(() => {
        clearUndoSnapshot();
        renderPopover();
    }, UNDO_TTL_MS);

    input.focus();
    setNativeInputValue(input, candidate.value);

    const accepted = verifyInsertedValue(input, candidate.value);
    if (!accepted && popoverState.mode === 'emoji') {
        popoverState.siteRejected = true;
        popoverState.statusText = t.badgeSiteRejected;
        renderPopover();
        return;
    }

    popoverState.siteRejected = false;
    popoverState.insertedByKeymoji = true;
    popoverState.fieldRevealed = false;
    const settings = cachedSettings ?? (await getExtensionSettings());
    if (settings.copyToClipboard) {
        await copyTextWithAutoClear(candidate.value, settings.clipboardClearSeconds, {
            onCleared: () => {
                if (popoverState) {
                    popoverState.statusText = t.clipboardCleared;
                    renderPopover();
                }
            },
            onClearSkippedUnfocused: () => {
                if (popoverState) {
                    popoverState.statusText = t.clipboardClearUnfocused;
                    renderPopover();
                }
            }
        });
    }

    popoverState.statusText = t.promptInserted;
    renderPopover();
}

async function handleCopyAction(): Promise<void> {
    if (!popoverState) return;
    const t = getExtensionTranslations();
    const settings = cachedSettings ?? (await getExtensionSettings());
    const outcome = await copyTextWithAutoClear(
        popoverState.candidate.value,
        settings.clipboardClearSeconds,
        {
            onCleared: () => {
                if (popoverState) {
                    popoverState.statusText = t.clipboardCleared;
                    renderPopover();
                }
            },
            onClearSkippedUnfocused: () => {
                if (popoverState) {
                    popoverState.statusText = t.clipboardClearUnfocused;
                    renderPopover();
                }
            }
        }
    );

    popoverState.statusText = outcome.copied
        ? outcome.scheduledClearSeconds > 0
            ? `${t.statusCopied} (${outcome.scheduledClearSeconds}s)`
            : t.statusCopied
        : t.statusCopyUnavailable;
    renderPopover();
}

function handleUndoAction(): void {
    if (!popoverState || popoverState.undoValue === null) return;
    const restoreValue = popoverState.undoValue;
    const input = popoverState.input;
    revertFieldReveal(input);
    clearUndoSnapshot();
    input.focus();
    setNativeInputValue(input, restoreValue);
    popoverState.siteRejected = false;
    popoverState.insertedByKeymoji = false;
    popoverState.previewRevealed = false;
    popoverState.statusText = getExtensionTranslations().undone;
    renderPopover();
}

async function handleSaveSitePreset(): Promise<void> {
    if (!popoverState || !currentHostname) return;
    const saved = await saveDomainRule(currentHostname, {
        mode: popoverState.mode,
        length: popoverState.length,
        separator: popoverState.separator,
        policyPreset: popoverState.policyPreset,
        disableInFieldIcon: false
    });
    if (saved) {
        cachedDomainRule = saved;
        popoverState.statusText = getExtensionTranslations().statusRuleSaved;
        renderPopover();
    }
}

async function handleMuteSite(): Promise<void> {
    if (!currentHostname) return;
    const saved = await saveDomainRule(currentHostname, {
        disableInFieldIcon: true
    });
    if (saved) {
        cachedDomainRule = saved;
        closePopover();
        removeAllAnchors();
    }
}

async function openPopoverForInput(input: HTMLInputElement): Promise<void> {
    closePopover();
    await refreshConfig();

    const settings = cachedSettings ?? (await getExtensionSettings());
    const domainRule = cachedDomainRule;

    const initialMode: GenerationMode =
        domainRule?.mode ?? settings.defaultMode ?? 'emoji';
    const initialLength =
        domainRule?.length ??
        (initialMode === 'passphrase' ? PASSPHRASE_WORDS_DEFAULT : settings.level);
    const initialSeparator: SeparatorOption =
        domainRule?.separator ??
        (initialMode === 'passphrase' ? '-' : settings.defaultSeparator);

    const probeCandidate = createCandidate(
        initialMode,
        initialLength,
        initialSeparator,
        input.maxLength > 0 ? input.maxLength : null
    );
    const report = analyzePasswordInput(
        input,
        probeCandidate.utf16Length,
        currentHostname
    );

    // If no explicit domain override exists and site requires ASCII (DOM or provider JSON), switch automatically
    const finalMode: GenerationMode =
        !domainRule && report.recommendedMode === 'passphrase'
            ? 'passphrase'
            : initialMode;
    const finalLength =
        finalMode === initialMode
            ? initialLength
            : PASSPHRASE_WORDS_DEFAULT;
    const finalSeparator: SeparatorOption =
        finalMode === initialMode
            ? initialSeparator
            : '-';
    const candidate =
        finalMode === initialMode && report.maxLength === (input.maxLength > 0 ? input.maxLength : null)
            ? probeCandidate
            : createCandidate(finalMode, finalLength, finalSeparator, report.maxLength);

    popoverState = {
        input,
        mode: finalMode,
        length: finalLength,
        separator: finalSeparator,
        policyPreset:
            domainRule?.policyPreset ??
            (finalMode === 'passphrase' ? 'ascii-passphrase' : 'default'),
        candidate,
        report,
        statusText: '',
        siteRejected: false,
        previewRevealed: false,
        insertedByKeymoji: false,
        fieldRevealed: false,
        undoValue: null,
        undoTimer: null
    };

    popoverHost = document.createElement('div');
    popoverHost.setAttribute('data-keymoji-host', 'true');
    popoverHost.style.position = 'fixed';
    popoverHost.style.zIndex = String(Z_INDEX_POPOVER);
    popoverHost.style.pointerEvents = 'auto';

    popoverRoot = popoverHost.attachShadow({ mode: 'closed' });
    document.documentElement.appendChild(popoverHost);

    renderPopover();
    positionPopover(input);
}

function positionAnchor(input: HTMLInputElement, managed: ManagedField): void {
    if (!input.isConnected || !isEligiblePasswordInput(input, revealedInputs)) {
        managed.host.style.display = 'none';
        return;
    }

    const rect = input.getBoundingClientRect();
    const computed = window.getComputedStyle(input);
    const coords = computeIconCoordinates(
        {
            top: rect.top,
            left: rect.left,
            right: rect.right,
            bottom: rect.bottom,
            width: rect.width,
            height: rect.height
        },
        {
            direction: computed.direction === 'rtl' ? 'rtl' : 'ltr',
            paddingRight: parseFloat(computed.paddingRight) || 0,
            paddingLeft: parseFloat(computed.paddingLeft) || 0,
            borderRightWidth: parseFloat(computed.borderRightWidth) || 0,
            borderLeftWidth: parseFloat(computed.borderLeftWidth) || 0,
            isPasswordType: input.type === 'password' || revealedInputs.has(input)
        },
        collectTrailingAdornmentRects(input),
        { width: window.innerWidth, height: window.innerHeight }
    );

    if (!coords.visible) {
        managed.host.style.display = 'none';
        return;
    }

    managed.host.style.display = 'block';
    managed.host.style.top = `${coords.top}px`;
    managed.host.style.left = `${coords.left}px`;
}

function attachIconToInput(input: HTMLInputElement): void {
    if (managedFields.has(input)) {
        const existing = managedFields.get(input);
        if (existing) positionAnchor(input, existing);
        return;
    }

    const t = getExtensionTranslations();
    const host = document.createElement('div');
    host.setAttribute('data-keymoji-host', 'true');
    host.style.position = 'fixed';
    host.style.zIndex = String(Z_INDEX_ICON);
    host.style.pointerEvents = 'auto';
    host.style.display = 'none';

    const root = host.attachShadow({ mode: 'closed' });
    renderShadowMarkup(root, `
        <style>
            :host { all: initial; }
            .km-trigger {
                align-items: center;
                background: #0e1e30;
                border: 1px solid rgba(250, 204, 21, 0.6);
                border-radius: 999px;
                box-shadow: 0 2px 8px rgba(14, 30, 48, 0.3);
                cursor: pointer;
                display: inline-flex;
                height: ${ICON_BUTTON_SIZE_PX}px;
                justify-content: center;
                overflow: hidden;
                padding: 0;
                position: relative;
                transition: transform 120ms ease, border-color 120ms ease;
                width: ${ICON_BUTTON_SIZE_PX}px;
            }
            .km-trigger:hover {
                border-color: #facc15;
                transform: scale(1.06);
            }
            .km-trigger:focus-visible {
                outline: 2px solid #facc15;
                outline-offset: 2px;
            }
            .km-layer {
                align-items: center;
                display: inline-flex;
                inset: 0;
                justify-content: center;
                pointer-events: none;
                position: absolute;
            }
            .km-check {
                animation: km-check-out 720ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
            }
            .km-logo {
                animation: km-logo-in 720ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
                opacity: 0;
            }
            @keyframes km-check-out {
                0% { opacity: 0; transform: scale(0.65); }
                28% { opacity: 1; transform: scale(1.06); }
                58% { opacity: 1; transform: scale(1); }
                100% { opacity: 0; transform: scale(0.72); }
            }
            @keyframes km-logo-in {
                0%, 52% { opacity: 0; transform: scale(0.72); }
                100% { opacity: 1; transform: scale(1); }
            }
            @media (prefers-reduced-motion: reduce) {
                .km-check { display: none; }
                .km-logo { animation: none; opacity: 1; }
            }
        </style>
        <button
            class="km-trigger"
            type="button"
            title="${escapeHtml(t.iconTriggerLabel)}"
            aria-label="${escapeHtml(t.iconTriggerLabel)}"
        ><span class="km-layer km-check">${INLINE_CHECKMARK_SVG}</span><span class="km-layer km-logo">${INLINE_KEYMOJI_SVG}</span></button>
    `);

    const trigger = root.querySelector<HTMLButtonElement>('.km-trigger');
    trigger?.addEventListener('pointerdown', event => {
        event.preventDefault();
        event.stopPropagation();
    });
    trigger?.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        if (popoverState?.input === input) {
            closePopover();
        } else {
            void openPopoverForInput(input);
        }
    });

    const onBlur = (event: FocusEvent): void => {
        const nextTarget = event.relatedTarget as Node | null;
        if (
            nextTarget &&
            (nextTarget === host ||
                nextTarget === popoverHost ||
                popoverHost?.contains(nextTarget))
        ) {
            return;
        }
        revertFieldReveal(input);
    };
    const onFormReset = (): void => {
        revertFieldReveal(input);
        if (popoverState?.input === input) {
            popoverState.previewRevealed = false;
            popoverState.insertedByKeymoji = false;
            clearUndoSnapshot();
            renderPopover();
        }
    };
    input.addEventListener('blur', onBlur);
    const parentForm = input.form;
    parentForm?.addEventListener('reset', onFormReset);

    document.documentElement.appendChild(host);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver === 'function') {
        resizeObserver = new ResizeObserver(() => scheduleReposition());
        resizeObserver.observe(input);
    }

    const managed: ManagedField = {
        host,
        root,
        resizeObserver,
        cleanupListeners: () => {
            input.removeEventListener('blur', onBlur);
            parentForm?.removeEventListener('reset', onFormReset);
        }
    };
    managedFields.set(input, managed);
    trackedInputs.add(input);
    positionAnchor(input, managed);
}

function detachInput(input: HTMLInputElement): void {
    revertFieldReveal(input);
    const managed = managedFields.get(input);
    if (managed) {
        managed.cleanupListeners();
        managed.resizeObserver?.disconnect();
        managed.host.remove();
        managedFields.delete(input);
    }
    trackedInputs.delete(input);
    if (popoverState?.input === input) {
        closePopover();
    }
}

function removeAllAnchors(): void {
    for (const input of Array.from(trackedInputs)) {
        detachInput(input);
    }
}

function repositionAll(): void {
    rafRepositionId = null;
    for (const input of Array.from(trackedInputs)) {
        if (!input.isConnected) {
            detachInput(input);
            continue;
        }
        const managed = managedFields.get(input);
        if (managed) {
            positionAnchor(input, managed);
        }
    }
    if (popoverState?.input.isConnected) {
        positionPopover(popoverState.input);
    } else if (popoverState) {
        closePopover();
    }
}

function scheduleReposition(): void {
    if (rafRepositionId !== null) return;
    rafRepositionId = window.requestAnimationFrame(repositionAll);
}

async function refreshConfig(): Promise<void> {
    currentHostname = normalizeHostname(window.location.hostname);
    cachedSettings = await getExtensionSettings();
    cachedDomainRule = currentHostname
        ? await getDomainRule(currentHostname)
        : null;
}

async function scanAndSyncFields(): Promise<void> {
    await refreshConfig();
    if (
        !cachedSettings?.showPromptOnPasswordFocus ||
        cachedDomainRule?.disableInFieldIcon
    ) {
        removeAllAnchors();
        closePopover();
        return;
    }

    const discovered = new Set(discoverPasswordInputs(document, revealedInputs));
    for (const existing of Array.from(trackedInputs)) {
        if (!discovered.has(existing) || !existing.isConnected) {
            detachInput(existing);
        }
    }
    for (const input of discovered) {
        attachIconToInput(input);
    }
}

function scheduleRescan(): void {
    if (rescanTimerId !== null) {
        window.clearTimeout(rescanTimerId);
    }
    rescanTimerId = window.setTimeout(() => {
        rescanTimerId = null;
        void scanAndSyncFields();
    }, 150);
}

function init(): void {
    void scanAndSyncFields();

    if (typeof MutationObserver === 'function' && document.documentElement) {
        const observer = new MutationObserver(() => scheduleRescan());
        observer.observe(document.documentElement, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['type', 'disabled', 'readonly', 'style', 'class', 'hidden']
        });
    }

    document.addEventListener(
        'focusin',
        event => {
            const path =
                typeof event.composedPath === 'function'
                    ? event.composedPath()
                    : [event.target];
            const first = path[0];
            if (isEligiblePasswordInput(first, revealedInputs)) {
                void scanAndSyncFields().then(() => {
                    if (
                        cachedSettings?.showPromptOnPasswordFocus &&
                        !cachedDomainRule?.disableInFieldIcon
                    ) {
                        attachIconToInput(first);
                    }
                });
            }
        },
        true
    );

    window.addEventListener('scroll', scheduleReposition, {
        capture: true,
        passive: true
    });
    window.addEventListener('resize', scheduleReposition, { passive: true });

    document.addEventListener(
        'pointerdown',
        event => {
            if (!popoverHost) return;
            const path =
                typeof event.composedPath === 'function'
                    ? event.composedPath()
                    : [event.target];
            if (
                path.includes(popoverHost) ||
                (popoverState && path.includes(popoverState.input))
            ) {
                return;
            }
            closePopover();
        },
        true
    );

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            closePopover();
        }
    });

    window.addEventListener('pagehide', () => {
        cancelClipboardAutoClear();
        closePopover();
    });
}

init();
