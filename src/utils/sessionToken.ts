/**
 * Session token storage for authenticated account API calls.
 *
 * The token is issued after OTP verification and bound to the account.
 * It expires server-side after 24 hours.
 */

const SESSION_TOKEN_KEY = 'keymoji_session_token';

export function getSessionToken(): string {
    try {
        return localStorage.getItem(SESSION_TOKEN_KEY) || '';
    } catch {
        return '';
    }
}

export function setSessionToken(token: string | null | undefined): void {
    try {
        if (token) {
            localStorage.setItem(SESSION_TOKEN_KEY, token);
        } else {
            localStorage.removeItem(SESSION_TOKEN_KEY);
        }
    } catch {
        // Storage unavailable, requests will be rejected and the user re-logs in.
    }
}

export function clearSessionToken(): void {
    setSessionToken(null);
}

export function sessionAuthHeaders(): Record<string, string> {
    const token = getSessionToken();

    return token ? { Authorization: `Bearer ${token}` } : {};
}

/**
 * Store a renewed token from an authenticated API response.
 *
 * The backend re-issues the token on every authenticated call (sliding
 * session). Responses without a token leave the stored one untouched.
 */
export function applySessionToken(payload: unknown): void {
    const token = (payload as { sessionToken?: unknown } | null)?.sessionToken;

    if (typeof token === 'string' && token) {
        setSessionToken(token);
    }
}

/**
 * Browser event fired when the backend rejects the stored session with 401.
 * Components listen for it to show the login view again.
 */
export const SESSION_EXPIRED_EVENT = 'keymoji:session-expired';

/**
 * Handle a 401 from an account API call.
 *
 * The backend token expires after 24 hours while the local session lasts
 * seven days. Without this, the user would see an opaque error instead of
 * the login view. The token is cleared, the local preferences stay intact.
 *
 * Returns true when the response was a 401 and the session was dropped.
 */
export function handleSessionAuthFailure(
    response: { status?: number } | null | undefined
): boolean {
    if (!response || response.status !== 401) {
        return false;
    }

    clearSessionToken();

    if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT));
    }

    return true;
}
