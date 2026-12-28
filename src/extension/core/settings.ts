import { getExtensionStorage } from './browserApi';
import {
    ClipboardClearSeconds,
    sanitizeClipboardClearSeconds
} from './clipboardGuard';
import { GenerationMode, sanitizeGenerationMode } from './domainRules';
import {
    KEYMOJI_LEVEL_DEFAULT,
    SeparatorOption,
    clampKeymojiLevel,
    sanitizeSeparator
} from './emojiGenerator';

export interface ExtensionSettings {
    level: number;
    copyToClipboard: boolean;
    showPromptOnPasswordFocus: boolean;
    clipboardClearSeconds: ClipboardClearSeconds;
    defaultMode: GenerationMode;
    defaultSeparator: SeparatorOption;
}

type StoredExtensionSettings = Partial<ExtensionSettings>;

const SETTINGS_STORAGE_KEY = 'keymoji_extension_settings';

export const DEFAULT_EXTENSION_SETTINGS: ExtensionSettings = {
    level: KEYMOJI_LEVEL_DEFAULT,
    copyToClipboard: false,
    showPromptOnPasswordFocus: true,
    clipboardClearSeconds: 0,
    defaultMode: 'emoji',
    defaultSeparator: ''
};

export function sanitizeExtensionSettings(
    settings: StoredExtensionSettings | null | undefined
): ExtensionSettings {
    return {
        level: clampKeymojiLevel(
            settings?.level ?? DEFAULT_EXTENSION_SETTINGS.level
        ),
        copyToClipboard: Boolean(
            settings?.copyToClipboard ??
                DEFAULT_EXTENSION_SETTINGS.copyToClipboard
        ),
        showPromptOnPasswordFocus: Boolean(
            settings?.showPromptOnPasswordFocus ??
                DEFAULT_EXTENSION_SETTINGS.showPromptOnPasswordFocus
        ),
        clipboardClearSeconds: sanitizeClipboardClearSeconds(
            settings?.clipboardClearSeconds ??
                DEFAULT_EXTENSION_SETTINGS.clipboardClearSeconds
        ),
        defaultMode: sanitizeGenerationMode(
            settings?.defaultMode,
            DEFAULT_EXTENSION_SETTINGS.defaultMode
        ),
        defaultSeparator: sanitizeSeparator(
            settings?.defaultSeparator,
            DEFAULT_EXTENSION_SETTINGS.defaultSeparator
        )
    };
}

export async function getExtensionSettings(): Promise<ExtensionSettings> {
    const storage = getExtensionStorage();

    if (storage) {
        const result = await storage.get([SETTINGS_STORAGE_KEY]);
        return sanitizeExtensionSettings(
            result[SETTINGS_STORAGE_KEY] as StoredExtensionSettings | undefined
        );
    }

    try {
        const rawSettings = localStorage.getItem(SETTINGS_STORAGE_KEY);
        return sanitizeExtensionSettings(
            rawSettings
                ? (JSON.parse(rawSettings) as StoredExtensionSettings)
                : undefined
        );
    } catch {
        return DEFAULT_EXTENSION_SETTINGS;
    }
}

export async function saveExtensionSettings(
    settings: StoredExtensionSettings
): Promise<ExtensionSettings> {
    const nextSettings = sanitizeExtensionSettings(settings);
    const storage = getExtensionStorage();

    if (storage) {
        await storage.set({
            [SETTINGS_STORAGE_KEY]: nextSettings
        });
        return nextSettings;
    }

    try {
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(nextSettings));
    } catch {
        // Ignore storage quota errors
    }
    return nextSettings;
}
