export interface ExtensionStorageArea {
    get(keys: string[]): Promise<Record<string, unknown>>;
    set(items: Record<string, unknown>): Promise<void>;
    remove(keys: string[]): Promise<void>;
}

interface RawStorageArea {
    get(
        keys: string[],
        callback?: (items: Record<string, unknown>) => void
    ): Promise<Record<string, unknown>> | void;
    set(items: Record<string, unknown>, callback?: () => void): Promise<void> | void;
    remove(keys: string[], callback?: () => void): Promise<void> | void;
}

interface RawTab {
    url?: string;
}

interface RawTabsApi {
    query(
        queryInfo: { active: boolean; currentWindow: boolean },
        callback?: (tabs: RawTab[]) => void
    ): Promise<RawTab[]> | void;
}

interface RawRuntimeApi {
    lastError?: { message?: string };
    getURL?(path: string): string;
}

interface ExtensionNamespace {
    storage?: {
        local?: RawStorageArea;
    };
    tabs?: RawTabsApi;
    runtime?: RawRuntimeApi;
}

interface GlobalWithExtensions {
    browser?: ExtensionNamespace;
    chrome?: ExtensionNamespace;
}

function getExtensionNamespace(): ExtensionNamespace | null {
    const scope = globalThis as unknown as GlobalWithExtensions;
    if (scope.browser?.storage?.local) {
        return scope.browser;
    }
    if (scope.chrome?.storage?.local) {
        return scope.chrome;
    }
    return scope.browser ?? scope.chrome ?? null;
}

function isPromiseLike<T>(value: unknown): value is Promise<T> {
    return (
        typeof value === 'object' &&
        value !== null &&
        'then' in value &&
        typeof (value as { then?: unknown }).then === 'function'
    );
}

function wrapStorageArea(
    raw: RawStorageArea,
    runtime?: RawRuntimeApi
): ExtensionStorageArea {
    return {
        get(keys: string[]): Promise<Record<string, unknown>> {
            return new Promise((resolve, reject) => {
                try {
                    const maybePromise = raw.get(keys, result => {
                        if (runtime?.lastError?.message) {
                            reject(new Error(runtime.lastError.message));
                            return;
                        }
                        resolve(result ?? {});
                    });
                    if (isPromiseLike<Record<string, unknown>>(maybePromise)) {
                        maybePromise.then(
                            res => resolve(res ?? {}),
                            reject
                        );
                    }
                } catch (err) {
                    reject(err);
                }
            });
        },
        set(items: Record<string, unknown>): Promise<void> {
            return new Promise((resolve, reject) => {
                try {
                    const maybePromise = raw.set(items, () => {
                        if (runtime?.lastError?.message) {
                            reject(new Error(runtime.lastError.message));
                            return;
                        }
                        resolve();
                    });
                    if (isPromiseLike<void>(maybePromise)) {
                        maybePromise.then(() => resolve(), reject);
                    }
                } catch (err) {
                    reject(err);
                }
            });
        },
        remove(keys: string[]): Promise<void> {
            return new Promise((resolve, reject) => {
                try {
                    const maybePromise = raw.remove(keys, () => {
                        if (runtime?.lastError?.message) {
                            reject(new Error(runtime.lastError.message));
                            return;
                        }
                        resolve();
                    });
                    if (isPromiseLike<void>(maybePromise)) {
                        maybePromise.then(() => resolve(), reject);
                    }
                } catch (err) {
                    reject(err);
                }
            });
        }
    };
}

export function getExtensionStorage(): ExtensionStorageArea | null {
    const ns = getExtensionNamespace();
    if (!ns?.storage?.local) {
        return null;
    }
    return wrapStorageArea(ns.storage.local, ns.runtime);
}

export function normalizeHostname(raw: string | null | undefined): string | null {
    if (!raw || typeof raw !== 'string') {
        return null;
    }
    const trimmed = raw.trim().toLowerCase();
    if (!trimmed || trimmed.length > 255) {
        return null;
    }

    try {
        const candidate = trimmed.includes('://')
            ? trimmed
            : `https://${trimmed}`;
        const parsed = new URL(candidate);
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
            return null;
        }
        const host = parsed.hostname.toLowerCase().replace(/\.+$/, '');
        if (!host || host.includes(' ') || !/^[a-z0-9.-]+$|^\[[0-9a-f:]+\]$/.test(host)) {
            return null;
        }
        return host;
    } catch {
        return null;
    }
}

export async function getActiveTabHostname(): Promise<string | null> {
    const ns = getExtensionNamespace();
    if (!ns?.tabs?.query) {
        return null;
    }

    try {
        const tabs = await new Promise<RawTab[]>((resolve, reject) => {
            const maybePromise = ns.tabs?.query(
                { active: true, currentWindow: true },
                result => {
                    if (ns.runtime?.lastError?.message) {
                        reject(new Error(ns.runtime.lastError.message));
                        return;
                    }
                    resolve(Array.isArray(result) ? result : []);
                }
            );
            if (isPromiseLike<RawTab[]>(maybePromise)) {
                maybePromise.then(
                    res => resolve(Array.isArray(res) ? res : []),
                    reject
                );
            }
        });

        const firstUrl = tabs[0]?.url;
        if (!firstUrl) {
            return null;
        }
        return normalizeHostname(firstUrl);
    } catch {
        return null;
    }
}
