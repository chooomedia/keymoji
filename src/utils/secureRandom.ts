/**
 * Cryptographically secure random integer in [0, max).
 *
 * Uses crypto.getRandomValues with rejection sampling so every value in the
 * range is equally likely (no modulo bias). Use this everywhere a password,
 * emoji or other security-relevant value is selected - never Math.random().
 */
export function secureRandomInt(max: number): number {
    if (!Number.isInteger(max) || max <= 0) {
        throw new RangeError('secureRandomInt: max must be a positive integer');
    }
    if (max > 2 ** 32) {
        throw new RangeError('secureRandomInt: max too large');
    }

    const RANGE = 2 ** 32;
    // Largest multiple of `max` that fits into a uint32. Drawn values at or
    // above this bound are rejected, which keeps the distribution uniform.
    const limit = RANGE - (RANGE % max);
    const buffer = new Uint32Array(1);

    let value: number;
    do {
        crypto.getRandomValues(buffer);
        // getRandomValues fills the buffer, so [0] is always set; the ?? 0
        // only satisfies noUncheckedIndexedAccess.
        value = buffer[0] ?? 0;
    } while (value >= limit);

    return value % max;
}
