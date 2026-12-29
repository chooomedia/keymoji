/* global process */
// Dev-only timing helpers for the login flow.
// Production builds drop every mark and measure.

const ENABLED =
    typeof process !== 'undefined' &&
    process.env.NODE_ENV !== 'production' &&
    typeof performance !== 'undefined';

export function markLogin(name) {
    if (!ENABLED) return;

    try {
        performance.mark(name);
    } catch {
        // Timing must never break the login flow.
    }
}

export function measureLogin(name, startMark, endMark) {
    if (!ENABLED) return;

    try {
        performance.measure(name, startMark, endMark);
        const entries = performance.getEntriesByName(name);
        const latest = entries[entries.length - 1];

        if (latest) {
            console.info(
                `[login-perf] ${name}: ${Math.round(latest.duration)} ms`
            );
        }
    } catch {
        // A missing mark only means the measurement is skipped.
    }
}
